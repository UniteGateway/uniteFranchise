import { Router, Response } from "express";
import { getSupabase, toApiError } from "../lib/supabase.js";
import { camelize } from "../lib/caseMap.js";
import { listRows, pageWindow, validationError } from "../lib/query.js";
import { authenticateJWT, AuthenticatedRequest } from "../middleware/auth.js";
import { audit } from "../lib/audit.js";

const router = Router();

async function ownedFranchiseId(userId: string): Promise<string | null> {
  const { data, error } = await getSupabase()
    .from("franchises")
    .select("id")
    .eq("partner_user_id", userId)
    .maybeSingle();
  if (error) throw toApiError(error);
  return (data?.id as string | undefined) ?? null;
}

/** Partners are pinned to their own store; staff may pass ?franchiseId=. */
async function scopedFranchiseId(req: AuthenticatedRequest): Promise<string | undefined> {
  const requested = typeof req.query.franchiseId === "string" ? req.query.franchiseId : undefined;
  if (req.user!.role === "FRANCHISE_PARTNER") {
    const owned = await ownedFranchiseId(req.user!.userId);
    if (!owned) {
      throw Object.assign(new Error("This account is not linked to a franchise"), {
        statusCode: 404,
        code: "NO_FRANCHISE"
      });
    }
    return owned;
  }
  return requested;
}

function withAvailable(rows: any[]) {
  return rows.map((row) => ({
    ...row,
    availableQuantity: Math.max(0, (row.quantity ?? 0) - (row.reservedQuantity ?? 0))
  }));
}

// GET /api/inventory
router.get("/", authenticateJWT, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const franchiseId = await scopedFranchiseId(req);
    const productId = typeof req.query.productId === "string" ? req.query.productId : undefined;
    const lowStock = req.query.lowStock === "true" || req.query.lowStock === "1";

    const result = await listRows("inventory", {
      filters: {
        franchise_id: franchiseId,
        product_id: productId,
        ...(lowStock ? { is_low_stock: true } : {})
      },
      orderBy: "updated_at",
      page: req.query.page,
      limit: req.query.limit,
      select: "*, product:products(id, sku, name, selling_price)"
    });

    res.json({
      success: true,
      count: result.data.length,
      data: withAvailable(result.data),
      meta: result.meta
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/inventory/transactions
router.post(
  "/transactions",
  authenticateJWT,
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const { productId, franchiseId, type, quantity, referenceNumber, notes } =
        req.body ?? {};

      if (!productId || !type || quantity === undefined) {
        throw validationError("Product ID, type and quantity are required");
      }

      const qty = Number.parseInt(String(quantity), 10);
      if (!Number.isFinite(qty) || qty < 0) {
        throw validationError("Quantity must be zero or greater");
      }

      let scopedId = franchiseId || null;
      if (req.user!.role === "FRANCHISE_PARTNER") {
        const owned = await ownedFranchiseId(req.user!.userId);
        if (!owned) {
          throw Object.assign(new Error("This account is not linked to a franchise"), {
            statusCode: 404,
            code: "NO_FRANCHISE"
          });
        }
        scopedId = owned;
      }

      // The whole read-adjust-write-log sequence happens inside one Postgres
      // transaction, so concurrent movements cannot overwrite each other.
      const { data, error } = await getSupabase().rpc("record_stock_transaction", {
        p_product_id: productId,
        p_franchise_id: scopedId,
        p_type: type,
        p_quantity: qty,
        p_reference_number: referenceNumber || null,
        p_notes: notes || null,
        p_created_by: req.user!.userId
      });

      if (error) throw toApiError(error);

      audit(req, {
        action: "STOCK_MOVEMENT",
        entityType: "inventory",
        entityId: productId,
        details: { type, quantity: qty, franchiseId: scopedId }
      });

      res.status(201).json({
        success: true,
        data,
        message: `Stock transaction logged: ${type} (${qty})`
      });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/inventory/transactions
router.get(
  "/transactions",
  authenticateJWT,
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const franchiseId = await scopedFranchiseId(req);
      const productId = typeof req.query.productId === "string" ? req.query.productId : undefined;
      const { page, limit, from, to } = pageWindow(req.query.page, req.query.limit);

      const select = franchiseId
        ? "*, product:products(id, sku, name), inventory!inner(id, franchise_id)"
        : "*, product:products(id, sku, name)";

      let query = getSupabase()
        .from("stock_transactions")
        .select(select, { count: "exact" });

      if (franchiseId) query = query.eq("inventory.franchise_id", franchiseId);
      if (productId) query = query.eq("product_id", productId);

      const { data, error, count } = await query
        .order("created_at", { ascending: false })
        .range(from, to);

      if (error) {
        if (error.code === "PGRST103") {
          return res.json({
            success: true,
            count: 0,
            data: [],
            meta: { total: 0, page, limit, pages: 1 }
          });
        }
        throw toApiError(error);
      }

      const total = count ?? 0;
      const list = camelize<any[]>(data ?? []);
      res.json({
        success: true,
        count: list.length,
        data: list,
        meta: { total, page, limit, pages: Math.max(1, Math.ceil(total / limit)) }
      });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
