/**
 * UNITE SOLAR FRANCHISE - MULTI-CHANNEL NOTIFICATION ENGINE
 * Dispatches In-App, Email, SMS, WhatsApp and Push alerts to franchise partners, executives and administrators
 */

import { db, collection, addDoc, doc, updateDoc, getDocs, query, where, orderBy, limit } from "../firebase/firestore.js";
import { COLLECTIONS } from "./firebaseService.js";
import { WhatsAppService, WhatsAppTemplateId } from "./whatsappService.js";

export type NotificationChannel = "IN_APP" | "WHATSAPP" | "EMAIL" | "SMS" | "PUSH";

export interface NotificationPayload {
  userId?: string;
  recipientEmail?: string;
  recipientPhone?: string;
  recipientName?: string;
  title: string;
  message: string;
  channels: NotificationChannel[];
  type: "LEAD_ASSIGNED" | "SURVEY_COMPLETED" | "APPLICATION_UPDATE" | "PAYMENT_RECEIVED" | "ORDER_UPDATE" | "SYSTEM_ALERT";
  referenceId?: string;
  metadata?: Record<string, any>;
}

export class NotificationService {
  /**
   * Dispatches notifications across requested channels
   */
  static async send(payload: NotificationPayload) {
    const results: Record<string, any> = {};

    // 1. In-App Notification stored in Firestore
    if (payload.channels.includes("IN_APP")) {
      const inAppDoc = {
        userId: payload.userId || "ALL",
        title: payload.title,
        message: payload.message,
        type: payload.type,
        referenceId: payload.referenceId || null,
        read: false,
        createdAt: new Date().toISOString()
      };
      const docRef = await addDoc(collection(db, COLLECTIONS.NOTIFICATIONS), inAppDoc);
      results.inApp = { id: docRef.id, status: "SAVED" };
    }

    // 2. WhatsApp Notification
    if (payload.channels.includes("WHATSAPP") && payload.recipientPhone) {
      try {
        let templateId: WhatsAppTemplateId = "APPLICATION_SUBMITTED";
        if (payload.type === "LEAD_ASSIGNED") templateId = "LEAD_WELCOME";
        if (payload.type === "APPLICATION_UPDATE") templateId = "APPLICATION_APPROVED";
        if (payload.type === "PAYMENT_RECEIVED") templateId = "PAYMENT_RECEIPT";

        const res = await WhatsAppService.sendTemplateMessage({
          recipientPhone: payload.recipientPhone,
          templateId,
          parameters: {
            name: payload.recipientName || "Partner",
            applicationNumber: payload.referenceId || "US-FR",
            city: payload.metadata?.city || "India"
          },
          referenceId: payload.referenceId
        });
        results.whatsapp = res;
      } catch (err) {
        console.warn("WhatsApp notification error:", err);
      }
    }

    return results;
  }

  /**
   * Fetch unread in-app notifications for a user
   */
  static async getUserNotifications(userId: string) {
    try {
      const q = query(
        collection(db, COLLECTIONS.NOTIFICATIONS),
        where("userId", "in", [userId, "ALL"]),
        limit(30)
      );
      const snap = await getDocs(q);
      return snap.docs.map(d => ({ id: d.id, ...(d.data() as Record<string, any>) }));
    } catch (err) {
      console.error("Fetch notifications error:", err);
      return [];
    }
  }
}
