/**
 * UNITE SOLAR FRANCHISE — ANALYTICS SERVICE
 *
 * Business intelligence aggregates read straight from Postgres. The grouped counts are
 * computed with COUNT queries per bucket rather than by loading every row and tallying
 * it in JavaScript, so the cost does not grow with the size of the pipeline.
 */

import { rpcJson } from "../lib/query.js";
import { getSupabase, toApiError } from "../lib/supabase.js";

export interface DashboardMetrics {
  totalLeads: number;
  activeApplications: number;
  approvedFranchises: number;
  totalRevenueProjected: number;
  totalSolarCapacityKw: number;
  leadsByStatus: Record<string, number>;
  leadsByPriority: Record<string, number>;
  applicationsByCategory: Record<string, number>;
}

const LEAD_STATUSES = [
  "NEW",
  "CONTACTED",
  "SITE_VISIT",
  "INTERESTED",
  "APPLICATION_SUBMITTED",
  "APPROVED",
  "FRANCHISE_ACTIVATED",
  "NOT_INTERESTED",
] as const;

const LEAD_PRIORITIES = ["HIGH", "MEDIUM", "LOW"] as const;

// Must match ScoreResult["category"] in src/utils/scoring.ts.
const SCORE_CATEGORIES = [
  "HIGH_POTENTIAL",
  "MEDIUM_POTENTIAL",
  "DEVELOPMENT_REQUIRED",
] as const;

async function countWhere(
  table: string,
  column: string,
  value: string,
): Promise<number> {
  const { count, error } = await getSupabase()
    .from(table)
    .select("*", { count: "exact", head: true })
    .eq(column, value);

  if (error) throw toApiError(error);
  return count ?? 0;
}

async function countAll(table: string): Promise<number> {
  const { count, error } = await getSupabase()
    .from(table)
    .select("*", { count: "exact", head: true });

  if (error) throw toApiError(error);
  return count ?? 0;
}

async function bucketCounts(
  table: string,
  column: string,
  buckets: readonly string[],
): Promise<Record<string, number>> {
  const counts = await Promise.all(
    buckets.map((b) => countWhere(table, column, b)),
  );
  // Empty buckets are dropped so the shape matches the old output, which only listed
  // statuses that actually occurred.
  return Object.fromEntries(
    buckets.map((b, i) => [b, counts[i]]).filter(([, n]) => (n as number) > 0),
  );
}

export class AnalyticsService {
  static async getExecutiveMetrics(): Promise<DashboardMetrics> {
    const aggregated = await rpcJson<DashboardMetrics>("executive_metrics");
    if (aggregated) {
      return {
        totalLeads: Number(aggregated.totalLeads) || 0,
        activeApplications: Number(aggregated.activeApplications) || 0,
        approvedFranchises: Number(aggregated.approvedFranchises) || 0,
        totalRevenueProjected: Number(aggregated.totalRevenueProjected) || 0,
        totalSolarCapacityKw: Number(aggregated.totalSolarCapacityKw) || 0,
        leadsByStatus: aggregated.leadsByStatus ?? {},
        leadsByPriority: aggregated.leadsByPriority ?? {},
        applicationsByCategory: aggregated.applicationsByCategory ?? {},
      };
    }

    const [
      totalLeads,
      activeApplications,
      approvedFranchises,
      leadsByStatus,
      leadsByPriority,
      applicationsByCategory,
    ] = await Promise.all([
      countAll("leads"),
      countAll("applications"),
      countWhere("franchises", "status", "ACTIVE"),
      bucketCounts("leads", "status", LEAD_STATUSES),
      bucketCounts("leads", "priority", LEAD_PRIORITIES),
      bucketCounts("applications", "score_category", SCORE_CATEGORIES),
    ]);

    return {
      totalLeads,
      activeApplications,
      approvedFranchises,
      totalRevenueProjected: 0,
      totalSolarCapacityKw: 0,
      leadsByStatus,
      leadsByPriority,
      applicationsByCategory,
    };
  }

  /** Conversion funnel from captured lead through to activated franchise. */
  static async getFunnel() {
    const [leads, applications, approved, activated] = await Promise.all([
      countAll("leads"),
      countAll("applications"),
      countWhere("applications", "status", "APPROVED"),
      countWhere("franchises", "status", "ACTIVE"),
    ]);

    // These four counts are not nested funnel stages, so not every pair yields a
    // conversion rate:
    //   - an application can be submitted from the public site without a lead ever being
    //     captured, so applications may exceed leads;
    //   - an application that has been activated no longer sits in APPROVED, so approved
    //     may be 0 while activated is 1.
    // Dividing regardless produced a "200%" lead-to-application rate on the executive
    // dashboard. Where the pair cannot express a conversion, return null and let the UI
    // show "—" rather than inventing a figure.
    const rate = (numerator: number, denominator: number): number | null => {
      if (denominator <= 0) return null;
      if (numerator > denominator) return null;
      return Math.round((numerator / denominator) * 1000) / 10;
    };

    return {
      stages: { leads, applications, approved, activated },
      conversion: {
        leadToApplication: rate(applications, leads),
        applicationToApproval: rate(approved, applications),
        approvalToActivation: rate(activated, approved),
        overall: rate(activated, leads),
      },
    };
  }
}
