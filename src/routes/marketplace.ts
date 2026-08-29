import { Router, Response } from "express";
import { getSupabase, toApiError } from "../lib/supabase.js";
import { camelize } from "../lib/caseMap.js";
import { listRows, insertRow, notFound, validationError } from "../lib/query.js";
import { authenticateJWT, requireRoles, AuthenticatedRequest } from "../middleware/auth.js";

const router = Router();
const ref = (p: string) =>
  `${p}-${Date.now().toString(36).toUpperCase()}${Math.floor(Math.random() * 900 + 100)}`;

/**
 * Ecosystem marketplace — equipment, EPC services, financing and logistics offers that
 * franchise partners can find and enquire about. Replaces the fixture listings served
 * from /api/v1/marketplace/*.
 */

// GET /api/marketplace/listings
router.get("/listings", authenticateJWT, async (req: AuthenticatedRequest, res, next) => {
  try {
    const result = await listRows("marketplace_listings", {
      filters: {
        category: req.query.category,
        ...(req.query.includeInactive === "true" ? {} : { active: true })
      },
      ciFilters: { state: req.query.state },
      searchColumns: ["title", "provider_name"],
      searchTerm: req.query.search,
      orderBy: "created_at",
      page: req.query.page,
      limit: req.query.limit
    });
    res.json({ success: true, data: result.data, meta: result.meta });
  } catch (err) {
    next(err);
  }
});

// POST /api/marketplace/listings
router.post(
  "/listings",
  authenticateJWT,
  requireRoles("SUPER_ADMIN", "ADMIN", "STOCK_MANAGER"),
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const b = req.body ?? {};
      if (!b.title || !b.providerName) {
        throw validationError("title and providerName are required");
      }

      const from = b.priceFrom !== undefined ? Number.parseFloat(String(b.priceFrom)) : null;
      const to = b.priceTo !== undefined ? Number.parseFloat(String(b.priceTo)) : null;
      if (from !== null && to !== null && to < from) {
        throw validationError("priceTo cannot be lower than priceFrom");
      }

      const listing = await insertRow("marketplace_listings", {
        listing_code: b.listingCode || ref("MKT"),
        title: b.title,
        category: b.category || "EQUIPMENT",
        provider_name: b.providerName,
        description: b.description || null,
        state: b.state || null,
        city: b.city || null,
        price_from: from,
        price_to: to,
        unit: b.unit || null,
        contact_email: b.contactEmail || null,
        contact_phone: b.contactPhone || null,
        created_by: req.user!.userId,
        active: true
      });

      res.status(201).json({ success: true, data: listing, message: "Listing published" });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/marketplace/enquiries
router.get("/enquiries", authenticateJWT, async (req: AuthenticatedRequest, res, next) => {
  try {
    const result = await listRows("marketplace_enquiries", {
      filters: { status: req.query.status, listing_id: req.query.listingId },
      orderBy: "created_at",
      page: req.query.page,
      limit: req.query.limit,
      select: "*, listing:marketplace_listings(id, title, provider_name, category)"
    });
    res.json({ success: true, data: result.data, meta: result.meta });
  } catch (err) {
    next(err);
  }
});

// POST /api/marketplace/enquiries
router.post("/enquiries", authenticateJWT, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const b = req.body ?? {};
    if (!b.listingId) throw validationError("listingId is required");

    const enquiry = await insertRow("marketplace_enquiries", {
      listing_id: b.listingId,
      franchise_id: b.franchiseId || null,
      raised_by: req.user!.userId,
      message: b.message || null,
      status: "OPEN"
    });

    res.status(201).json({ success: true, data: enquiry, message: "Enquiry sent" });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/marketplace/enquiries/:id/status
router.patch(
  "/enquiries/:id/status",
  authenticateJWT,
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const { status } = req.body ?? {};
      if (!["OPEN", "RESPONDED", "CLOSED"].includes(status)) {
        throw validationError("status must be OPEN, RESPONDED or CLOSED");
      }

      const { data, error } = await getSupabase()
        .from("marketplace_enquiries")
        .update({ status })
        .eq("id", req.params.id)
        .select()
        .maybeSingle();

      if (error) throw toApiError(error);
      if (!data) throw notFound("Enquiry");

      res.json({ success: true, data: camelize(data) });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
