/**
 * Outbound email via Resend.
 *
 * EMAIL is a declared notification channel, but until this existed a dispatch that asked
 * for it was silently dropped. Sends are skipped — not faked — when RESEND_API_KEY is
 * unset. Delivery failure never throws: email is a side effect of a business write.
 */

import { config } from "../config/index.js";

export interface EmailPayload {
  to: string;
  subject: string;
  text: string;
}

export type EmailResult =
  | { status: "SKIPPED"; reason: string }
  | { status: "SENT"; id: string }
  | { status: "FAILED"; error: string };

const RESEND_URL = "https://api.resend.com/emails";

export async function sendEmail(payload: EmailPayload): Promise<EmailResult> {
  if (!config.resendApiKey) {
    return { status: "SKIPPED", reason: "RESEND_API_KEY is not set" };
  }

  const to = payload.to.trim().toLowerCase();
  if (!to || !to.includes("@")) {
    return { status: "SKIPPED", reason: "no valid recipient" };
  }

  try {
    const response = await fetch(RESEND_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.resendApiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: config.emailFrom,
        to: [to],
        subject: payload.subject,
        text: payload.text
      })
    });

    const body = (await response.json().catch(() => null)) as
      | { id?: string; message?: string; name?: string }
      | null;

    if (!response.ok) {
      return {
        status: "FAILED",
        error: body?.message || `Resend HTTP ${response.status}`
      };
    }

    return { status: "SENT", id: body?.id || "unknown" };
  } catch (err) {
    return {
      status: "FAILED",
      error: err instanceof Error ? err.message : String(err)
    };
  }
}
