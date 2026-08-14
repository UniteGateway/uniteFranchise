import { Router, Response } from "express";
import { db } from "../services/store.js";
import { authenticateJWT, requireRoles, AuthenticatedRequest } from "../middleware/auth.js";

const router = Router();

// GET /api/documents/:applicationId
router.get("/:applicationId", authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const docs = db.documents.filter((d) => d.applicationId === req.params.applicationId);
  res.json({ success: true, count: docs.length, data: docs });
});

// POST /api/documents
router.post("/", authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const { applicationId, type, fileUrl, fileName, mimeType } = req.body;

  if (!applicationId || !type || !fileUrl) {
    return res.status(400).json({
      success: false,
      error: { code: "VALIDATION_ERROR", message: "Application ID, document type and file URL required" }
    });
  }

  const doc = {
    id: `doc-${Date.now()}`,
    applicationId,
    type,
    fileUrl,
    fileName: fileName || `${type.toLowerCase()}_doc.pdf`,
    mimeType: mimeType || "application/pdf",
    verificationStatus: "PENDING",
    verifiedBy: null,
    verifiedAt: null,
    createdAt: new Date().toISOString()
  };

  db.documents.push(doc);
  res.status(201).json({ success: true, data: doc, message: "Document uploaded successfully" });
});

// PATCH /api/documents/:id/verify
router.patch("/:id/verify", authenticateJWT, requireRoles("SUPER_ADMIN", "ADMIN", "FRANCHISE_REVIEWER"), (req: AuthenticatedRequest, res: Response) => {
  const doc = db.documents.find((d) => d.id === req.params.id);
  if (!doc) {
    return res.status(404).json({ success: false, error: { code: "NOT_FOUND", message: "Document not found" } });
  }

  const { verificationStatus } = req.body;
  if (!["VERIFIED", "REJECTED", "PENDING"].includes(verificationStatus)) {
    return res.status(400).json({ success: false, error: { code: "VALIDATION_ERROR", message: "Invalid verification status" } });
  }

  doc.verificationStatus = verificationStatus;
  doc.verifiedBy = req.user?.name || "Admin Reviewer";
  doc.verifiedAt = new Date().toISOString();

  res.json({ success: true, data: doc, message: `Document set to ${verificationStatus}` });
});

export default router;
