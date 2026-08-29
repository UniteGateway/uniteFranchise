import type { Request } from "express";
import { getSupabase } from "./supabase.js";
import type { AuthenticatedRequest } from "../middleware/auth.js";

/**
 * Writes an entry to public.audit_logs.
 *
 * The table and its admin-only read endpoint already existed; nothing ever wrote to it, so
 * the audit trail was permanently empty. These are the privileged mutations worth keeping a
 * record of — the ones that move money, change access, or alter what the business charges.
 *
 * Failures are logged and swallowed. An audit write must not turn a completed business
 * action into an HTTP error; the alternative is a user whose franchise activated but who
 * received a 500 and tried again.
 */

export type AuditAction =
  | "APPLICATION_STATUS_CHANGED"
  | "APPLICATION_RESCORED"
  | "APPLICATION_ASSIGNED"
  | "FOLLOW_UP_COMPLETED"
  | "DOCUMENT_VERIFIED"
  | "FRANCHISE_ACTIVATED"
  | "ONBOARDING_TASK_UPDATED"
  | "TERRITORY_CREATED"
  | "TERRITORY_UPDATED"
  | "PRODUCT_CREATED"
  | "PRODUCT_UPDATED"
  | "PRODUCT_DELETED"
  | "BRAND_CREATED"
  | "BRAND_DELETED"
  | "LEAD_CREATED"
  | "CUSTOMER_CREATED"
  | "SETTINGS_UPDATED"
  | "USER_CREATED"
  | "USER_UPDATED"
  | "USER_ROLE_CHANGED"
  | "USER_PASSWORD_SET"
  | "PAYMENT_INITIATED"
  | "PAYMENT_VERIFIED"
  | "PAYMENT_CONFIRMED_OFFLINE"
  | "STOCK_MOVEMENT";

interface AuditEntry {
  action: AuditAction;
  entityType: string;
  entityId?: string | null;
  details?: Record<string, unknown>;
}

/**
 * Express reports req.ip as an IPv4-mapped IPv6 address behind some proxies
 * (::ffff:203.0.113.4). Postgres `inet` accepts that, but storing the plain v4 form keeps
 * the log readable and comparable.
 */
function normalizeIp(ip: string | undefined): string | null {
  if (!ip) return null;
  const mapped = ip.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  return mapped ? mapped[1] : ip;
}

export async function writeAudit(
  req: Request,
  entry: AuditEntry
): Promise<void> {
  const user = (req as AuthenticatedRequest).user;

  try {
    const { error } = await getSupabase().from("audit_logs").insert({
      actor_id: user?.userId ?? null,
      actor_name: user?.name ?? "anonymous",
      action: entry.action,
      entity_type: entry.entityType,
      entity_id: entry.entityId ?? null,
      details: entry.details ?? {},
      ip_address: normalizeIp(req.ip)
    });

    if (error) {
      console.error(`[audit] could not record ${entry.action}: ${error.message}`);
    }
  } catch (err) {
    console.error(`[audit] could not record ${entry.action}:`, err);
  }
}

/**
 * Fire-and-forget form for use inside request handlers, so the response is not delayed by
 * the audit insert.
 */
export function audit(req: Request, entry: AuditEntry): void {
  void writeAudit(req, entry);
}
