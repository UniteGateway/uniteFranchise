import { Router, Response } from "express";
import { getSupabase, toApiError } from "../lib/supabase.js";
import { camelize, pickSnake } from "../lib/caseMap.js";
import {
  listRows,
  listAll,
  findByIdOrKey,
  insertRow,
  notFound,
  validationError
} from "../lib/query.js";
import { authenticateJWT, requireRoles, AuthenticatedRequest } from "../middleware/auth.js";
import { audit } from "../lib/audit.js";

const router = Router();

// GET /api/categories — public
router.get("/categories", async (_req, res, next) => {
  try {
    const data = await listAll("product_categories", "display_order");
    res.json({ success: true, count: data.length, data });
  } catch (err) {
    next(err);
  }
});

// GET /api/brands — public
router.get("/brands", async (_req, res, next) => {
  try {
    const data = await listAll("partner_brands", "display_order");
    res.json({ success: true, count: data.length, data });
  } catch (err) {
    next(err);
  }
});

// POST /api/brands
router.post(
  "/brands",
  authenticateJWT,
  requireRoles("SUPER_ADMIN", "ADMIN"),
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const body = req.body ?? {};
      if (!body.name) throw validationError("Brand name is required");

      const supabase = getSupabase();

      // display_order used to be derived from array length; take the current max so
      // deleting a brand cannot cause two brands to share a position.
      const { data: last, error: lastError } = await supabase
        .from("partner_brands")
        .select("display_order")
        .order("display_order", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (lastError) throw toApiError(lastError);

      const brand = await insertRow("partner_brands", {
        name: body.name,
        logo: body.logo || null,
        category: body.category || "Solar Solutions",
        description: body.description || null,
        active: true,
        territories: body.territories || "Pan-India",
        commercial_terms: body.commercialTerms || "6–10% margin",
        display_order: (last?.display_order ?? 0) + 1
      });

      audit(req, {
        action: "BRAND_CREATED",
        entityType: "partner_brands",
        entityId: (brand as any).id,
        details: { name: body.name }
      });

      res.status(201).json({
        success: true,
        data: brand,
        message: "Partner brand added successfully"
      });
    } catch (err) {
      next(err);
    }
  }
);

// DELETE /api/brands/:id
router.delete(
  "/brands/:id",
  authenticateJWT,
  requireRoles("SUPER_ADMIN", "ADMIN"),
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const existing = await findByIdOrKey<any>("partner_brands", req.params.id);
      if (!existing) throw notFound("Brand");

      const { error } = await getSupabase()
        .from("partner_brands")
        .delete()
        .eq("id", existing.id);
      if (error) throw toApiError(error);

      audit(req, {
        action: "BRAND_DELETED",
        entityType: "partner_brands",
        entityId: existing.id,
        details: { name: existing.name }
      });

      res.json({ success: true, message: "Partner brand removed" });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/products — public
router.get("/products", async (req, res, next) => {
  try {
    const { categoryId, brandId, search, activeOnly, page, limit } = req.query;

    const result = await listRows("products", {
      filters: {
        category_id: categoryId,
        brand_id: brandId,
        ...(activeOnly === "true" || activeOnly === "1" ? { active: true } : {})
      },
      searchColumns: ["name", "sku", "specifications"],
      searchTerm: search,
      orderBy: "created_at",
      page,
      limit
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

// POST /api/products
router.post(
  "/products",
  authenticateJWT,
  requireRoles("SUPER_ADMIN", "ADMIN", "STOCK_MANAGER"),
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const body = req.body ?? {};
      const { sku, name, mrp, sellingPrice } = body;

      if (!sku || !name || mrp === undefined || sellingPrice === undefined) {
        throw validationError("SKU, name, MRP and selling price are required");
      }

      const selling = Number.parseFloat(String(sellingPrice));
      if (!Number.isFinite(selling)) throw validationError("Selling price must be a number");

      const product = await insertRow("products", {
        sku,
        name,
        category_id: body.categoryId || null,
        brand_id: body.brandId || null,
        mrp: Number.parseFloat(String(mrp)) || 0,
        selling_price: selling,
        purchase_price:
          body.purchasePrice !== undefined
            ? Number.parseFloat(String(body.purchasePrice))
            : selling * 0.9,
        margin_min: body.marginMin !== undefined ? Number.parseFloat(String(body.marginMin)) : 6,
        margin_max: body.marginMax !== undefined ? Number.parseFloat(String(body.marginMax)) : 10,
        specifications: body.specifications || null,
        warranty_years: Number.parseInt(String(body.warrantyYears ?? "5"), 10) || 5,
        image_url: body.imageUrl || null,
        active: true,
        in_stock: true,
        featured: Boolean(body.featured)
      });

      audit(req, {
        action: "PRODUCT_CREATED",
        entityType: "products",
        entityId: (product as any).id,
        details: { sku, name }
      });

      res.status(201).json({
        success: true,
        data: product,
        message: "Product added to catalogue"
      });
    } catch (err) {
      next(err);
    }
  }
);

// PUT /api/products/:id
router.put(
  "/products/:id",
  authenticateJWT,
  requireRoles("SUPER_ADMIN", "ADMIN", "STOCK_MANAGER"),
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const existing = await findByIdOrKey<any>("products", req.params.id, "sku");
      if (!existing) throw notFound("Product");

      // Only catalogue fields are writable; id/created_at cannot be overwritten by
      // spreading the whole request body the way the previous version did.
      const updates = pickSnake(req.body ?? {}, [
        "sku",
        "name",
        "categoryId",
        "brandId",
        "mrp",
        "sellingPrice",
        "purchasePrice",
        "marginMin",
        "marginMax",
        "specifications",
        "warrantyYears",
        "imageUrl",
        "active",
        "inStock",
        "featured"
      ]);

      if (Object.keys(updates).length === 0) {
        throw validationError("No editable fields supplied");
      }

      const { data, error } = await getSupabase()
        .from("products")
        .update(updates)
        .eq("id", existing.id)
        .select()
        .single();

      if (error) throw toApiError(error);

      audit(req, {
        action: "PRODUCT_UPDATED",
        entityType: "products",
        entityId: existing.id,
        details: { sku: existing.sku, fields: Object.keys(updates) }
      });

      res.json({ success: true, data: camelize(data), message: "Product updated" });
    } catch (err) {
      next(err);
    }
  }
);

// DELETE /api/products/:id
router.delete(
  "/products/:id",
  authenticateJWT,
  requireRoles("SUPER_ADMIN", "ADMIN"),
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const existing = await findByIdOrKey<any>("products", req.params.id, "sku");
      if (!existing) throw notFound("Product");

      const { error } = await getSupabase().from("products").delete().eq("id", existing.id);
      if (error) throw toApiError(error);

      audit(req, {
        action: "PRODUCT_DELETED",
        entityType: "products",
        entityId: existing.id,
        details: { sku: existing.sku, name: existing.name }
      });

      res.json({ success: true, message: "Product removed from catalogue" });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
