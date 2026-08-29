/**
 * UNITE SOLAR FRANCHISE — WHATSAPP & SMS SERVICE
 *
 * Sends through the configured provider and logs every attempt to
 * public.communication_logs. When no provider is configured the attempt is still
 * logged, with status SKIPPED, so a local run leaves the same audit trail as production
 * without silently claiming a message was delivered — which is what the previous
 * version did by hardcoding status "SENT".
 */

import { config } from "../config/index.js";
import { getSupabase } from "../lib/supabase.js";

export type WhatsAppTemplateId =
  | "LEAD_WELCOME"
  | "SURVEY_CONFIRMED"
  | "APPLICATION_SUBMITTED"
  | "APPLICATION_APPROVED"
  | "FRANCHISE_AGREEMENT_READY"
  | "PAYMENT_RECEIPT"
  | "FRANCHISE_ACTIVATED"
  | "ORDER_DISPATCHED";

export interface SendWhatsAppMessageParams {
  recipientPhone: string;
  templateId: WhatsAppTemplateId;
  parameters: Record<string, string | number>;
  referenceId?: string;
}

export interface SendResult {
  logId: string | null;
  delivered: boolean;
  status: "SENT" | "SKIPPED" | "FAILED";
  providerMessageId?: string;
  error?: string;
}

export type OtpChannel = "whatsapp" | "sms";

export interface OtpDeliveryResult extends SendResult {
  channel: OtpChannel | null;
}

const PROVIDER_TIMEOUT_MS = 15_000;
const MSG91_OTP_URL = "https://control.msg91.com/api/v5/otp";
const WHATSAPP_GRAPH_VERSION = "v21.0";

export type MessagingConfig = {
  nodeEnv: string;
  whatsappToken: string;
  whatsappPhoneNumberId: string;
  whatsappOtpTemplateName: string;
  whatsappOtpTemplateLanguage: string;
  whatsappOtpCopyCode: boolean;
  smsApiKey: string;
  smsSenderId: string;
  smsProviderUrl: string;
  smsProvider: string;
  smsOtpTemplateId: string;
};

/** Normalises an Indian mobile number to the 91XXXXXXXXXX form providers expect. */
export function formatPhone(input: string): string {
  const digits = String(input).replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export function getTemplatePreview(
  templateId: WhatsAppTemplateId,
  params: Record<string, string | number>
): string {
  switch (templateId) {
    case "LEAD_WELCOME":
      return `Hello ${params.name || "Partner"}, thank you for your interest in the Unite Solar Franchise opportunity. Our Regional Sales Manager will contact you shortly. Reference: ${params.leadNumber}`;
    case "SURVEY_CONFIRMED":
      return `Hello ${params.name || "Partner"}, your store survey has been recorded for ${params.city}. Our team will review it and get back to you.`;
    case "APPLICATION_SUBMITTED":
      return `Congratulations ${params.name}! Your Unite Solar Franchise Application #${params.applicationNumber} for ${params.city} has been received and is under fast-track review.`;
    case "APPLICATION_APPROVED":
      return `Dear ${params.name}, we are thrilled to approve your Unite Solar Franchise application for ${params.city}! Please complete agreement signing and initial activation.`;
    case "FRANCHISE_AGREEMENT_READY":
      return `Dear ${params.name}, your Unite Solar franchise agreement is ready for signing. Reference: ${params.applicationNumber}`;
    case "PAYMENT_RECEIPT":
      return `Payment of ₹${params.amount} received against ${params.purpose}. Transaction: ${params.transactionNumber}. Thank you.`;
    case "FRANCHISE_ACTIVATED":
      return `Welcome to the Unite Solar Network! Franchise #${params.franchiseNumber} is now officially active. You can now sign in to your partner dashboard.`;
    case "ORDER_DISPATCHED":
      return `Your Unite Solar order ${params.orderNumber} has been dispatched. Tracking: ${params.tracking ?? "will be shared shortly"}.`;
    default:
      return `Notification from Unite Solar: ${JSON.stringify(params)}`;
  }
}

async function writeLog(entry: {
  channel: "WHATSAPP" | "SMS";
  templateId?: string;
  recipient: string;
  parameters?: Record<string, unknown>;
  bodyPreview?: string;
  status: string;
  provider?: string | null;
  providerMessageId?: string | null;
  error?: string | null;
  referenceId?: string | null;
}): Promise<string | null> {
  try {
    const { data, error } = await getSupabase()
      .from("communication_logs")
      .insert({
        channel: entry.channel,
        template_id: entry.templateId ?? null,
        recipient: entry.recipient,
        parameters: entry.parameters ?? {},
        body_preview: entry.bodyPreview ?? null,
        status: entry.status,
        provider: entry.provider ?? null,
        provider_message_id: entry.providerMessageId ?? null,
        error: entry.error ?? null,
        reference_id: entry.referenceId ?? null
      })
      .select("id")
      .single();

    if (error) {
      console.error("[comms] could not write communication log:", error.message);
      return null;
    }
    return data?.id ?? null;
  } catch (err) {
    console.error("[comms] could not write communication log:", err);
    return null;
  }
}

/**
 * Posts a WhatsApp template message through the Meta Cloud API.
 * Returns null when WhatsApp is not configured.
 */
async function deliverWhatsApp(
  phone: string,
  body: string
): Promise<{ providerMessageId?: string; error?: string } | null> {
  const { whatsappToken, whatsappPhoneNumberId } = config;
  if (!whatsappToken || !whatsappPhoneNumberId) return null;

  try {
    const response = await fetch(
      `https://graph.facebook.com/${WHATSAPP_GRAPH_VERSION}/${whatsappPhoneNumberId}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${whatsappToken}`,
          "Content-Type": "application/json"
        },
        signal: AbortSignal.timeout(PROVIDER_TIMEOUT_MS),
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: phone,
          type: "text",
          text: { body }
        })
      }
    );

    const payload: any = await response.json().catch(() => ({}));

    if (!response.ok) {
      return { error: payload?.error?.message ?? `HTTP ${response.status}` };
    }

    return { providerMessageId: payload?.messages?.[0]?.id };
  } catch (err) {
    return { error: err instanceof Error ? err.message : String(err) };
  }
}

export class WhatsAppService {
  static async sendTemplateMessage(
    params: SendWhatsAppMessageParams
  ): Promise<SendResult> {
    const phone = formatPhone(params.recipientPhone);
    const preview = getTemplatePreview(params.templateId, params.parameters);

    const delivery = await deliverWhatsApp(phone, preview);

    // No provider configured: record the intent rather than pretend it was sent.
    if (delivery === null) {
      const logId = await writeLog({
        channel: "WHATSAPP",
        templateId: params.templateId,
        recipient: phone,
        parameters: params.parameters,
        bodyPreview: preview,
        status: "SKIPPED",
        error: "WhatsApp provider not configured",
        referenceId: params.referenceId
      });

      if (config.nodeEnv !== "production") {
        console.log(`[whatsapp:skipped] ${phone}: ${preview}`);
      }

      return { logId, delivered: false, status: "SKIPPED" };
    }

    if (delivery.error) {
      const logId = await writeLog({
        channel: "WHATSAPP",
        templateId: params.templateId,
        recipient: phone,
        parameters: params.parameters,
        bodyPreview: preview,
        status: "FAILED",
        provider: "WHATSAPP_CLOUD",
        error: delivery.error,
        referenceId: params.referenceId
      });

      console.error(`[whatsapp:failed] ${phone}: ${delivery.error}`);
      return { logId, delivered: false, status: "FAILED", error: delivery.error };
    }

    const logId = await writeLog({
      channel: "WHATSAPP",
      templateId: params.templateId,
      recipient: phone,
      parameters: params.parameters,
      bodyPreview: preview,
      status: "SENT",
      provider: "WHATSAPP_CLOUD",
      providerMessageId: delivery.providerMessageId,
      referenceId: params.referenceId
    });

    return {
      logId,
      delivered: true,
      status: "SENT",
      providerMessageId: delivery.providerMessageId
    };
  }

  static getTemplatePreview = getTemplatePreview;
}

export function whatsappOtpConfigured(cfg: MessagingConfig = config): boolean {
  return Boolean(
    cfg.whatsappToken && cfg.whatsappPhoneNumberId && cfg.whatsappOtpTemplateName
  );
}

export function smsOtpConfigured(cfg: MessagingConfig = config): boolean {
  if (cfg.smsProvider === "msg91") {
    return Boolean(cfg.smsApiKey && cfg.smsOtpTemplateId);
  }
  return Boolean(cfg.smsApiKey && cfg.smsProviderUrl);
}

export function otpDeliveryConfigured(cfg: MessagingConfig = config): boolean {
  return whatsappOtpConfigured(cfg) || smsOtpConfigured(cfg);
}

/** Graph API body for an Authentication template. Never used as session `type: text`. */
export function buildWhatsAppOtpPayload(
  phone: string,
  code: string,
  cfg: MessagingConfig = config
): Record<string, unknown> {
  const components: Record<string, unknown>[] = [
    {
      type: "body",
      parameters: [{ type: "text", text: code }]
    }
  ];
  if (cfg.whatsappOtpCopyCode) {
    // Copy-code / one-tap templates require the OTP in the URL button as well.
    components.push({
      type: "button",
      sub_type: "url",
      index: "0",
      parameters: [{ type: "text", text: code }]
    });
  }
  return {
    messaging_product: "whatsapp",
    recipient_type: "individual",
    to: phone,
    type: "template",
    template: {
      name: cfg.whatsappOtpTemplateName,
      language: { code: cfg.whatsappOtpTemplateLanguage || "en" },
      components
    }
  };
}

export function buildSmsOtpRequest(
  phone: string,
  code: string,
  cfg: MessagingConfig = config
): { url: string; headers: Record<string, string>; body: Record<string, unknown> } {
  const message = `${code} is your Unite Solar verification code. It expires in 10 minutes. Do not share it with anyone.`;
  if (cfg.smsProvider === "msg91") {
    return {
      url: cfg.smsProviderUrl || MSG91_OTP_URL,
      headers: {
        authkey: cfg.smsApiKey,
        "Content-Type": "application/json",
        accept: "application/json"
      },
      body: {
        template_id: cfg.smsOtpTemplateId,
        mobile: phone,
        otp: code,
        otp_expiry: 10,
        realTimeResponse: 1,
        sender: cfg.smsSenderId
      }
    };
  }
  return {
    url: cfg.smsProviderUrl,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${cfg.smsApiKey}`
    },
    body: { to: phone, sender: cfg.smsSenderId, message }
  };
}

async function postJson(
  url: string,
  headers: Record<string, string>,
  body: unknown
): Promise<{ ok: boolean; status: number; payload: any; text: string }> {
  const response = await fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(PROVIDER_TIMEOUT_MS)
  });
  const text = await response.text().catch(() => "");
  let payload: any = {};
  try {
    payload = text ? JSON.parse(text) : {};
  } catch {
    payload = {};
  }
  return { ok: response.ok, status: response.status, payload, text };
}

/**
 * Sends a one-time passcode over an approved WhatsApp Authentication template.
 *
 * Meta forbids delivering OTPs as session text to a cold number. If the template
 * name is missing we skip rather than send `type: "text"`.
 */
export async function sendOtpWhatsApp(
  mobile: string,
  code: string,
  cfg: MessagingConfig = config
): Promise<SendResult> {
  const phone = formatPhone(mobile);

  if (!whatsappOtpConfigured(cfg)) {
    const logId = await writeLog({
      channel: "WHATSAPP",
      templateId: "OTP",
      recipient: phone,
      parameters: { purpose: "OTP" },
      status: "SKIPPED",
      error: cfg.whatsappToken
        ? "WHATSAPP_OTP_TEMPLATE_NAME is not set — Meta will not deliver a session-text OTP"
        : "WhatsApp provider not configured"
    });
    return { logId, delivered: false, status: "SKIPPED" };
  }

  try {
    const result = await postJson(
      `https://graph.facebook.com/${WHATSAPP_GRAPH_VERSION}/${cfg.whatsappPhoneNumberId}/messages`,
      {
        Authorization: `Bearer ${cfg.whatsappToken}`,
        "Content-Type": "application/json"
      },
      buildWhatsAppOtpPayload(phone, code, cfg)
    );

    if (!result.ok) {
      const error = result.payload?.error?.message ?? `HTTP ${result.status}`;
      const logId = await writeLog({
        channel: "WHATSAPP",
        templateId: "OTP",
        recipient: phone,
        parameters: { purpose: "OTP" },
        status: "FAILED",
        provider: "WHATSAPP_CLOUD",
        error
      });
      return { logId, delivered: false, status: "FAILED", error };
    }

    const logId = await writeLog({
      channel: "WHATSAPP",
      templateId: "OTP",
      recipient: phone,
      parameters: { purpose: "OTP" },
      bodyPreview: "WhatsApp authentication template",
      status: "SENT",
      provider: "WHATSAPP_CLOUD",
      providerMessageId: result.payload?.messages?.[0]?.id ?? null
    });
    return {
      logId,
      delivered: true,
      status: "SENT",
      providerMessageId: result.payload?.messages?.[0]?.id
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    const logId = await writeLog({
      channel: "WHATSAPP",
      templateId: "OTP",
      recipient: phone,
      parameters: { purpose: "OTP" },
      status: "FAILED",
      provider: "WHATSAPP_CLOUD",
      error: message
    });
    return { logId, delivered: false, status: "FAILED", error: message };
  }
}

/**
 * Sends a one-time passcode over SMS (MSG91 OTP API or a generic JSON webhook).
 *
 * The OTP route depends on `delivered` to decide whether it may fall back to logging
 * the code locally, so this must never report success it did not achieve.
 */
export async function sendOtpSms(
  mobile: string,
  code: string,
  cfg: MessagingConfig = config
): Promise<SendResult> {
  const phone = formatPhone(mobile);

  if (!smsOtpConfigured(cfg)) {
    const logId = await writeLog({
      channel: "SMS",
      templateId: "OTP",
      recipient: phone,
      parameters: { purpose: "OTP" },
      status: "SKIPPED",
      error:
        cfg.smsProvider === "msg91"
          ? "MSG91 is selected but SMS_API_KEY or SMS_OTP_TEMPLATE_ID is missing"
          : "SMS provider not configured"
    });
    return { logId, delivered: false, status: "SKIPPED" };
  }

  try {
    const request = buildSmsOtpRequest(phone, code, cfg);
    const result = await postJson(request.url, request.headers, request.body);
    const providerError =
      typeof result.payload?.type === "string" && result.payload.type.toLowerCase() === "error"
        ? String(result.payload.message ?? "provider error")
        : null;

    if (!result.ok || providerError) {
      const error = providerError ?? `HTTP ${result.status} ${result.text.slice(0, 200)}`;
      const logId = await writeLog({
        channel: "SMS",
        templateId: "OTP",
        recipient: phone,
        parameters: { purpose: "OTP" },
        status: "FAILED",
        provider: cfg.smsProvider === "msg91" ? "MSG91" : "SMS",
        error
      });
      return { logId, delivered: false, status: "FAILED", error };
    }

    const logId = await writeLog({
      channel: "SMS",
      templateId: "OTP",
      recipient: phone,
      parameters: { purpose: "OTP" },
      status: "SENT",
      provider: cfg.smsProvider === "msg91" ? "MSG91" : "SMS",
      providerMessageId: result.payload?.message ? String(result.payload.message) : null
    });

    return { logId, delivered: true, status: "SENT" };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    const logId = await writeLog({
      channel: "SMS",
      templateId: "OTP",
      recipient: phone,
      parameters: { purpose: "OTP" },
      status: "FAILED",
      provider: cfg.smsProvider === "msg91" ? "MSG91" : "SMS",
      error: message
    });
    return { logId, delivered: false, status: "FAILED", error: message };
  }
}

/**
 * Tries WhatsApp Authentication first, then SMS. Returns the channel that actually
 * delivered so the UI can tell the applicant where to look.
 */
export async function sendOtp(
  mobile: string,
  code: string,
  cfg: MessagingConfig = config
): Promise<OtpDeliveryResult> {
  const whatsapp = await sendOtpWhatsApp(mobile, code, cfg);
  if (whatsapp.delivered) {
    return { ...whatsapp, channel: "whatsapp" };
  }

  const sms = await sendOtpSms(mobile, code, cfg);
  if (sms.delivered) {
    return { ...sms, channel: "sms" };
  }

  const status: SendResult["status"] =
    whatsapp.status === "FAILED" || sms.status === "FAILED" ? "FAILED" : "SKIPPED";
  return {
    logId: sms.logId ?? whatsapp.logId,
    delivered: false,
    status,
    channel: null,
    error: sms.error ?? whatsapp.error
  };
}
