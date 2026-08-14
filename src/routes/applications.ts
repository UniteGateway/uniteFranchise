import { Router, Response } from "express";
import { db } from "../services/store.js";
import { generateApplicationNumber } from "../utils/idGenerator.js";
import { calculateFranchisePotentialScore } from "../utils/scoring.js";
import { authenticateJWT, AuthenticatedRequest } from "../middleware/auth.js";

const router = Router();

// GET /api/applications
router.get("/", authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const { status, salespersonId, search, page = "1", limit = "20" } = req.query;

  let list = [...db.applications];

  if (status) {
    list = list.filter((a) => a.status === status);
  }

  if (salespersonId) {
    list = list.filter((a) => a.salespersonId === salespersonId);
  }

  if (search) {
    const q = String(search).toLowerCase();
    list = list.filter(
      (a) =>
        a.applicationNumber.toLowerCase().includes(q) ||
        a.applicant?.fullName?.toLowerCase().includes(q) ||
        a.business?.businessName?.toLowerCase().includes(q) ||
        a.applicant?.city?.toLowerCase().includes(q)
    );
  }

  const pageNum = parseInt(String(page), 10);
  const limitNum = parseInt(String(limit), 10);
  const total = list.length;
  const paginated = list.slice((pageNum - 1) * limitNum, pageNum * limitNum);

  res.json({
    success: true,
    data: paginated,
    meta: {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum)
    }
  });
});

// GET /api/applications/:id
router.get("/:id", authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const app = db.applications.find((a) => a.id === req.params.id || a.applicationNumber === req.params.id);
  if (!app) {
    return res.status(404).json({ success: false, error: { code: "NOT_FOUND", message: "Application not found" } });
  }

  const photos = db.storePhotos.filter((p) => p.applicationId === app.id);
  const documents = db.documents.filter((d) => d.applicationId === app.id);

  res.json({ success: true, data: { ...app, photos, documents } });
});

// POST /api/applications
router.post("/", authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const {
    leadId,
    applicant,
    business,
    store,
    investmentCapacity,
    financingRequired,
    loanAssistanceRequired,
    territoryId,
    scoringCriteria
  } = req.body;

  if (!applicant || !applicant.fullName || !applicant.mobile) {
    return res.status(400).json({
      success: false,
      error: { code: "VALIDATION_ERROR", message: "Applicant profile with fullName and mobile is required" }
    });
  }

  // Create or link applicant record
  const applicantRecord = {
    id: `app-${Date.now()}`,
    leadId: leadId || null,
    fullName: applicant.fullName,
    mobile: applicant.mobile,
    whatsapp: applicant.whatsapp || applicant.mobile,
    email: applicant.email || null,
    address: applicant.address || "Main Street",
    city: applicant.city || "Jaipur",
    district: applicant.district || applicant.city || "Jaipur",
    state: applicant.state || "Rajasthan",
    pincode: applicant.pincode || "302001",
    photoUrl: applicant.photoUrl || null,
    createdAt: new Date().toISOString()
  };
  db.applicants.push(applicantRecord);

  // Create business record if provided
  let businessRecord = null;
  if (business) {
    businessRecord = {
      id: `biz-${Date.now()}`,
      applicantId: applicantRecord.id,
      businessName: business.businessName || `${applicant.fullName} Electricals`,
      businessType: business.businessType || "ELECTRICAL_STORE",
      yearsInBusiness: business.yearsInBusiness || "5 years",
      annualTurnoverRange: business.annualTurnoverRange || "₹25–50 Lakhs",
      gstAvailable: Boolean(business.gstAvailable),
      gstNumber: business.gstNumber || null,
      panAvailable: Boolean(business.panAvailable),
      panNumber: business.panNumber || null,
      createdAt: new Date().toISOString()
    };
    db.businesses.push(businessRecord);
  }

  // Create store record if provided
  let storeRecord = null;
  if (store) {
    storeRecord = {
      id: `str-${Date.now()}`,
      applicantId: applicantRecord.id,
      businessId: businessRecord?.id || null,
      address: store.address || applicantRecord.address,
      city: store.city || applicantRecord.city,
      district: store.district || applicantRecord.district,
      state: store.state || applicantRecord.state,
      pincode: store.pincode || applicantRecord.pincode,
      latitude: store.latitude ? parseFloat(store.latitude) : null,
      longitude: store.longitude ? parseFloat(store.longitude) : null,
      areaSqFt: parseInt(store.areaSqFt || "300", 10),
      frontage: store.frontage || "15 ft",
      storageArea: store.storageArea || "100 sq ft",
      ownershipType: store.ownershipType || "OWNED",
      createdAt: new Date().toISOString()
    };
    db.stores.push(storeRecord);
  }

  // Calculate potential score
  const scoreResult = calculateFranchisePotentialScore({
    yearsInBusiness: business?.yearsInBusiness,
    investmentCapacity: investmentCapacity || "₹10–25 Lakhs",
    readyForFranchiseFee: true,
    monthlyCustomerCount: business?.monthlyCustomerRange,
    storeAreaSqFt: storeRecord?.areaSqFt,
    ownershipType: storeRecord?.ownershipType,
    solarExperience: business?.solarExperience,
    ...scoringCriteria
  });

  const appNumber = generateApplicationNumber();

  const application = {
    id: `app-record-${Date.now()}`,
    applicationNumber: appNumber,
    leadId: leadId || null,
    applicantId: applicantRecord.id,
    businessId: businessRecord?.id || null,
    storeId: storeRecord?.id || null,
    territoryId: territoryId || null,
    salespersonId: req.user?.userId || "usr-salesexec",
    franchiseFee: 500000,
    investmentCapacity: investmentCapacity || "₹10–25 Lakhs",
    financingRequired: Boolean(financingRequired),
    loanAssistanceRequired: Boolean(loanAssistanceRequired),
    serviceProfitShare: 20,
    productMarginMin: 6,
    productMarginMax: 10,
    status: "SUBMITTED",
    potentialScore: scoreResult.totalScore,
    scoreBreakdown: scoreResult.breakdown,
    scoreCategory: scoreResult.category,
    submittedAt: new Date().toISOString(),
    applicant: applicantRecord,
    business: businessRecord,
    store: storeRecord,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  db.applications.unshift(application);

  // If created from a lead, update lead status
  if (leadId) {
    const lead = db.leads.find((l) => l.id === leadId);
    if (lead) {
      lead.status = "APPLICATION_SUBMITTED";
      lead.potentialScore = scoreResult.totalScore;
      lead.updatedAt = new Date().toISOString();
    }
  }

  res.status(201).json({
    success: true,
    data: application,
    message: `Application ${appNumber} submitted successfully!`
  });
});

// POST /api/applications/:id/score (Calculate / update potential score)
router.post("/:id/score", authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const app = db.applications.find((a) => a.id === req.params.id);
  if (!app) {
    return res.status(404).json({ success: false, error: { code: "NOT_FOUND", message: "Application not found" } });
  }

  const result = calculateFranchisePotentialScore(req.body);
  app.potentialScore = result.totalScore;
  app.scoreBreakdown = result.breakdown;
  app.scoreCategory = result.category;
  app.updatedAt = new Date().toISOString();

  res.json({
    success: true,
    data: {
      score: result.totalScore,
      category: result.category,
      breakdown: result.breakdown
    },
    message: `Potential score calculated: ${result.totalScore}/100 (${result.category})`
  });
});

// PATCH /api/applications/:id/status
router.patch("/:id/status", authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const app = db.applications.find((a) => a.id === req.params.id);
  if (!app) {
    return res.status(404).json({ success: false, error: { code: "NOT_FOUND", message: "Application not found" } });
  }

  const { status, notes } = req.body;
  if (!status) {
    return res.status(400).json({ success: false, error: { code: "VALIDATION_ERROR", message: "Status required" } });
  }

  app.status = status;
  if (notes) app.reviewNotes = notes;
  app.updatedAt = new Date().toISOString();

  if (status === "APPROVED") {
    app.approvedAt = new Date().toISOString();
  } else if (status === "UNDER_REVIEW") {
    app.reviewedAt = new Date().toISOString();
  }

  res.json({ success: true, data: app, message: `Application status changed to ${status}` });
});

export default router;
