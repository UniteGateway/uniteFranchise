import { Router, Response } from "express";
import { SolarDesignService } from "../services/solarDesignService.js";
import { AnalyticsService } from "../services/analyticsService.js";
import { validationError } from "../lib/query.js";
import { authenticateJWT, requireRoles, AuthenticatedRequest } from "../middleware/auth.js";

const router = Router();

const ROOF_TYPES = ["RCC_FLAT", "TIN_SHED", "TILED", "GROUND"] as const;

// POST /api/solar/design — public; drives the rooftop sizing calculator.
router.post("/design", (req, res, next) => {
  try {
    const { monthlyBillAmount, roofAreaSqFt } = req.body ?? {};

    const bill = Number.parseFloat(String(monthlyBillAmount));
    const area = Number.parseFloat(String(roofAreaSqFt));

    if (!Number.isFinite(bill) || bill <= 0) {
      throw validationError("monthlyBillAmount must be a positive number");
    }
    if (!Number.isFinite(area) || area <= 0) {
      throw validationError("roofAreaSqFt must be a positive number");
    }

    const roofType = req.body?.roofType ?? "RCC_FLAT";
    if (!ROOF_TYPES.includes(roofType)) {
      throw validationError(`roofType must be one of: ${ROOF_TYPES.join(", ")}`);
    }

    const tariff =
      req.body?.averageTariffPerUnit !== undefined
        ? Number.parseFloat(String(req.body.averageTariffPerUnit))
        : undefined;

    if (tariff !== undefined && (!Number.isFinite(tariff) || tariff <= 0)) {
      throw validationError("averageTariffPerUnit must be a positive number");
    }

    const design = SolarDesignService.calculateSolarSystem({
      monthlyBillAmount: bill,
      averageTariffPerUnit: tariff,
      roofAreaSqFt: area,
      roofType,
      state: req.body?.state || "Rajasthan",
      sanctionedLoadKw: req.body?.sanctionedLoadKw
        ? Number.parseFloat(String(req.body.sanctionedLoadKw))
        : undefined
    });

    res.json({ success: true, data: design });
  } catch (err) {
    next(err);
  }
});

// POST /api/solar/surveys
router.post(
  "/surveys",
  authenticateJWT,
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const body = req.body ?? {};

      const area = Number.parseFloat(String(body.roofAreaSqFt));
      const bill = Number.parseFloat(String(body.monthlyBill));

      if (!Number.isFinite(area) || area <= 0) {
        throw validationError("roofAreaSqFt must be a positive number");
      }
      if (!Number.isFinite(bill) || bill < 0) {
        throw validationError("monthlyBill must be zero or greater");
      }
      if (body.roofType && !ROOF_TYPES.includes(body.roofType)) {
        throw validationError(`roofType must be one of: ${ROOF_TYPES.join(", ")}`);
      }

      const survey = await SolarDesignService.recordSiteSurvey({
        leadId: body.leadId ?? null,
        customerId: body.customerId ?? null,
        franchiseId: body.franchiseId ?? null,
        conductedBy: req.user!.userId,
        roofAreaSqFt: area,
        roofType: body.roofType,
        monthlyBill: bill,
        sanctionedLoadKw: body.sanctionedLoadKw
          ? Number.parseFloat(String(body.sanctionedLoadKw))
          : undefined,
        gpsLatitude: body.gpsLatitude ? Number.parseFloat(String(body.gpsLatitude)) : null,
        gpsLongitude: body.gpsLongitude
          ? Number.parseFloat(String(body.gpsLongitude))
          : null,
        shadingObstacles: body.shadingObstacles ?? null,
        surveyNotes: body.surveyNotes ?? null,
        state: body.state
      });

      res.status(201).json({
        success: true,
        data: survey,
        message: "Site survey recorded"
      });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/solar/surveys
router.get(
  "/surveys",
  authenticateJWT,
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const { leadId, franchiseId, customerId } = req.query;

      const surveys = await SolarDesignService.listSiteSurveys({
        leadId: leadId as string | undefined,
        franchiseId: franchiseId as string | undefined,
        customerId: customerId as string | undefined
      });

      res.json({ success: true, count: surveys.length, data: surveys });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/solar/analytics/executive
router.get(
  "/analytics/executive",
  authenticateJWT,
  requireRoles("SUPER_ADMIN", "ADMIN", "SALES_MANAGER", "FINANCE"),
  async (_req: AuthenticatedRequest, res: Response, next) => {
    try {
      const metrics = await AnalyticsService.getExecutiveMetrics();
      res.json({ success: true, data: metrics });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/solar/analytics/funnel
router.get(
  "/analytics/funnel",
  authenticateJWT,
  requireRoles("SUPER_ADMIN", "ADMIN", "SALES_MANAGER"),
  async (_req: AuthenticatedRequest, res: Response, next) => {
    try {
      const funnel = await AnalyticsService.getFunnel();
      res.json({ success: true, data: funnel });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
