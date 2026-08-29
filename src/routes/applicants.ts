import { Router, Response } from "express";
import { listRows, insertRow, validationError } from "../lib/query.js";
import { authenticateJWT, AuthenticatedRequest } from "../middleware/auth.js";

const router = Router();

// GET /api/applicants
router.get("/", authenticateJWT, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { search, page, limit } = req.query;

    const result = await listRows("applicants", {
      searchColumns: ["full_name", "mobile", "email", "city"],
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

// POST /api/applicants
router.post("/", authenticateJWT, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const body = req.body ?? {};
    const { fullName, mobile, address, city, state } = body;

    if (!fullName || !mobile || !address || !city || !state) {
      throw validationError("Full name, mobile, address, city and state are required");
    }

    const applicant = await insertRow("applicants", {
      lead_id: body.leadId || null,
      full_name: fullName,
      mobile,
      whatsapp: body.whatsapp || mobile,
      email: body.email || null,
      date_of_birth: body.dateOfBirth || null,
      address,
      city,
      district: body.district || city,
      state,
      pincode: body.pincode || null,
      photo_url: body.photoUrl || null
    });

    res.status(201).json({
      success: true,
      data: applicant,
      message: "Applicant profile created successfully"
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/applicants/business
router.post(
  "/business",
  authenticateJWT,
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const body = req.body ?? {};
      const { applicantId, businessName, businessType } = body;

      if (!applicantId || !businessName || !businessType) {
        throw validationError(
          "Applicant ID, business name and business type are required"
        );
      }

      const business = await insertRow("businesses", {
        applicant_id: applicantId,
        business_name: businessName,
        business_type: businessType,
        years_in_business: body.yearsInBusiness || null,
        annual_turnover_range: body.annualTurnoverRange || null,
        monthly_customer_range: body.monthlyCustomerRange || null,
        solar_experience: body.solarExperience || null,
        employee_count: body.employeeCount || null,
        existing_dealerships: body.existingDealerships || null,
        existing_product_categories: body.existingProductCategories || null,
        gst_available: Boolean(body.gstAvailable),
        gst_number: body.gstNumber || null,
        pan_available: Boolean(body.panAvailable),
        pan_number: body.panNumber || null
      });

      res.status(201).json({
        success: true,
        data: business,
        message: "Business profile created successfully"
      });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
