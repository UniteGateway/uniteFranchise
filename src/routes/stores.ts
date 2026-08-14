import { Router, Response } from "express";
import { db } from "../services/store.js";
import { authenticateJWT, AuthenticatedRequest } from "../middleware/auth.js";

const router = Router();

// POST /api/stores (Store Survey)
router.post("/", authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const { applicantId, businessId, address, city, district, state, pincode, latitude, longitude, areaSqFt, frontage, storageArea, parkingAvailable, floorCount, ownershipType, googleMapsUrl } = req.body;

  if (!applicantId || !address || !city || !state || !areaSqFt) {
    return res.status(400).json({
      success: false,
      error: { code: "VALIDATION_ERROR", message: "Applicant ID, address, city, state and carpet area (sq ft) are required" }
    });
  }

  const store = {
    id: `str-${Date.now()}`,
    applicantId,
    businessId: businessId || null,
    address,
    city,
    district: district || city,
    state,
    pincode,
    latitude: latitude ? parseFloat(latitude) : null,
    longitude: longitude ? parseFloat(longitude) : null,
    areaSqFt: parseInt(String(areaSqFt), 10),
    frontage: frontage || "15 ft",
    storageArea: storageArea || "100 sq ft",
    parkingAvailable: Boolean(parkingAvailable),
    floorCount: floorCount ? parseInt(String(floorCount), 10) : 1,
    ownershipType: ownershipType || "OWNED",
    googleMapsUrl: googleMapsUrl || null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  db.stores.push(store);
  res.status(201).json({ success: true, data: store, message: "Store survey saved successfully" });
});

// POST /api/photos (Photo upload checklist)
router.post("/photos", authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const { applicationId, type, fileUrl, thumbnailUrl, fileName, mimeType, latitude, longitude, capturedAt } = req.body;

  if (!applicationId || !type || !fileUrl) {
    return res.status(400).json({
      success: false,
      error: { code: "VALIDATION_ERROR", message: "Application ID, photo type and image file URL are required" }
    });
  }

  const photo = {
    id: `pho-${Date.now()}`,
    applicationId,
    type,
    fileUrl,
    thumbnailUrl: thumbnailUrl || fileUrl,
    fileName: fileName || `${type.toLowerCase()}_${Date.now()}.jpg`,
    mimeType: mimeType || "image/jpeg",
    latitude: latitude ? parseFloat(latitude) : null,
    longitude: longitude ? parseFloat(longitude) : null,
    capturedAt: capturedAt || new Date().toISOString(),
    uploadedBy: req.user?.name || "Sales Executive",
    createdAt: new Date().toISOString()
  };

  db.storePhotos.push(photo);
  res.status(201).json({ success: true, data: photo, message: "Photo checklist image uploaded successfully" });
});

// GET /api/photos/:applicationId
router.get("/photos/:applicationId", authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const list = db.storePhotos.filter((p) => p.applicationId === req.params.applicationId);
  res.json({ success: true, count: list.length, data: list });
});

export default router;
