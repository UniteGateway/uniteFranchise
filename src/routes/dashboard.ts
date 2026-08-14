import { Router, Response } from "express";
import { db } from "../services/store.js";
import { authenticateJWT, AuthenticatedRequest } from "../middleware/auth.js";

const router = Router();

// GET /api/dashboard/admin
router.get("/admin", authenticateJWT, (_req: AuthenticatedRequest, res: Response) => {
  const totalLeads = db.leads.length;
  const newLeads = db.leads.filter((l) => l.status === "NEW").length;
  const applications = db.applications.length;
  const underReview = db.applications.filter((a) => a.status === "UNDER_REVIEW" || a.status === "SUBMITTED").length;
  const approved = db.applications.filter((a) => a.status === "APPROVED").length;
  const activeFranchises = db.franchises.filter((f) => f.status === "ACTIVE").length;

  const totalFranchiseFees = db.franchises.reduce((sum, f) => sum + (f.franchiseFee || 500000), 0);
  const conversionRate = totalLeads > 0 ? ((activeFranchises / totalLeads) * 100).toFixed(1) : "0.0";

  res.json({
    success: true,
    data: {
      metrics: {
        totalLeads,
        newLeads,
        applications,
        underReview,
        approved,
        activeFranchises,
        totalFranchiseFees,
        conversionRate: `${conversionRate}%`
      },
      leadStatusBreakdown: {
        NEW: db.leads.filter((l) => l.status === "NEW").length,
        CONTACTED: db.leads.filter((l) => l.status === "CONTACTED").length,
        SITE_VISIT: db.leads.filter((l) => l.status === "SITE_VISIT").length,
        INTERESTED: db.leads.filter((l) => l.status === "INTERESTED").length,
        APPLICATION_SUBMITTED: db.leads.filter((l) => l.status === "APPLICATION_SUBMITTED").length,
        APPROVED: db.leads.filter((l) => l.status === "APPROVED").length,
        FRANCHISE_ACTIVATED: db.leads.filter((l) => l.status === "FRANCHISE_ACTIVATED").length
      },
      topTerritories: db.territories.map((t) => ({ name: t.name, state: t.state, status: t.status }))
    }
  });
});

// GET /api/dashboard/sales
router.get("/sales", authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.userId;
  const userLeads = db.leads.filter((l) => l.salespersonId === userId || !userId);
  const totalLeads = userLeads.length;

  const todayStr = new Date().toISOString().slice(0, 10);
  const todaysFollowups = db.followUps.filter((f) => (f.salespersonId === userId || !userId) && f.scheduledAt.startsWith(todayStr)).length;
  const siteVisits = userLeads.filter((l) => l.status === "SITE_VISIT").length;
  const qualifiedLeads = userLeads.filter((l) => (l.potentialScore || 0) >= 75).length;
  const closures = db.franchises.length;

  res.json({
    success: true,
    data: {
      metrics: {
        totalLeads,
        todaysFollowups,
        siteVisits,
        qualifiedLeads,
        closures
      },
      recentLeads: userLeads.slice(0, 10),
      pendingFollowUps: db.followUps.filter((f) => f.status === "PENDING").slice(0, 10)
    }
  });
});

// GET /api/dashboard/franchise
router.get("/franchise", authenticateJWT, (_req: AuthenticatedRequest, res: Response) => {
  res.json({
    success: true,
    data: {
      metrics: {
        customers: db.customers.length,
        quotations: db.quotations.length,
        orders: db.salesOrders.length,
        services: db.services.length,
        tickets: db.supportTickets.length
      },
      recentOrders: db.salesOrders.slice(0, 5),
      recentServices: db.services.slice(0, 5)
    }
  });
});

// GET /api/dashboard/stock
router.get("/stock", authenticateJWT, (_req: AuthenticatedRequest, res: Response) => {
  const totalProducts = db.products.length;
  const inStockCount = db.products.filter((p) => p.inStock).length;
  const totalCategories = db.productCategories.length;
  const totalBrands = db.partnerBrands.length;

  res.json({
    success: true,
    data: {
      metrics: {
        totalProducts,
        inStockCount,
        totalCategories,
        totalBrands
      },
      products: db.products
    }
  });
});

// GET /api/dashboard/services
router.get("/services", authenticateJWT, (_req: AuthenticatedRequest, res: Response) => {
  const totalServices = db.services.length;
  const totalProjectValue = db.services.reduce((sum, s) => sum + (s.serviceValue || 0), 0);
  const totalFranchiseProfitShare = db.services.reduce((sum, s) => sum + (s.franchiseProfitShare || 0), 0);

  res.json({
    success: true,
    data: {
      metrics: {
        totalServices,
        totalProjectValue,
        totalFranchiseProfitShare
      },
      services: db.services
    }
  });
});

export default router;
