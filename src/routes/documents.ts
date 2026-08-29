import { Router, Response } from "express";
import { getSupabase, toApiError } from "../lib/supabase.js";
import { camelize } from "../lib/caseMap.js";
import { insertRow, notFound, validationError, pageWindow } from "../lib/query.js";
import { authenticateJWT, requireRoles, AuthenticatedRequest } from "../middleware/auth.js";
import { audit } from "../lib/audit.js";
import { PIPELINE_READ_ROLES } from "../lib/roles.js";
import { missingRequired } from "../lib/requiredDocuments.js";
import { NotificationService } from "../services/notificationService.js";

const router = Router();

const VERIFICATION_STATUSES = ["VERIFIED", "REJECTED", "PENDING"] as const;

// GET /api/documents/chase — must sit above /:applicationId or "chase" is treated as an id.
router.get(
  "/chase",
  authenticateJWT,
  requireRoles(...PIPELINE_READ_ROLES),
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const { page, limit, from } = pageWindow(req.query.page, req.query.limit);
      const { data, error } = await getSupabase().rpc("documents_chase", {
        p_limit: limit,
        p_offset: from
      });

      if (error) throw toApiError(error);

      const payload = (data ?? { total: 0, data: [] }) as {
        total?: number;
        data?: Array<Record<string, unknown> & { documents?: Array<{ type?: string; verificationStatus?: string }> }>;
      };
      const rows = (payload.data ?? []).map((row) => {
        const documents = Array.isArray(row.documents) ? row.documents : [];
        return {
          ...row,
          missing: missingRequired(documents)
        };
      });

      res.json({
        success: true,
        data: rows,
        meta: {
          total: payload.total ?? rows.length,
          page,
          limit,
          pages: Math.max(1, Math.ceil((payload.total ?? rows.length) / limit))
        }
      });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/documents/:applicationId
router.get(
  "/:applicationId",
  authenticateJWT,
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const { data, error } = await getSupabase()
        .from("documents")
        .select("*")
        .eq("application_id", req.params.applicationId)
        .order("created_at", { ascending: true })
        .limit(50);

      if (error) throw toApiError(error);

      const docs = camelize<any[]>(data ?? []);
      res.json({ success: true, count: docs.length, data: docs });
    } catch (err) {
      next(err);
    }
  }
);

// POST /api/documents
router.post("/", authenticateJWT, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const body = req.body ?? {};
    const { applicationId, type, fileUrl } = body;

    if (!applicationId || !type || !fileUrl) {
      throw validationError("Application ID, document type and file URL are required");
    }

    const doc = await insertRow("documents", {
      application_id: applicationId,
      type,
      file_url: fileUrl,
      file_name: body.fileName || `${String(type).toLowerCase()}_doc.pdf`,
      mime_type: body.mimeType || "application/pdf",
      verification_status: "PENDING"
    });

    NotificationService.dispatchHq({
      title: "Document uploaded",
      message: `${req.user!.name} uploaded ${type} for an application.`,
      type: "DOCUMENT_UPDATE",
      referenceId: applicationId
    });

    res.status(201).json({
      success: true,
      data: doc,
      message: "Document uploaded successfully"
    });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/documents/:id/verify
router.patch(
  "/:id/verify",
  authenticateJWT,
  requireRoles("SUPER_ADMIN", "ADMIN", "FRANCHISE_REVIEWER"),
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const { verificationStatus } = req.body ?? {};

      if (!VERIFICATION_STATUSES.includes(verificationStatus)) {
        throw validationError(
          `Verification status must be one of: ${VERIFICATION_STATUSES.join(", ")}`
        );
      }

      const { data, error } = await getSupabase()
        .from("documents")
        .update({
          verification_status: verificationStatus,
          verified_by: req.user!.userId,
          verified_at: new Date().toISOString()
        })
        .eq("id", req.params.id)
        .select()
        .maybeSingle();

      if (error) throw toApiError(error);
      if (!data) throw notFound("Document");

      audit(req, {
        action: "DOCUMENT_VERIFIED",
        entityType: "documents",
        entityId: data.id,
        details: { verificationStatus, applicationId: data.application_id }
      });

      res.json({
        success: true,
        data: camelize(data),
        message: `Document set to ${verificationStatus}`
      });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
