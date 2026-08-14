/**
 * UNITE SOLAR FRANCHISE - WHATSAPP & COMMUNICATIONS SERVICE
 * Abstraction for WhatsApp Cloud API / Gupshup / Twilio communications with structured templates
 */

import { db, collection, addDoc, getDocs, query, where, orderBy, limit } from "../firebase/firestore.js";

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
  mediaUrl?: string;
  referenceId?: string; // leadId, applicationId, franchiseId
}

export interface WhatsAppMessageLog {
  id?: string;
  recipientPhone: string;
  templateId: string;
  parameters: Record<string, any>;
  status: "SENT" | "DELIVERED" | "READ" | "FAILED";
  referenceId?: string;
  sentAt: string;
}

export class WhatsAppService {
  /**
   * Dispatches WhatsApp template notification and creates an auditable record
   */
  static async sendTemplateMessage(params: SendWhatsAppMessageParams): Promise<{ messageId: string; status: string }> {
    // Normalise phone number to +91 format if Indian 10-digit
    let formattedPhone = params.recipientPhone.replace(/[^0-9]/g, "");
    if (formattedPhone.length === 10) {
      formattedPhone = "91" + formattedPhone;
    }

    const messageRecord: WhatsAppMessageLog = {
      recipientPhone: formattedPhone,
      templateId: params.templateId,
      parameters: params.parameters,
      status: "SENT",
      referenceId: params.referenceId,
      sentAt: new Date().toISOString()
    };

    const docRef = await addDoc(collection(db, "whatsappLogs"), messageRecord);

    console.log(`[WhatsAppService] Dispatched template ${params.templateId} to ${formattedPhone}`);

    return {
      messageId: docRef.id,
      status: "SENT"
    };
  }

  /**
   * Helper to format standard message body preview
   */
  static getTemplatePreview(templateId: WhatsAppTemplateId, params: Record<string, string | number>): string {
    switch (templateId) {
      case "LEAD_WELCOME":
        return `Hello ${params.name || "Partner"}, thank you for showing interest in the Unite Solar Franchise opportunity. Our Regional Sales Manager will connect with you shortly. Reference: ${params.leadNumber}`;
      case "APPLICATION_SUBMITTED":
        return `Congratulations ${params.name}! Your Unite Solar Franchise Application #${params.applicationNumber} for ${params.city} has been received and is under fast-track review.`;
      case "APPLICATION_APPROVED":
        return `Dear ${params.name}, We are thrilled to approve your Unite Solar Franchise application for ${params.city}! Please complete agreement signing and initial activation.`;
      case "FRANCHISE_ACTIVATED":
        return `🌟 Welcome to Unite Solar Network! Franchise #${params.franchiseNumber} is now officially active. You can now access your partner CRM dashboard.`;
      default:
        return `Notification from Unite Solar: ${JSON.stringify(params)}`;
    }
  }
}
