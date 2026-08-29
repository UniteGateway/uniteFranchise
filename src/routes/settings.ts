import { Router, Response } from "express";
import { getSupabase, toApiError } from "../lib/supabase.js";
import { camelize } from "../lib/caseMap.js";
import { validationError } from "../lib/query.js";
import { authenticateJWT, requireRoles, AuthenticatedRequest } from "../middleware/auth.js";
import { audit } from "../lib/audit.js";

const router = Router();

// Maps the camelCase names the admin panel posts to the SCREAMING_SNAKE keys stored in
// system_settings. Only these keys are writable — the previous version fell back to
// k.toUpperCase(), which let a client create arbitrary settings rows.
const SETTING_KEYS = {
  franchiseFee: "FRANCHISE_FEE",
  districtFranchiseFee: "DISTRICT_FRANCHISE_FEE",
  serviceProfitShare: "SERVICE_PROFIT_SHARE",
  districtServiceProfitShare: "DISTRICT_SERVICE_PROFIT_SHARE",
  billSavingsProfitShare: "BILL_SAVINGS_PROFIT_SHARE",
  districtBillSavingsProfitShare: "DISTRICT_BILL_SAVINGS_PROFIT_SHARE",
  interTerritorialLeadShare: "INTER_TERRITORIAL_LEAD_SHARE",
  productMarginMin: "PRODUCT_MARGIN_MIN",
  productMarginMax: "PRODUCT_MARGIN_MAX"
} as const;

const DEFAULTS = {
  franchiseFee: 500000,
  districtFranchiseFee: 1000000,
  serviceProfitShare: 20,
  districtServiceProfitShare: 25,
  billSavingsProfitShare: 30,
  districtBillSavingsProfitShare: 50,
  interTerritorialLeadShare: 12.5,
  productMarginMin: 6,
  productMarginMax: 10
} as const;

/** Reads system_settings and returns the commercial config with defaults filled in. */
export async function loadCommercialSettings() {
  const { data, error } = await getSupabase().from("system_settings").select("*");
  if (error) throw toApiError(error);

  const byKey = new Map((data ?? []).map((row) => [row.key, row.value]));

  const resolved: Record<string, number | string> = {};
  for (const [camelKey, dbKey] of Object.entries(SETTING_KEYS)) {
    const raw = byKey.get(dbKey);
    if (raw === undefined) {
      resolved[camelKey] = DEFAULTS[camelKey as keyof typeof DEFAULTS];
      continue;
    }
    const asNumber = Number(raw);
    resolved[camelKey] = Number.isNaN(asNumber) ? raw : asNumber;
  }

  return { resolved, raw: camelize<any[]>(data ?? []) };
}

// GET /api/settings — public; the landing page and calculator read the fee structure.
router.get("/", async (_req, res, next) => {
  try {
    const { resolved, raw } = await loadCommercialSettings();
    res.json({ success: true, data: { ...resolved, raw } });
  } catch (err) {
    next(err);
  }
});

// POST /api/settings/update
router.post(
  "/update",
  authenticateJWT,
  requireRoles("SUPER_ADMIN", "ADMIN"),
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const updates = req.body ?? {};

      const rows = Object.entries(updates)
        .filter(([key]) => key in SETTING_KEYS)
        .map(([key, value]) => ({
          key: SETTING_KEYS[key as keyof typeof SETTING_KEYS],
          value: String(value),
          description: "Configured via admin settings"
        }));

      if (rows.length === 0) {
        throw validationError(
          `No recognised settings supplied. Valid keys: ${Object.keys(SETTING_KEYS).join(", ")}`
        );
      }

      // system_settings.key is unique, so an upsert on that column updates in place.
      const { error } = await getSupabase()
        .from("system_settings")
        .upsert(rows, { onConflict: "key" });

      if (error) throw toApiError(error);

      const { resolved } = await loadCommercialSettings();

      audit(req, {
        action: "SETTINGS_UPDATED",
        entityType: "system_settings",
        details: { keys: rows.map((row) => row.key) }
      });

      res.json({
        success: true,
        data: resolved,
        message: "System commercial settings updated"
      });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
