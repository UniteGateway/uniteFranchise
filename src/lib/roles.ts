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

/**
 * What each login is for. The API still gates by requireRoles — this is the copy
 * HQ reads when assigning a role, so the ten names are not a mystery list.
 */
export const ROLE_CATALOG = [
  {
    role: "SUPER_ADMIN",
    label: "Super admin",
    login: "HQ — full control",
    summary: "Owns the desk. Creates every other login, including other super admins.",
    can: [
      "Create, suspend and reset any login",
      "Grant “create partner logins” to staff",
      "Activate franchises and write commercial terms",
      "Approve pipeline, payments, catalogue, territories"
    ]
  },
  {
    role: "ADMIN",
    label: "Admin",
    login: "HQ — operations",
    summary: "Same desk as super admin, except they cannot mint or alter a super admin.",
    can: [
      "Create staff and franchise-partner logins",
      "Grant “create partner logins” to other staff",
      "Activate franchises, catalogue, territories, settings"
    ]
  },
  {
    role: "SALES_MANAGER",
    label: "Sales manager",
    login: "HQ — sales",
    summary: "Runs the pipeline and can approve. Cannot create logins unless granted.",
    can: [
      "Read and advance the franchise pipeline, including approve / reject",
      "HQ dashboards and AI overview",
      "List people (cannot create them unless granted partner-provision)"
    ]
  },
  {
    role: "SALES_EXECUTIVE",
    label: "Sales executive",
    login: "HQ — field sales",
    summary: "Works leads and applications. Cannot approve or create logins unless granted.",
    can: [
      "Read the pipeline, log follow-ups, capture customers",
      "Cannot approve, activate, or open payments / settings"
    ]
  },
  {
    role: "FRANCHISE_REVIEWER",
    label: "Franchise reviewer",
    login: "HQ — compliance",
    summary: "Checks documents and can approve or reject. No user admin.",
    can: ["Verify documents", "Approve or reject applications"]
  },
  {
    role: "FINANCE",
    label: "Finance",
    login: "HQ — finance",
    summary: "Payments and commercial dashboards. No user admin.",
    can: ["Payments ledger", "HQ and energy finance views"]
  },
  {
    role: "TECHNICAL_TEAM",
    label: "Technical team",
    login: "HQ — technical",
    summary: "Energy, network and technical AI. No user admin.",
    can: ["Unite Energy writes", "National network", "Technical AI"]
  },
  {
    role: "CUSTOMER_CARE",
    label: "Customer care",
    login: "HQ — care",
    summary: "Staff pipeline and customer records. No approve, no user admin.",
    can: ["Pipeline read", "Customers and follow-ups"]
  },
  {
    role: "STOCK_MANAGER",
    label: "Stock manager",
    login: "HQ — warehouse",
    summary: "Catalogue stock and network inventory. No user admin.",
    can: ["Product stock", "Network / marketplace stock"]
  },
  {
    role: "FRANCHISE_PARTNER",
    label: "Franchise partner",
    login: "Partner dashboard — their store only",
    summary: "Created by HQ (or by staff who were granted partner-provision). Same Sign in page.",
    can: [
      "Own franchise, leads, customers, stock, onboarding",
      "Cannot see HQ pipeline, users, payments or settings"
    ]
  }
] as const;

export function isHqAdmin(role: string | undefined): boolean {
  return isOneOf(role, ADMIN_ROLES);
}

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
