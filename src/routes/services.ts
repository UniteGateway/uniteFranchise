import { Router, Response } from "express";
import { db } from "../services/store.js";
import { generateServiceNumber } from "../utils/idGenerator.js";
import { authenticateJWT, AuthenticatedRequest } from "../middleware/auth.js";

const router = Router();

// GET /api/services
router.get("/", authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const { franchiseId, customerId } = req.query;

  let list = [...db.services];

  if (franchiseId) list = list.filter((s) => s.franchiseId === franchiseId);
  if (customerId) list = list.filter((s) => s.customerId === customerId);

  res.json({ success: true, count: list.length, data: list });
});

// POST /api/services
router.post("/", authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const { customerId, franchiseId, serviceType, serviceValue, cost, profitSharePercent } = req.body;

  if (!customerId || !serviceValue) {
    return res.status(400).json({ success: false, error: { code: "VALIDATION_ERROR", message: "Customer ID and service value required" } });
  }

  const val = parseFloat(serviceValue);
  const costVal = cost ? parseFloat(cost) : val * 0.7;
  const netProfit = Math.max(0, val - costVal);
  const sharePct = profitSharePercent ? parseFloat(profitSharePercent) : 20;
  const franchiseShare = (netProfit * sharePct) / 100;

  const svcNumber = generateServiceNumber();
  const service = {
    id: `svc-${Date.now()}`,
    serviceNumber: svcNumber,
    customerId,
    franchiseId: franchiseId || null,
    serviceType: serviceType || "SOLAR_INSTALLATION",
    serviceValue: val,
    cost: costVal,
    netProfit,
    franchiseProfitShare: franchiseShare,
    profitSharePercent: sharePct,
    status: "COMPLETED",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  db.services.push(service);
  res.status(201).json({
    success: true,
    data: service,
    message: `Service project ${svcNumber} logged. Franchise share: ₹${franchiseShare.toLocaleString("en-IN")}`
  });
});

export default router;
