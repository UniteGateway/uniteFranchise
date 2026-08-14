import { Router, Response } from "express";
import { db } from "../services/store.js";
import { authenticateJWT, requireRoles, AuthenticatedRequest } from "../middleware/auth.js";

const router = Router();

// GET /api/settings
router.get("/", (_req, res) => {
  const settingsObj: Record<string, any> = {};
  db.systemSettings.forEach((s) => {
    // Attempt numeric conversion for numbers
    const num = Number(s.value);
    settingsObj[s.key] = isNaN(num) ? s.value : num;
  });

  // Provide defaults if empty
  res.json({
    success: true,
    data: {
      franchiseFee: settingsObj.FRANCHISE_FEE || 500000,
      districtFranchiseFee: settingsObj.DISTRICT_FRANCHISE_FEE || 1000000,
      serviceProfitShare: settingsObj.SERVICE_PROFIT_SHARE || 20,
      districtServiceProfitShare: settingsObj.DISTRICT_SERVICE_PROFIT_SHARE || 25,
      billSavingsProfitShare: settingsObj.BILL_SAVINGS_PROFIT_SHARE || 30,
      districtBillSavingsProfitShare: settingsObj.DISTRICT_BILL_SAVINGS_PROFIT_SHARE || 50,
      productMarginMin: settingsObj.PRODUCT_MARGIN_MIN || 6,
      productMarginMax: settingsObj.PRODUCT_MARGIN_MAX || 10,
      raw: db.systemSettings
    }
  });
});

// POST /api/settings/update
router.post("/update", authenticateJWT, requireRoles("SUPER_ADMIN", "ADMIN"), (req: AuthenticatedRequest, res: Response) => {
  const updates = req.body; // e.g. { franchiseFee: 500000, serviceProfitShare: 20 }

  const keyMap: Record<string, string> = {
    franchiseFee: "FRANCHISE_FEE",
    districtFranchiseFee: "DISTRICT_FRANCHISE_FEE",
    serviceProfitShare: "SERVICE_PROFIT_SHARE",
    districtServiceProfitShare: "DISTRICT_SERVICE_PROFIT_SHARE",
    billSavingsProfitShare: "BILL_SAVINGS_PROFIT_SHARE",
    districtBillSavingsProfitShare: "DISTRICT_BILL_SAVINGS_PROFIT_SHARE",
    productMarginMin: "PRODUCT_MARGIN_MIN",
    productMarginMax: "PRODUCT_MARGIN_MAX"
  };

  Object.entries(updates).forEach(([k, v]) => {
    const dbKey = keyMap[k] || k.toUpperCase();
    const existing = db.systemSettings.find((s) => s.key === dbKey);
    if (existing) {
      existing.value = String(v);
    } else {
      db.systemSettings.push({
        id: `sett-${Date.now()}`,
        key: dbKey,
        value: String(v),
        description: `Configured via admin setting`
      });
    }
  });

  res.json({ success: true, message: "System commercial settings updated dynamically" });
});

export default router;
