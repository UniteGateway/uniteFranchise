import { Router, Response } from "express";
import { getSupabase, toApiError } from "../lib/supabase.js";
import { camelize } from "../lib/caseMap.js";
import { insertRow, validationError } from "../lib/query.js";
import { authenticateJWT, AuthenticatedRequest } from "../middleware/auth.js";

const router = Router();

// POST /api/stores — store survey
router.post("/", authenticateJWT, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const body = req.body ?? {};
    const { applicantId, address, city, state, areaSqFt } = body;

    if (!applicantId || !address || !city || !state || !areaSqFt) {
      throw validationError(
        "Applicant ID, address, city, state and carpet area (sq ft) are required"
      );
    }

    const area = Number.parseInt(String(areaSqFt), 10);
    if (!Number.isFinite(area) || area <= 0) {
      throw validationError("Carpet area must be a positive number of square feet");
    }

    const store = await insertRow("stores", {
      applicant_id: applicantId,
      business_id: body.businessId || null,
      address,
      city,
      district: body.district || city,
      state,
      pincode: body.pincode || null,
      latitude: body.latitude ? Number.parseFloat(body.latitude) : null,
      longitude: body.longitude ? Number.parseFloat(body.longitude) : null,
      area_sq_ft: area,
      frontage: body.frontage || null,
      storage_area: body.storageArea || null,
      parking_available: Boolean(body.parkingAvailable),
      floor_count: Number.parseInt(String(body.floorCount ?? "1"), 10) || 1,
      ownership_type: body.ownershipType || "OWNED",
      google_maps_url: body.googleMapsUrl || null
    });

    res.status(201).json({
      success: true,
      data: store,
      message: "Store survey saved successfully"
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/stores/photos — photo checklist upload
router.post(
  "/photos",
  authenticateJWT,
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const body = req.body ?? {};
      const { applicationId, type, fileUrl } = body;

      if (!applicationId || !type || !fileUrl) {
        throw validationError(
          "Application ID, photo type and image file URL are required"
        );
      }

      const photo = await insertRow("store_photos", {
        application_id: applicationId,
        type,
        file_url: fileUrl,
        thumbnail_url: body.thumbnailUrl || fileUrl,
        file_name: body.fileName || `${String(type).toLowerCase()}_${Date.now()}.jpg`,
        mime_type: body.mimeType || "image/jpeg",
        latitude: body.latitude ? Number.parseFloat(body.latitude) : null,
        longitude: body.longitude ? Number.parseFloat(body.longitude) : null,
        captured_at: body.capturedAt || new Date().toISOString(),
        uploaded_by: req.user!.userId
      });

      res.status(201).json({
        success: true,
        data: photo,
        message: "Photo checklist image uploaded successfully"
      });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/stores/photos/:applicationId
router.get(
  "/photos/:applicationId",
  authenticateJWT,
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const { data, error } = await getSupabase()
        .from("store_photos")
        .select("*")
        .eq("application_id", req.params.applicationId)
        .order("created_at", { ascending: true })
        .limit(30);

      if (error) throw toApiError(error);

      const photos = camelize<any[]>(data ?? []);
      res.json({ success: true, count: photos.length, data: photos });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
