import { Router, Response } from "express";
import { db } from "../services/store.js";
import { generateFranchiseNumber } from "../utils/idGenerator.js";
import { authenticateJWT, requireRoles, AuthenticatedRequest } from "../middleware/auth.js";

const router = Router();

// GET /api/franchises
router.get("/", authenticateJWT, (_req: AuthenticatedRequest, res: Response) => {
  res.json({ success: true, count: db.franchises.length, data: db.franchises });
});

// GET /api/franchises/:id
router.get("/:id", authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const franchise = db.franchises.find((f) => f.id === req.params.id || f.franchiseNumber === req.params.id);
  if (!franchise) {
    return res.status(404).json({ success: false, error: { code: "NOT_FOUND", message: "Franchise not found" } });
  }

  const onboarding = db.onboardingTasks.filter((t) => t.franchiseId === franchise.id);
  res.json({ success: true, data: { ...franchise, onboarding } });
});

// POST /api/franchises/activate
router.post("/activate", authenticateJWT, requireRoles("SUPER_ADMIN", "ADMIN"), (req: AuthenticatedRequest, res: Response) => {
  const { applicationId, partnerUserId, territoryId, franchiseFee } = req.body;

  if (!applicationId) {
    return res.status(400).json({ success: false, error: { code: "VALIDATION_ERROR", message: "Application ID required" } });
  }

  const app = db.applications.find((a) => a.id === applicationId);
  if (!app) {
    return res.status(404).json({ success: false, error: { code: "NOT_FOUND", message: "Application not found" } });
  }

  const franchiseNumber = generateFranchiseNumber();
  const franchise = {
    id: `fnc-${Date.now()}`,
    franchiseNumber,
    applicationId,
    partnerUserId: partnerUserId || `partner-${Date.now()}`,
    territoryId: territoryId || app.territoryId || null,
    activationDate: new Date().toISOString(),
    status: "ACTIVE",
    franchiseFee: franchiseFee || 500000,
    storeLaunchDate: new Date(Date.now() + 14 * 86400000).toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  db.franchises.push(franchise);

  // Update application status
  app.status = "ACTIVATED";
  app.updatedAt = new Date().toISOString();

  // Create standard 12-task onboarding checklist
  const taskTypes = [
    "KYC Verification",
    "Franchise Agreement Signing",
    "Franchise Fee Realization",
    "Store Physical Survey & Verification",
    "Unite Solar Board & Shop Branding",
    "Sales & Stock CRM Account Activation",
    "Product Catalogue & Price List Handover",
    "Technical Rooftop Sizing & SLD Training",
    "MSME Business Operations Training",
    "Bank Loan & Subsidy Desk Setup",
    "Marketing Collateral & Launch Kit",
    "Official Store Grand Launch"
  ];

  taskTypes.forEach((t, idx) => {
    db.onboardingTasks.push({
      id: `task-${Date.now()}-${idx}`,
      franchiseId: franchise.id,
      taskType: t,
      status: idx < 3 ? "COMPLETED" : "PENDING",
      assignedTo: "Operations Manager",
      notes: idx < 3 ? "Automated verification complete" : "Pending scheduled execution",
      createdAt: new Date().toISOString()
    });
  });

  res.status(201).json({
    success: true,
    data: franchise,
    message: `Franchise ${franchiseNumber} activated successfully!`
  });
});

// PATCH /api/franchises/:id/onboarding/:taskId
router.patch("/:id/onboarding/:taskId", authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const task = db.onboardingTasks.find((t) => t.id === req.params.taskId && t.franchiseId === req.params.id);
  if (!task) {
    return res.status(404).json({ success: false, error: { code: "NOT_FOUND", message: "Onboarding task not found" } });
  }

  const { status, notes } = req.body;
  if (status) task.status = status;
  if (notes) task.notes = notes;
  if (status === "COMPLETED") task.completedAt = new Date().toISOString();

  res.json({ success: true, data: task, message: "Onboarding task status updated" });
});

export default router;
