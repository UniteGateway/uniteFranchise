import { Router, Response } from "express";
import { getSupabase, toApiError } from "../lib/supabase.js";
import { camelize } from "../lib/caseMap.js";
import { notFound } from "../lib/query.js";
import { authenticateJWT, AuthenticatedRequest } from "../middleware/auth.js";

const router = Router();

/**
 * Customer portal API.
 *
 * Replaces the fixtures behind /api/v1/customer/*. Everything here is real except live
 * generation telemetry, which is deliberately absent: that data comes off inverter
 * hardware and there is no integration, so the endpoint reports it as unavailable rather
 * than inventing kilowatt-hours a customer might act on.
 *
 * Customers are rows in `customers`, not auth users — there is no customer login. The
 * portal is therefore read by staff or by the franchise partner who owns the customer,
 * and scoping is enforced accordingly.
 */

/** A partner may only read customers belonging to their own franchise. */
async function assertCanRead(
  req: AuthenticatedRequest,
  customer: { franchise_id: string | null }
): Promise<boolean> {
  if (["SUPER_ADMIN", "ADMIN", "SALES_MANAGER", "CUSTOMER_CARE", "FINANCE"].includes(req.user!.role)) {
    return true;
  }

  if (!customer.franchise_id) return false;

  const { data, error } = await getSupabase()
    .from("franchises")
    .select("id")
    .eq("id", customer.franchise_id)
    .eq("partner_user_id", req.user!.userId)
    .maybeSingle();

  if (error) throw toApiError(error);
  return Boolean(data);
}

// GET /api/customer-portal/:customerId
router.get("/:customerId", authenticateJWT, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const supabase = getSupabase();

    const { data: customer, error } = await supabase
      .from("customers")
      .select("*, franchise:franchises(id, franchise_number)")
      .eq("id", req.params.customerId)
      .maybeSingle();

    if (error) throw toApiError(error);
    if (!customer) throw notFound("Customer");

    if (!(await assertCanRead(req, customer as any))) {
      return res.status(403).json({
        success: false,
        error: { code: "FORBIDDEN", message: "This customer belongs to another franchise" }
      });
    }

    const [orders, quotations, services] = await Promise.all([
      supabase.from("sales_orders").select("*").eq("customer_id", customer.id).order("created_at", { ascending: false }).limit(50),
      supabase.from("quotations").select("*").eq("customer_id", customer.id).order("created_at", { ascending: false }).limit(50),
      supabase.from("services").select("*").eq("customer_id", customer.id).order("created_at", { ascending: false }).limit(50),
    ]);

    for (const r of [orders, quotations, services]) {
      if (r.error) throw toApiError(r.error);
    }

    // payment_transactions.order_id references sales_orders, not customers, so payments
    // are reached through this customer's orders rather than by their own id.
    const orderIds = (orders.data ?? []).map((o: any) => o.id);
    const payments = orderIds.length
      ? await supabase
          .from("payment_transactions")
          .select("*")
          .in("order_id", orderIds)
          .order("created_at", { ascending: false })
          .limit(50)
      : { data: [], error: null };

    if (payments.error) throw toApiError(payments.error);

    const orderTotal = (orders.data ?? []).reduce((s: number, r: any) => s + (Number(r.total_amount) || 0), 0);
    const serviceTotal = (services.data ?? []).reduce((s: number, r: any) => s + (Number(r.service_value) || 0), 0);
    const paid = (payments.data ?? [])
      .filter((p: any) => p.status === "SUCCESS")
      .reduce((s: number, r: any) => s + (Number(r.amount) || 0), 0);

    res.json({
      success: true,
      data: {
        profile: camelize(customer),
        ledger: {
          orderTotal,
          serviceTotal,
          billedTotal: orderTotal + serviceTotal,
          paid,
          outstanding: Math.max(0, orderTotal + serviceTotal - paid)
        },
        orders: camelize(orders.data ?? []),
        quotations: camelize(quotations.data ?? []),
        services: camelize(services.data ?? []),
        payments: camelize(payments.data ?? []),
        telemetry: {
          available: false,
          reason:
            "Live generation data requires an inverter integration, which is not connected. " +
            "No readings are stored for this customer."
        }
      }
    });
  } catch (err) {
    next(err);
  }
});

export default router;
