import { Request, Response, NextFunction } from "express";
import { z, type ZodType } from "zod";

/**
 * Validates and replaces req.body with the parsed result.
 *
 * Schemas are declared `.strict()` where the shape is closed, so an unexpected field is a
 * 400 rather than being silently ignored — that turns a client/server mismatch into a loud
 * error during development instead of a field that quietly never saves.
 */
export function validateBody<T extends ZodType>(schema: T) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body ?? {});

    if (!result.success) {
      return res.status(400).json({
        success: false,
        error: {
          code: "VALIDATION_ERROR",
          message: result.error.issues
            .map((issue) => {
              const path = issue.path.join(".");
              return path ? `${path}: ${issue.message}` : issue.message;
            })
            .join("; "),
          details: result.error.issues.map((issue) => ({
            path: issue.path.join("."),
            code: issue.code,
            message: issue.message
          }))
        }
      });
    }

    req.body = result.data;
    next();
  };
}

// ---------------------------------------------------------------------------
// Shared field shapes
// ---------------------------------------------------------------------------

export const email = z
  .string()
  .trim()
  .min(3)
  .max(254)
  .email("must be a valid email address")
  .transform((value) => value.toLowerCase());

/**
 * Passwords are floored at 12 characters rather than the 8 the API previously accepted.
 * Length is the only property that reliably resists offline cracking, and composition
 * rules push people toward predictable substitutions.
 */
export const password = z
  .string()
  .min(12, "must be at least 12 characters")
  .max(200, "must be at most 200 characters");

export const indianMobile = z
  .string()
  .trim()
  .transform((value) => value.replace(/\D/g, ""))
  .refine(
    (digits) => digits.length === 10 || (digits.length === 12 && digits.startsWith("91")),
    "must be a 10-digit Indian mobile number"
  )
  .transform((digits) => (digits.length === 12 ? digits.slice(2) : digits));

export const uuid = z.string().uuid("must be a valid id");
export const optionalUuid = uuid.nullish();

export const personName = z.string().trim().min(2, "is too short").max(120);
export const shortText = z.string().trim().max(200);
export const longText = z.string().trim().max(5000);

/** Money in INR. Rejects negatives, infinities and NaN, and caps at ₹100 crore. */
export const amount = z
  .coerce.number()
  .finite("must be a number")
  .positive("must be greater than zero")
  .max(1_000_000_000, "is implausibly large");

export const ROLES = [
  "SUPER_ADMIN",
  "ADMIN",
  "SALES_MANAGER",
  "SALES_EXECUTIVE",
  "FRANCHISE_REVIEWER",
  "FINANCE",
  "TECHNICAL_TEAM",
  "CUSTOMER_CARE",
  "STOCK_MANAGER",
  "FRANCHISE_PARTNER"
] as const;

export const role = z.enum(ROLES);

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

export const loginSchema = z
  .object({
    email,
    // Not length-checked on login: the floor applies when a password is set, and applying
    // it here would tell an attacker which stored passwords predate the new policy.
    password: z.string().min(1, "is required").max(200)
  })
  .strict();

export const registerSchema = z
  .object({
    name: personName,
    email,
    password,
    phone: indianMobile.optional()
  })
  .strict();

export const refreshSchema = z.object({ refreshToken: z.string().min(1) }).strict();

export const forgotPasswordSchema = z.object({ email }).strict();

export const resetPasswordSchema = z.object({ newPassword: password }).strict();

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "is required").max(200),
    newPassword: password
  })
  .strict();

export const mfaVerifySchema = z
  .object({
    ticket: uuid,
    code: z
      .string()
      .trim()
      .regex(/^\d{6}$/, "must be a 6-digit code")
  })
  .strict();

export const mfaEnrollSchema = z
  .object({
    refreshToken: z.string().min(1),
    friendlyName: z.string().trim().min(1).max(40).optional()
  })
  .strict();

export const mfaConfirmSchema = z
  .object({
    refreshToken: z.string().min(1),
    factorId: z.string().trim().min(1).max(80),
    code: z
      .string()
      .trim()
      .regex(/^\d{6}$/, "must be a 6-digit code")
  })
  .strict();

export const mfaUnenrollSchema = z
  .object({
    refreshToken: z.string().min(1),
    factorId: z.string().trim().min(1).max(80)
  })
  .strict();

// ---------------------------------------------------------------------------
// OTP
// ---------------------------------------------------------------------------

export const otpSendSchema = z.object({ mobile: indianMobile }).strict();

export const otpVerifySchema = z
  .object({
    mobile: indianMobile,
    otp: z
      .string()
      .trim()
      .regex(/^\d{6}$/, "must be a 6-digit code")
  })
  .strict();

// ---------------------------------------------------------------------------
// Users
// ---------------------------------------------------------------------------

export const createUserSchema = z
  .object({
    name: personName,
    email,
    password,
    phone: indianMobile.optional(),
    role: role.optional(),
    canProvisionPartners: z.boolean().optional()
  })
  .strict();

export const updateUserSchema = z
  .object({
    name: personName.optional(),
    phone: indianMobile.nullish(),
    role: role.optional(),
    status: z.enum(["ACTIVE", "SUSPENDED", "INACTIVE"]).optional(),
    canProvisionPartners: z.boolean().optional()
  })
  .strict()
  .refine((body) => Object.keys(body).length > 0, "at least one field is required");

export const setUserPasswordSchema = z.object({ password }).strict();

// ---------------------------------------------------------------------------
// Leads
// ---------------------------------------------------------------------------

export const createLeadSchema = z
  .object({
    name: personName,
    phone: indianMobile,
    whatsapp: indianMobile.optional(),
    email: email.optional(),
    city: shortText.min(1),
    state: shortText.min(1),
    district: shortText.optional(),
    pincode: z.string().trim().regex(/^\d{6}$/, "must be a 6-digit pincode").optional(),
    businessName: shortText.optional(),
    businessType: shortText.optional(),
    source: shortText.optional(),
    status: shortText.optional(),
    priority: z.enum(["HIGH", "MEDIUM", "LOW"]).optional(),
    notes: longText.optional(),
    territoryId: optionalUuid,
    potentialScore: z.coerce.number().int().min(0).max(100).optional()
  })
  .strict();

// ---------------------------------------------------------------------------
// Payments
// ---------------------------------------------------------------------------

export const PAYMENT_PURPOSES = [
  "FRANCHISE_FEE",
  "INITIAL_STOCK",
  "SECURITY_DEPOSIT",
  "SALES_ORDER",
  "RENEWAL_FEE",
  "SERVICE_FEE"
] as const;

export const PAYMENT_GATEWAYS = [
  "RAZORPAY",
  "CASHFREE",
  "PAYU",
  "NEFT_RTGS",
  "CHEQUE",
  "UPI"
] as const;

export const initiatePaymentSchema = z
  .object({
    amount,
    purpose: z.enum(PAYMENT_PURPOSES),
    payerName: personName,
    payerEmail: email.optional(),
    payerPhone: indianMobile.optional(),
    gateway: z.enum(PAYMENT_GATEWAYS).optional(),
    currency: z.enum(["INR"]).optional(),
    applicationId: optionalUuid,
    franchiseId: optionalUuid,
    orderId: optionalUuid,
    notes: z.record(z.string(), z.unknown()).optional()
  })
  .strict();

export const verifyPaymentSchema = z
  .object({
    transactionId: uuid,
    gatewayPaymentId: z.string().trim().min(1).max(200),
    signature: z.string().trim().min(1).max(500)
  })
  .strict();

// ---------------------------------------------------------------------------
// Applications
//
// Not `.strict()`: the eight-step form posts a wide, evolving payload, and rejecting a
// prospect's submission because the form gained a field would cost a real lead. Unknown
// keys are dropped instead — the route only reads the fields it names.
// ---------------------------------------------------------------------------

export const createApplicationSchema = z.object({
  applicant: z.object({
    fullName: personName,
    mobile: indianMobile,
    whatsapp: indianMobile.optional(),
    email: email.optional().or(z.literal("")),
    dateOfBirth: z.string().trim().max(40).nullish(),
    address: longText.optional(),
    city: shortText.optional(),
    district: shortText.optional(),
    state: shortText.optional(),
    pincode: z.string().trim().max(10).optional(),
    photoUrl: z.string().trim().max(2000).optional()
  }),
  business: z.looseObject({}).optional(),
  store: z.looseObject({}).optional(),
  investmentCapacity: shortText.optional(),
  financingRequired: z.coerce.boolean().optional(),
  loanAssistanceRequired: z.coerce.boolean().optional(),
  territoryId: optionalUuid,
  leadId: optionalUuid,
  scoringCriteria: z.looseObject({}).optional(),
  photos: z
    .array(
      z.object({
        type: z.string().trim().min(1).max(60),
        fileUrl: z.string().trim().min(8).max(8_000_000),
        fileName: z.string().trim().max(200).optional(),
        mimeType: z.string().trim().max(80).optional(),
        thumbnailUrl: z.string().trim().max(8_000_000).optional(),
        latitude: z.coerce.number().finite().optional(),
        longitude: z.coerce.number().finite().optional(),
        capturedAt: z.string().trim().max(40).optional()
      })
    )
    .max(12)
    .optional()
});

export const updateStatusSchema = z
  .object({
    status: z.string().trim().min(1).max(60),
    notes: longText.optional()
  })
  .strict();
