/**
 * UNITE SOLAR FRANCHISE — PAYMENT SERVICE
 *
 * Razorpay-backed. Two things differ from the previous stub, and both matter:
 *
 *  1. It creates a real order through the Razorpay API. The stub invented an order id
 *     locally, so the checkout it handed the frontend could never have completed.
 *  2. It verifies the gateway signature with an HMAC comparison before marking anything
 *     paid. The stub treated "a payment id was supplied" as proof of payment, which
 *     means anyone who could call the endpoint could mark a franchise fee as settled.
 */

import crypto from "node:crypto";
import { config } from "../config/index.js";
import { getSupabase, toApiError } from "../lib/supabase.js";
import { camelize } from "../lib/caseMap.js";

export type PaymentGateway =
  | "RAZORPAY"
  | "CASHFREE"
  | "PAYU"
  | "NEFT_RTGS"
  | "CHEQUE"
  | "UPI";

export type PaymentPurpose =
  | "FRANCHISE_FEE"
  | "INITIAL_STOCK"
  | "SECURITY_DEPOSIT"
  | "SALES_ORDER"
  | "RENEWAL_FEE"
  | "SERVICE_FEE";

export interface PaymentInitiationParams {
  applicationId?: string | null;
  franchiseId?: string | null;
  orderId?: string | null;
  amount: number;
  currency?: string;
  purpose: PaymentPurpose;
  payerName: string;
  payerEmail?: string | null;
  payerPhone?: string | null;
  gateway?: PaymentGateway;
  notes?: Record<string, unknown>;
}

function configError(message: string) {
  return Object.assign(new Error(message), {
    statusCode: 503,
    code: "PAYMENTS_NOT_CONFIGURED"
  });
}

function generateTransactionNumber(): string {
  // 4 random bytes rather than Math.random, so two simultaneous initiations cannot
  // collide on the unique transaction_number column.
  return `TX-${Date.now()}-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
}

/** Creates an order with Razorpay and returns its id. */
async function createRazorpayOrder(
  amountInPaise: number,
  currency: string,
  receipt: string,
  notes: Record<string, unknown>
): Promise<string> {
  const auth = Buffer.from(
    `${config.razorpayKeyId}:${config.razorpayKeySecret}`
  ).toString("base64");

  const response = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      amount: amountInPaise,
      currency,
      receipt,
      notes
    })
  });

  const payload: any = await response.json().catch(() => ({}));

  if (!response.ok || !payload?.id) {
    throw Object.assign(
      new Error(payload?.error?.description ?? `Razorpay order creation failed (HTTP ${response.status})`),
      { statusCode: 502, code: "GATEWAY_ERROR" }
    );
  }

  return payload.id as string;
}

export class PaymentService {
  static async initiatePayment(params: PaymentInitiationParams) {
    const gateway = params.gateway ?? "RAZORPAY";
    const currency = params.currency || "INR";

    if (!Number.isFinite(params.amount) || params.amount <= 0) {
      throw Object.assign(new Error("Amount must be a positive number"), {
        statusCode: 400,
        code: "VALIDATION_ERROR"
      });
    }

    // Money is handled in paise to keep it in integers.
    const amountInPaise = Math.round(params.amount * 100);
    const transactionNumber = generateTransactionNumber();

    let gatewayOrderId: string | null = null;

    if (gateway === "RAZORPAY") {
      if (!config.razorpayKeyId || !config.razorpayKeySecret) {
        throw configError(
          "Razorpay is not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET, " +
            "or initiate the payment with an offline gateway (NEFT_RTGS / CHEQUE / UPI)."
        );
      }

      gatewayOrderId = await createRazorpayOrder(amountInPaise, currency, transactionNumber, {
        purpose: params.purpose,
        applicationId: params.applicationId ?? null,
        ...(params.notes ?? {})
      });
    }

    const { data, error } = await getSupabase()
      .from("payment_transactions")
      .insert({
        transaction_number: transactionNumber,
        application_id: params.applicationId ?? null,
        franchise_id: params.franchiseId ?? null,
        order_id: params.orderId ?? null,
        amount: params.amount,
        currency,
        purpose: params.purpose,
        gateway,
        gateway_order_id: gatewayOrderId,
        // Offline methods sit in PENDING until someone confirms receipt.
        status: gateway === "RAZORPAY" ? "INITIATED" : "PENDING",
        payer_name: params.payerName,
        payer_email: params.payerEmail ?? null,
        payer_phone: params.payerPhone ?? null,
        metadata: params.notes ?? {}
      })
      .select()
      .single();

    if (error) throw toApiError(error);

    return {
      transaction: camelize(data),
      transactionId: data.id,
      orderId: gatewayOrderId,
      amount: params.amount,
      currency,
      // Only the publishable key id goes to the browser; the secret never leaves here.
      checkoutConfig:
        gateway === "RAZORPAY"
          ? {
              key: config.razorpayKeyId,
              amount: amountInPaise,
              currency,
              name: "Unite Solar Energies Private Limited",
              description: `Payment for ${params.purpose.replace(/_/g, " ")}`,
              order_id: gatewayOrderId,
              prefill: {
                name: params.payerName,
                email: params.payerEmail ?? "",
                contact: params.payerPhone ?? ""
              },
              notes: params.notes ?? {}
            }
          : null
    };
  }

  /**
   * Confirms a Razorpay callback.
   *
   * Razorpay signs `${order_id}|${payment_id}` with the key secret. Verifying that HMAC
   * is the only thing that proves the callback came from Razorpay and not from a client
   * posting an arbitrary payment id.
   */
  static async verifyPayment(
    transactionId: string,
    gatewayPaymentId: string,
    signature: string
  ) {
    const supabase = getSupabase();

    const { data: transaction, error } = await supabase
      .from("payment_transactions")
      .select("*")
      .eq("id", transactionId)
      .maybeSingle();

    if (error) throw toApiError(error);
    if (!transaction) {
      throw Object.assign(new Error("Transaction not found"), {
        statusCode: 404,
        code: "NOT_FOUND"
      });
    }

    if (transaction.status === "SUCCESS") {
      // Already settled; a repeated callback is not an error but must not double-apply.
      return { success: true, alreadySettled: true, transaction: camelize(transaction) };
    }

    if (transaction.gateway !== "RAZORPAY") {
      throw Object.assign(
        new Error(`${transaction.gateway} payments are confirmed manually, not by callback`),
        { statusCode: 400, code: "UNSUPPORTED_GATEWAY" }
      );
    }

    if (!config.razorpayKeySecret) {
      throw configError("Razorpay is not configured, so callbacks cannot be verified.");
    }

    const expected = crypto
      .createHmac("sha256", config.razorpayKeySecret)
      .update(`${transaction.gateway_order_id}|${gatewayPaymentId}`)
      .digest("hex");

    const provided = String(signature ?? "");

    // Constant-time compare; timingSafeEqual throws on a length mismatch, so guard it.
    const signatureValid =
      provided.length === expected.length &&
      crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(provided));

    if (!signatureValid) {
      await supabase
        .from("payment_transactions")
        .update({ status: "FAILED", metadata: { ...transaction.metadata, reason: "bad_signature" } })
        .eq("id", transactionId);

      throw Object.assign(new Error("Payment signature verification failed"), {
        statusCode: 400,
        code: "INVALID_SIGNATURE"
      });
    }

    const completedAt = new Date().toISOString();

    const { data: settled, error: settleError } = await supabase
      .from("payment_transactions")
      .update({
        gateway_payment_id: gatewayPaymentId,
        status: "SUCCESS",
        completed_at: completedAt
      })
      .eq("id", transactionId)
      // Only settle from a non-final state, so two concurrent callbacks cannot both win.
      .in("status", ["INITIATED", "PENDING"])
      .select()
      .maybeSingle();

    if (settleError) throw toApiError(settleError);

    if (!settled) {
      const { data: current } = await supabase
        .from("payment_transactions")
        .select("*")
        .eq("id", transactionId)
        .maybeSingle();

      return { success: true, alreadySettled: true, transaction: camelize(current) };
    }

    // A realised franchise fee advances the application.
    if (settled.application_id && settled.purpose === "FRANCHISE_FEE") {
      const { error: appError } = await supabase
        .from("applications")
        .update({
          status: "ACTIVATION_PENDING",
          payment_status: "PAID",
          franchise_fee_paid_at: completedAt
        })
        .eq("id", settled.application_id);

      if (appError) {
        console.error("Could not advance application after payment:", appError.message);
      }
    }

    return { success: true, alreadySettled: false, transaction: camelize(settled) };
  }

  static async getPaymentHistory(filter: {
    applicationId?: string;
    franchiseId?: string;
  }) {
    let query = getSupabase()
      .from("payment_transactions")
      .select("*")
      .order("created_at", { ascending: false });

    if (filter.applicationId) query = query.eq("application_id", filter.applicationId);
    if (filter.franchiseId) query = query.eq("franchise_id", filter.franchiseId);

    const { data, error } = await query;
    if (error) throw toApiError(error);

    return camelize<any[]>(data ?? []);
  }
}
