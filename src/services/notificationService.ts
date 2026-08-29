/**
 * UNITE SOLAR FRANCHISE — MULTI-CHANNEL NOTIFICATION ENGINE
 *
 * Writes in-app notifications to public.notifications and fans out to WhatsApp / email.
 * Delivery failures never propagate: a notification is a side effect of a business action,
 * so it must not fail the lead or application that triggered it.
 */

import { getSupabase } from "../lib/supabase.js";
import { camelize } from "../lib/caseMap.js";
import { HQ_NOTIFY_ROLES } from "../lib/roles.js";
import { WhatsAppService, WhatsAppTemplateId } from "./whatsappService.js";
import { sendEmail } from "./emailService.js";

export type NotificationChannel = "IN_APP" | "WHATSAPP" | "EMAIL" | "SMS" | "PUSH";

export type NotificationType =
  | "LEAD_ASSIGNED"
  | "SURVEY_COMPLETED"
  | "APPLICATION_UPDATE"
  | "FRANCHISE_ACTIVATED"
  | "PAYMENT_RECEIVED"
  | "ORDER_UPDATE"
  | "SYSTEM_ALERT"
  | "DOCUMENT_UPDATE";

export interface NotificationPayload {
  userId?: string | null;
  recipientPhone?: string | null;
  recipientName?: string | null;
  recipientEmail?: string | null;
  title: string;
  message: string;
  channels: NotificationChannel[];
  type: NotificationType;
  referenceId?: string | null;
  metadata?: Record<string, unknown>;
}

const TEMPLATE_BY_TYPE: Partial<Record<NotificationType, WhatsAppTemplateId>> = {
  LEAD_ASSIGNED: "LEAD_WELCOME",
  SURVEY_COMPLETED: "SURVEY_CONFIRMED",
  APPLICATION_UPDATE: "APPLICATION_APPROVED",
  FRANCHISE_ACTIVATED: "FRANCHISE_ACTIVATED",
  PAYMENT_RECEIVED: "PAYMENT_RECEIPT",
  ORDER_UPDATE: "ORDER_DISPATCHED"
};

const HQ_FANOUT_CAP = 50;

export class NotificationService {
  static async send(payload: NotificationPayload) {
    const results: Record<string, unknown> = {};

    if (payload.channels.includes("IN_APP")) {
      // notifications.user_id is NOT NULL and references profiles, so an in-app
      // notification needs a real recipient. The old code wrote the string "ALL",
      // which no query could ever match to a user.
      if (!payload.userId) {
        results.inApp = { status: "SKIPPED", reason: "no userId supplied" };
      } else {
        try {
          const { data, error } = await getSupabase()
            .from("notifications")
            .insert({
              user_id: payload.userId,
              title: payload.title,
              body: payload.message,
              type: payload.type
            })
            .select("id")
            .single();

          results.inApp = error
            ? { status: "FAILED", error: error.message }
            : { id: data.id, status: "SAVED" };
        } catch (err) {
          results.inApp = {
            status: "FAILED",
            error: err instanceof Error ? err.message : String(err)
          };
        }
      }
    }

    if (payload.channels.includes("WHATSAPP") && payload.recipientPhone) {
      const templateId = TEMPLATE_BY_TYPE[payload.type] ?? "APPLICATION_SUBMITTED";
      try {
        results.whatsapp = await WhatsAppService.sendTemplateMessage({
          recipientPhone: payload.recipientPhone,
          templateId,
          parameters: {
            name: payload.recipientName || "Partner",
            ...(payload.metadata as Record<string, string | number> | undefined)
          },
          referenceId: payload.referenceId ?? undefined
        });
      } catch (err) {
        results.whatsapp = {
          status: "FAILED",
          error: err instanceof Error ? err.message : String(err)
        };
      }
    }

    if (payload.channels.includes("EMAIL")) {
      results.email = await sendEmail({
        to: payload.recipientEmail ?? "",
        subject: payload.title,
        text: payload.message
      });
    }

    return results;
  }

  /**
   * Fan-out to active HQ reviewers. Caps at 50 so a mis-seeded role cannot spam the
   * partner directory. Partners are never recipients here.
   */
  static async notifyHq(payload: Omit<NotificationPayload, "userId" | "channels"> & {
    channels?: NotificationChannel[];
  }) {
    const channels = payload.channels ?? ["IN_APP", "EMAIL"];
    const results: Record<string, unknown> = {};

    try {
      const { data: reviewers, error } = await getSupabase()
        .from("profiles")
        .select("id, email")
        .in("role", [...HQ_NOTIFY_ROLES])
        .eq("status", "ACTIVE")
        .limit(HQ_FANOUT_CAP);

      if (error) {
        results.inApp = { status: "FAILED", error: error.message };
        return results;
      }

      const rows = (reviewers ?? []).map((person) => ({
        user_id: person.id,
        title: payload.title,
        body: payload.message,
        type: payload.type
      }));

      if (channels.includes("IN_APP") && rows.length > 0) {
        const { error: insertError } = await getSupabase().from("notifications").insert(rows);
        results.inApp = insertError
          ? { status: "FAILED", error: insertError.message }
          : { status: "SAVED", count: rows.length };
      } else if (channels.includes("IN_APP")) {
        results.inApp = { status: "SKIPPED", reason: "no HQ reviewers" };
      }

      if (channels.includes("EMAIL")) {
        const emails = (reviewers ?? [])
          .map((person) => person.email)
          .filter((email): email is string => Boolean(email));
        results.email = await Promise.all(
          emails.map((to) =>
            sendEmail({ to, subject: payload.title, text: payload.message })
          )
        );
      }
    } catch (err) {
      results.inApp = {
        status: "FAILED",
        error: err instanceof Error ? err.message : String(err)
      };
    }

    return results;
  }

  /**
   * Fire-and-forget wrapper for use inside request handlers.
   *
   * Notifications must never turn a successful write into a failed HTTP response, so
   * errors are logged and swallowed here rather than bubbling into the route.
   */
  static dispatch(payload: NotificationPayload): void {
    void this.send(payload).catch((err) => {
      console.error("[notifications] dispatch failed:", err);
    });
  }

  static dispatchHq(
    payload: Omit<NotificationPayload, "userId" | "channels"> & {
      channels?: NotificationChannel[];
    }
  ): void {
    void this.notifyHq(payload).catch((err) => {
      console.error("[notifications] HQ dispatch failed:", err);
    });
  }

  static async getUserNotifications(userId: string, limit = 30) {
    const { data, error } = await getSupabase()
      .from("notifications")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) {
      console.error("[notifications] fetch failed:", error.message);
      return [];
    }

    return camelize<any[]>(data ?? []);
  }
}
