import { Router, Response } from "express";
import { db } from "../services/store.js";
import { authenticateJWT, AuthenticatedRequest } from "../middleware/auth.js";

const router = Router();

// GET /api/applicants
router.get("/", authenticateJWT, (_req: AuthenticatedRequest, res: Response) => {
  res.json({ success: true, count: db.applicants.length, data: db.applicants });
});

// POST /api/applicants
router.post("/", authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const { leadId, fullName, mobile, whatsapp, email, dateOfBirth, address, city, district, state, pincode, photoUrl } = req.body;

  if (!fullName || !mobile || !address || !city || !state) {
    return res.status(400).json({
      success: false,
      error: { code: "VALIDATION_ERROR", message: "Full Name, mobile, address, city and state are required" }
    });
  }

  const applicant = {
    id: `app-user-${Date.now()}`,
    leadId: leadId || null,
    fullName,
    mobile,
    whatsapp: whatsapp || mobile,
    email: email || null,
    dateOfBirth: dateOfBirth || null,
    address,
    city,
    district: district || city,
    state,
    pincode,
    photoUrl: photoUrl || null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  db.applicants.push(applicant);
  res.status(201).json({ success: true, data: applicant, message: "Applicant profile created successfully" });
});

// POST /api/businesses
router.post("/business", authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const { applicantId, businessName, businessType, yearsInBusiness, annualTurnoverRange, gstAvailable, gstNumber, panAvailable, panNumber, employeeCount, monthlyCustomerRange, solarExperience, existingDealerships, existingProductCategories } = req.body;

  if (!applicantId || !businessName || !businessType) {
    return res.status(400).json({
      success: false,
      error: { code: "VALIDATION_ERROR", message: "Applicant ID, business name and business type are required" }
    });
  }

  const business = {
    id: `biz-${Date.now()}`,
    applicantId,
    businessName,
    businessType,
    yearsInBusiness: yearsInBusiness || "3-5 years",
    annualTurnoverRange: annualTurnoverRange || "₹25–50 Lakhs",
    gstAvailable: Boolean(gstAvailable),
    gstNumber: gstNumber || null,
    panAvailable: Boolean(panAvailable),
    panNumber: panNumber || null,
    employeeCount: employeeCount || "3-5 employees",
    monthlyCustomerRange: monthlyCustomerRange || "100-250 customers",
    solarExperience: solarExperience || "None",
    existingDealerships: existingDealerships || null,
    existingProductCategories: existingProductCategories || null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  db.businesses.push(business);
  res.status(201).json({ success: true, data: business, message: "Business profile created successfully" });
});

export default router;
