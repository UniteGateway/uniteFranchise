import { Router, Response } from "express";
import { generateServiceNumber } from "../utils/idGenerator.js";
import { getSupabase, toApiError } from "../lib/supabase.js";
import { listRows, insertRowWithUniqueRetry, validationError } from "../lib/query.js";
import { authenticateJWT, AuthenticatedRequest } from "../middleware/auth.js";

const router = Router();

// The default share is read from system_settings so changing it in the admin panel
// actually affects new service records, instead of being hardcoded to 20.
async function defaultProfitShare(): Promise<number> {
  const { data, error } = await getSupabase()
    .from("system_settings")
    .select("value")
    .eq("key", "SERVICE_PROFIT_SHARE")
    .maybeSingle();

  if (error) throw toApiError(error);

  const parsed = Number.parseFloat(String(data?.value ?? ""));
  return Number.isFinite(parsed) ? parsed : 20;
}

// GET /api/services
router.get("/", authenticateJWT, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { franchiseId, customerId, status, page, limit } = req.query;

    const result = await listRows("services", {
      filters: { franchise_id: franchiseId, customer_id: customerId, status },
      orderBy: "created_at",
      page,
      limit,
      select: "*, customer:customers(id, name, phone, city)"
    });

    res.json({
      success: true,
      count: result.data.length,
      data: result.data,
      meta: result.meta
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/services
router.post("/", authenticateJWT, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { customerId, franchiseId, serviceType, serviceValue, cost, profitSharePercent } =
      req.body ?? {};

    if (!customerId || serviceValue === undefined) {
      throw validationError("Customer ID and service value are required");
    }

    const value = Number.parseFloat(String(serviceValue));
    if (!Number.isFinite(value) || value < 0) {
      throw validationError("Service value must be a positive number");
    }

    const costValue =
      cost !== undefined ? Number.parseFloat(String(cost)) : value * 0.7;
    if (!Number.isFinite(costValue) || costValue < 0) {
      throw validationError("Cost must be a positive number");
    }

    const sharePercent =
      profitSharePercent !== undefined
        ? Number.parseFloat(String(profitSharePercent))
        : await defaultProfitShare();

    if (!Number.isFinite(sharePercent) || sharePercent < 0 || sharePercent > 100) {
      throw validationError("Profit share percent must be between 0 and 100");
    }

    const netProfit = Math.max(0, value - costValue);
    const franchiseShare = (netProfit * sharePercent) / 100;
    const service = await insertRowWithUniqueRetry("services", () => ({
      service_number: generateServiceNumber(),
      customer_id: customerId,
      franchise_id: franchiseId || null,
      service_type: serviceType || "SOLAR_INSTALLATION",
      service_value: value,
      cost: costValue,
      net_profit: netProfit,
      franchise_profit_share: franchiseShare,
      profit_share_percent: sharePercent,
      status: "COMPLETED"
    }));

    res.status(201).json({
      success: true,
      data: service,
      message: `Service project ${(service as any).serviceNumber} logged. Franchise share: ₹${franchiseShare.toLocaleString(
        "en-IN"
      )}`
    });
  } catch (err) {
    next(err);
  }
});

export default router;
