import { Router, Response } from "express";
import { getSupabase, toApiError } from "../lib/supabase.js";
import { camelize } from "../lib/caseMap.js";
import { rpcJson } from "../lib/query.js";
import { authenticateJWT, requireRoles, AuthenticatedRequest } from "../middleware/auth.js";
import { HQ_DASHBOARD_ROLES, STAFF_ROLES } from "../lib/roles.js";

const PARTNER_OR_STAFF = [...STAFF_ROLES, "FRANCHISE_PARTNER"] as const;

const router = Router();

/**
 * Counts rows matching a filter without transferring them.
 *
 * The in-memory version pulled whole collections into JavaScript and called .length on
 * filtered copies; these run as COUNT in Postgres with head:true so no rows come back.
 */
async function countRows(
  table: string,
  filters: Record<string, unknown> = {}
): Promise<number> {
  let query = getSupabase().from(table).select("*", { count: "exact", head: true });

  for (const [column, value] of Object.entries(filters)) {
    if (value === undefined || value === null) continue;
    if (Array.isArray(value)) query = query.in(column, value);
    else query = query.eq(column, value);
  }

  const { count, error } = await query;
  if (error) throw toApiError(error);
  return count ?? 0;
}

// GET /api/dashboard/admin — HQ metrics. Partners use /api/partner/summary.
router.get("/admin", authenticateJWT, requireRoles(...HQ_DASHBOARD_ROLES), async (_req: AuthenticatedRequest, res: Response, next) => {
  try {
    const aggregated = await rpcJson<{
      totalLeads: number;
      newLeads: number;
      applications: number;
      underReview: number;
      approved: number;
      activeFranchises: number;
      totalFranchiseFees: number;
      leadStatusBreakdown: Record<string, number>;
      applicationStatusBreakdown: Record<string, number>;
    }>("dashboard_admin_metrics");

    const metrics = aggregated ?? {
      totalLeads: await countRows("leads"),
      newLeads: await countRows("leads", { status: "NEW" }),
      applications: await countRows("applications"),
      underReview: await countRows("applications", { status: ["UNDER_REVIEW", "SUBMITTED"] }),
      approved: await countRows("applications", { status: "APPROVED" }),
      activeFranchises: await countRows("franchises", { status: "ACTIVE" }),
      totalFranchiseFees: 0,
      leadStatusBreakdown: {},
      applicationStatusBreakdown: {}
    };

    const totalLeads = Number(metrics.totalLeads) || 0;
    const activeFranchises = Number(metrics.activeFranchises) || 0;
    const conversionRate =
      totalLeads > 0 ? ((activeFranchises / totalLeads) * 100).toFixed(1) : "0.0";

    // Directory widget: 12 rows, not the whole country.
    const territories = await getSupabase()
      .from("territories")
      .select("name, state, status")
      .order("name")
      .limit(12);

    if (territories.error) throw toApiError(territories.error);

    res.json({
      success: true,
      data: {
        metrics: {
          totalLeads,
          newLeads: Number(metrics.newLeads) || 0,
          applications: Number(metrics.applications) || 0,
          underReview: Number(metrics.underReview) || 0,
          approved: Number(metrics.approved) || 0,
          activeFranchises,
          totalFranchiseFees: Number(metrics.totalFranchiseFees) || 0,
          conversionRate: `${conversionRate}%`
        },
        leadStatusBreakdown: metrics.leadStatusBreakdown ?? {},
        applicationStatusBreakdown: metrics.applicationStatusBreakdown ?? {},
        topTerritories: camelize(territories.data ?? [])
      }
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/dashboard/pipeline — application stage counts for the CRM funnel.
router.get("/pipeline", authenticateJWT, requireRoles(...STAFF_ROLES), async (_req: AuthenticatedRequest, res: Response, next) => {
  try {
    const aggregated = await rpcJson<{
      byStatus: Record<string, number>;
      pendingFollowUps: number;
      totalApplications: number;
      activeFranchises: number;
      committedFees: number;
      approvedApplications: number;
    }>("dashboard_pipeline_counts");

    res.json({
      success: true,
      data: aggregated ?? {
        byStatus: {},
        pendingFollowUps: 0,
        totalApplications: await countRows("applications"),
        activeFranchises: await countRows("franchises", { status: "ACTIVE" }),
        committedFees: 0,
        approvedApplications: 0
      }
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/dashboard/sales
router.get("/sales", authenticateJWT, requireRoles(...STAFF_ROLES), async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const supabase = getSupabase();
    const userId = req.user!.userId;
    const today = new Date().toISOString().slice(0, 10);

    const [
      totalLeads,
      siteVisits,
      closures,
      qualifiedLeads,
      todaysFollowups,
      recentLeads,
      pendingFollowUps
    ] = await Promise.all([
      countRows("leads", { salesperson_id: userId }),
      countRows("leads", { salesperson_id: userId, status: "SITE_VISIT" }),
      countRows("franchises", { status: "ACTIVE" }),
      supabase
        .from("leads")
        .select("*", { count: "exact", head: true })
        .eq("salesperson_id", userId)
        .gte("potential_score", 75),
      supabase
        .from("follow_ups")
        .select("*", { count: "exact", head: true })
        .eq("salesperson_id", userId)
        .gte("scheduled_at", `${today}T00:00:00.000Z`)
        .lt("scheduled_at", `${today}T23:59:59.999Z`),
      supabase
        .from("leads")
        .select("*")
        .eq("salesperson_id", userId)
        .order("created_at", { ascending: false })
        .limit(10),
      supabase
        .from("follow_ups")
        .select("*")
        .eq("salesperson_id", userId)
        .eq("status", "PENDING")
        .order("scheduled_at", { ascending: true })
        .limit(10)
    ]);

    if (qualifiedLeads.error) throw toApiError(qualifiedLeads.error);
    if (todaysFollowups.error) throw toApiError(todaysFollowups.error);
    if (recentLeads.error) throw toApiError(recentLeads.error);
    if (pendingFollowUps.error) throw toApiError(pendingFollowUps.error);

    res.json({
      success: true,
      data: {
        metrics: {
          totalLeads,
          todaysFollowups: todaysFollowups.count ?? 0,
          siteVisits,
          qualifiedLeads: qualifiedLeads.count ?? 0,
          closures
        },
        recentLeads: camelize(recentLeads.data ?? []),
        pendingFollowUps: camelize(pendingFollowUps.data ?? [])
      }
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/dashboard/franchise
router.get(
  "/franchise",
  authenticateJWT,
  requireRoles(...PARTNER_OR_STAFF),
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const supabase = getSupabase();
      const { franchiseId } = req.query;
      let scope: Record<string, string> = {};

      if (req.user!.role === "FRANCHISE_PARTNER") {
        const { data: owned, error: ownedError } = await supabase
          .from("franchises")
          .select("id")
          .eq("partner_user_id", req.user!.userId)
          .maybeSingle();
        if (ownedError) throw toApiError(ownedError);
        if (!owned) {
          return res.json({
            success: true,
            data: { metrics: { customers: 0, quotations: 0, orders: 0, services: 0 }, recentOrders: [], recentServices: [] }
          });
        }
        // Partners are pinned to their own franchise. A query-string franchiseId must
        // not leak another store's recent orders/services.
        scope = { franchise_id: owned.id as string };
      } else if (franchiseId) {
        scope = { franchise_id: franchiseId as string };
      }

      const scopedId = scope.franchise_id;
      const empty = { data: [] as any[], error: null };
      const [customers, quotations, orders, services, recentOrders, recentServices] =
        await Promise.all([
          countRows("customers", scope),
          countRows("quotations", scope),
          countRows("sales_orders", scope),
          countRows("services", scope),
          // Unscoped HQ would otherwise stream the newest orders of every franchise.
          scopedId
            ? supabase
                .from("sales_orders")
                .select("*")
                .eq("franchise_id", scopedId)
                .order("created_at", { ascending: false })
                .limit(5)
            : Promise.resolve(empty),
          scopedId
            ? supabase
                .from("services")
                .select("*")
                .eq("franchise_id", scopedId)
                .order("created_at", { ascending: false })
                .limit(5)
            : Promise.resolve(empty)
        ]);

      if (recentOrders.error) throw toApiError(recentOrders.error);
      if (recentServices.error) throw toApiError(recentServices.error);

      res.json({
        success: true,
        data: {
          metrics: { customers, quotations, orders, services },
          recentOrders: camelize(recentOrders.data ?? []),
          recentServices: camelize(recentServices.data ?? [])
        }
      });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/dashboard/stock
router.get("/stock", authenticateJWT, requireRoles(...STAFF_ROLES), async (_req: AuthenticatedRequest, res: Response, next) => {
  try {
    const supabase = getSupabase();

    const [totalProducts, inStockCount, totalCategories, totalBrands, products] =
      await Promise.all([
        countRows("products"),
        countRows("products", { in_stock: true }),
        countRows("product_categories"),
        countRows("partner_brands"),
        supabase.from("products").select("*").order("name").limit(50)
      ]);

    if (products.error) throw toApiError(products.error);

    res.json({
      success: true,
      data: {
        metrics: { totalProducts, inStockCount, totalCategories, totalBrands },
        products: camelize(products.data ?? [])
      }
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/dashboard/services
router.get(
  "/services",
  authenticateJWT,
  requireRoles(...STAFF_ROLES),
  async (_req: AuthenticatedRequest, res: Response, next) => {
    try {
      const supabase = getSupabase();

      const totals = await rpcJson<{
        totalServices: number;
        totalProjectValue: number;
        totalFranchiseProfitShare: number;
      }>("services_dashboard_metrics");

      const services = await supabase
        .from("services")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50);

      if (services.error) throw toApiError(services.error);

      res.json({
        success: true,
        data: {
          metrics: {
            totalServices: Number(totals?.totalServices) || 0,
            totalProjectValue: Number(totals?.totalProjectValue) || 0,
            totalFranchiseProfitShare: Number(totals?.totalFranchiseProfitShare) || 0
          },
          services: camelize(services.data ?? [])
        }
      });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
