import { Router, Response } from "express";
import { PaymentService, type PaymentPurpose } from "../services/paymentService.js";
import { NotificationService } from "../services/notificationService.js";
import { getSupabase, toApiError } from "../lib/supabase.js";
import { camelize } from "../lib/caseMap.js";
import { listRows, validationError } from "../lib/query.js";
import { authenticateJWT, requireRoles, AuthenticatedRequest } from "../middleware/auth.js";
import { validateBody, initiatePaymentSchema, verifyPaymentSchema } from "../middleware/validate.js";
import { audit } from "../lib/audit.js";

const router = Router();

const PURPOSES: readonly PaymentPurpose[] = [
  "FRANCHISE_FEE",
  "INITIAL_STOCK",
  "SECURITY_DEPOSIT",
  "SALES_ORDER",
  "RENEWAL_FEE",
  "SERVICE_FEE"
];

// GET /api/payments
router.get(
  "/",
  authenticateJWT,
  requireRoles("SUPER_ADMIN", "ADMIN", "FINANCE"),
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const { status, purpose, applicationId, franchiseId, search, page, limit } = req.query;

      const result = await listRows("payment_transactions", {
        filters: {
          status,
          purpose,
          application_id: applicationId,
          franchise_id: franchiseId
        },
        searchColumns: ["transaction_number", "payer_name", "gateway_payment_id"],
        searchTerm: search,
        orderBy: "created_at",
        page,
        limit
      });

      res.json({ success: true, data: result.data, meta: result.meta });
    } catch (err) {
      next(err);
    }
  }
);

// POST /api/payments/initiate
router.post(
  "/initiate",
  authenticateJWT,
  validateBody(initiatePaymentSchema),
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      // Amount, purpose and gateway are already coerced and range-checked by
      // initiatePaymentSchema, so no manual parsing is needed here.
      const body = req.body;

      const result = await PaymentService.initiatePayment({
        applicationId: body.applicationId ?? null,
        franchiseId: body.franchiseId ?? null,
        orderId: body.orderId ?? null,
        amount: body.amount,
        currency: body.currency || "INR",
        purpose: body.purpose,
        payerName: body.payerName,
        payerEmail: body.payerEmail ?? req.user!.email,
        payerPhone: body.payerPhone ?? null,
        gateway: body.gateway,
        notes: body.notes
      });

      audit(req, {
        action: "PAYMENT_INITIATED",
        entityType: "payment_transactions",
        entityId: result.transactionId,
        details: {
          amount: body.amount,
          purpose: body.purpose,
          gateway: body.gateway ?? "RAZORPAY"
        }
      });

      res.status(201).json({
        success: true,
        data: result,
        message: "Payment initiated"
      });
    } catch (err) {
      next(err);
    }
  }
);

// POST /api/payments/verify
router.post(
  "/verify",
  authenticateJWT,
  validateBody(verifyPaymentSchema),
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const { transactionId, gatewayPaymentId, signature } = req.body;

      const result = await PaymentService.verifyPayment(
        transactionId,
        gatewayPaymentId,
        signature
      );

      const transaction = result.transaction as any;

      if (!result.alreadySettled) {
        if (transaction?.payerPhone) {
          NotificationService.dispatch({
            userId: req.user!.userId,
            recipientPhone: transaction.payerPhone,
            recipientName: transaction.payerName,
            title: "Payment received",
            message: `Payment of ₹${transaction.amount} received against ${transaction.purpose}.`,
            channels: ["IN_APP", "WHATSAPP"],
            type: "PAYMENT_RECEIVED",
            referenceId: transaction.transactionNumber,
            metadata: {
              amount: transaction.amount,
              purpose: String(transaction.purpose).replace(/_/g, " "),
              transactionNumber: transaction.transactionNumber
            }
          });
        }

        NotificationService.dispatchHq({
          title: "Payment received",
          message: `₹${transaction?.amount ?? "?"} received against ${String(transaction?.purpose ?? "payment").replace(/_/g, " ")} (${transaction?.transactionNumber ?? transactionId}).`,
          type: "PAYMENT_RECEIVED",
          referenceId: transaction?.transactionNumber ?? transactionId
        });
      }

      audit(req, {
        action: "PAYMENT_VERIFIED",
        entityType: "payment_transactions",
        entityId: transactionId,
        details: { gatewayPaymentId, alreadySettled: result.alreadySettled }
      });

      res.json({
        success: true,
        data: result.transaction,
        message: result.alreadySettled
          ? "This payment was already confirmed"
          : "Payment confirmed successfully"
      });
    } catch (err) {
      next(err);
    }
  }
);

// POST /api/payments/:id/confirm-offline
//
// NEFT/cheque/UPI payments have no callback, so finance confirms receipt by hand.
router.post(
  "/:id/confirm-offline",
  authenticateJWT,
  requireRoles("SUPER_ADMIN", "ADMIN", "FINANCE"),
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const { reference } = req.body ?? {};
      const supabase = getSupabase();

      const { data, error } = await supabase
        .from("payment_transactions")
        .update({
          status: "SUCCESS",
          gateway_payment_id: reference || `manual-${req.params.id}`,
          completed_at: new Date().toISOString()
        })
        .eq("id", req.params.id)
        .in("status", ["INITIATED", "PENDING"])
        .not("gateway", "eq", "RAZORPAY")
        .select()
        .maybeSingle();

      if (error) throw toApiError(error);

      if (!data) {
        return res.status(409).json({
          success: false,
          error: {
            code: "NOT_CONFIRMABLE",
            message:
              "This transaction is not an offline payment awaiting confirmation. " +
              "Razorpay payments are confirmed by signature verification."
          }
        });
      }

      if (data.application_id && data.purpose === "FRANCHISE_FEE") {
        await supabase
          .from("applications")
          .update({
            status: "ACTIVATION_PENDING",
            payment_status: "PAID",
            franchise_fee_paid_at: data.completed_at
          })
          .eq("id", data.application_id);
      }

      audit(req, {
        action: "PAYMENT_CONFIRMED_OFFLINE",
        entityType: "payment_transactions",
        entityId: data.id,
        details: {
          amount: data.amount,
          gateway: data.gateway,
          reference: reference ?? null
        }
      });

      res.json({
        success: true,
        data: camelize(data),
        message: "Offline payment confirmed"
      });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/payments/history
router.get(
  "/history",
  authenticateJWT,
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const { applicationId, franchiseId } = req.query;

      const history = await PaymentService.getPaymentHistory({
        applicationId: applicationId as string | undefined,
        franchiseId: franchiseId as string | undefined
      });

      res.json({ success: true, count: history.length, data: history });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
