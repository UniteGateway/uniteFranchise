/**
 * Role groups shared by the API and the signed-in shell.
 *
 * The API is the real gate. These lists exist so route handlers and the sidebar do not
 * drift apart: a partner who tampers the hash still hits requireRoles on the server.
 */

export const STAFF_ROLES = [
  "SUPER_ADMIN",
  "ADMIN",
  "SALES_MANAGER",
  "SALES_EXECUTIVE",
  "FRANCHISE_REVIEWER",
  "FINANCE",
  "TECHNICAL_TEAM",
  "CUSTOMER_CARE",
  "STOCK_MANAGER"
] as const;

/** HQ pipeline: every staff role except the franchisee. */
export const PIPELINE_READ_ROLES = STAFF_ROLES;

export const APPROVER_ROLES = [
  "SUPER_ADMIN",
  "ADMIN",
  "SALES_MANAGER",
  "FRANCHISE_REVIEWER"
] as const;

/** In-app + email fan-out on applications, payments and documents. Never 10k partners. */
export const HQ_NOTIFY_ROLES = APPROVER_ROLES;

export const HQ_DASHBOARD_ROLES = [
  "SUPER_ADMIN",
  "ADMIN",
  "SALES_MANAGER",
  "FINANCE"
] as const;

export const ADMIN_ROLES = ["SUPER_ADMIN", "ADMIN"] as const;

/** Unite Energy exchange — matches the shell destination. */
export const ENERGY_ROLES = ["SUPER_ADMIN", "ADMIN", "TECHNICAL_TEAM", "FINANCE"] as const;

/** National network — matches the shell destination. */
export const NETWORK_ROLES = [
  "SUPER_ADMIN",
  "ADMIN",
  "STOCK_MANAGER",
  "TECHNICAL_TEAM"
] as const;

/** Statuses that may only be written by POST /api/franchises/activate. */
export const ACTIVATION_BLOCKED_STATUSES = ["ACTIVATED", "STORE_LAUNCHED"] as const;

/** Open pipeline: still needs a human. Rejected and launched stores are not in this queue. */
export const OPEN_PIPELINE_STATUSES = [
  "NEW",
  "CONTACTED",
  "SITE_VISIT",
  "DRAFT",
  "SUBMITTED",
  "UNDER_REVIEW",
  "APPROVED",
  "AGREEMENT",
  "ACTIVATION_PENDING"
] as const;

/** An application must be in one of these before HQ can activate the franchise. */
export const ACTIVATABLE_STATUSES = ["APPROVED", "AGREEMENT", "ACTIVATION_PENDING"] as const;

export const APPROVER_STATUSES = [
  "APPROVED",
  "REJECTED",
  "AGREEMENT",
  "ACTIVATION_PENDING"
] as const;

export function isOneOf(role: string | undefined, allowed: readonly string[]): boolean {
  return Boolean(role && allowed.includes(role));
}
