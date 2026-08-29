import { Router, Response } from "express";
import {
  generateQuotationNumber,
  generateOrderNumber
} from "../utils/idGenerator.js";
import { listRows, insertRow, insertRowWithUniqueRetry, validationError } from "../lib/query.js";
import { authenticateJWT, requireRoles, AuthenticatedRequest } from "../middleware/auth.js";
import { STAFF_ROLES } from "../lib/roles.js";

const router = Router();

function parseAmount(value: unknown, label: string): number {
  const amount = Number.parseFloat(String(value));
  if (!Number.isFinite(amount) || amount < 0) {
    throw validationError(`${label} must be a positive number`);
  }
  return amount;
}

// GET /api/customers — HQ CRM. Partners use /api/partner/customers.
router.get("/", authenticateJWT, requireRoles(...STAFF_ROLES), async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { franchiseId, customerType, search, page, limit } = req.query;

    const result = await listRows("customers", {
      filters: { franchise_id: franchiseId, customer_type: customerType },
      searchColumns: ["name", "phone", "city"],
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

// POST /api/customers
router.post("/", authenticateJWT, requireRoles(...STAFF_ROLES), async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const body = req.body ?? {};
    const { name, phone, address, city } = body;

    if (!name || !phone || !address || !city) {
      throw validationError("Name, phone, address and city are required");
    }

    const customer = await insertRow("customers", {
      franchise_id: body.franchiseId || null,
      name,
      phone,
      email: body.email || null,
      address,
      city,
      state: body.state || null,
      customer_type: body.customerType || "RESIDENTIAL"
    });

    res.status(201).json({
      success: true,
      data: customer,
      message: "Customer created in CRM"
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/customers/quotations
router.post(
  "/quotations",
  authenticateJWT,
  requireRoles(...STAFF_ROLES),
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const { customerId, franchiseId, totalAmount, items } = req.body ?? {};
      if (!customerId || totalAmount === undefined) {
        throw validationError("Customer ID and total amount are required");
      }

      const quotation = await insertRowWithUniqueRetry("quotations", () => ({
        quotation_number: generateQuotationNumber(),
        customer_id: customerId,
        franchise_id: franchiseId || null,
        total_amount: parseAmount(totalAmount, "Total amount"),
        items: Array.isArray(items) ? items : [],
        status: "GENERATED"
      }));

      res.status(201).json({
        success: true,
        data: quotation,
        message: `Quotation ${(quotation as any).quotationNumber} generated`
      });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/customers/quotations
router.get(
  "/quotations",
  authenticateJWT,
  requireRoles(...STAFF_ROLES),
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const { franchiseId, customerId, status, page, limit } = req.query;

      const result = await listRows("quotations", {
        filters: {
          franchise_id: franchiseId,
          customer_id: customerId,
          status
        },
        orderBy: "created_at",
        page,
        limit,
        select: "*, customer:customers(id, name, phone, city)"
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
  }
);

// POST /api/customers/orders
router.post(
  "/orders",
  authenticateJWT,
  requireRoles(...STAFF_ROLES),
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const { customerId, franchiseId, totalAmount, items } = req.body ?? {};
      if (!customerId || totalAmount === undefined) {
        throw validationError("Customer ID and total amount are required");
      }

      const order = await insertRowWithUniqueRetry("sales_orders", () => ({
        order_number: generateOrderNumber(),
        customer_id: customerId,
        franchise_id: franchiseId || null,
        total_amount: parseAmount(totalAmount, "Total amount"),
        items: Array.isArray(items) ? items : [],
        status: "CONFIRMED"
      }));

      res.status(201).json({
        success: true,
        data: order,
        message: `Sales Order ${(order as any).orderNumber} created`
      });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/customers/orders
router.get(
  "/orders",
  authenticateJWT,
  requireRoles(...STAFF_ROLES),
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const { franchiseId, customerId, status, page, limit } = req.query;

      const result = await listRows("sales_orders", {
        filters: {
          franchise_id: franchiseId,
          customer_id: customerId,
          status
        },
        orderBy: "created_at",
        page,
        limit,
        select: "*, customer:customers(id, name, phone, city)"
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
  }
);

export default router;
