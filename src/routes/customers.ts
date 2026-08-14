import { Router, Response } from "express";
import { db } from "../services/store.js";
import { generateQuotationNumber, generateOrderNumber } from "../utils/idGenerator.js";
import { authenticateJWT, AuthenticatedRequest } from "../middleware/auth.js";

const router = Router();

// GET /api/customers
router.get("/", authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const { franchiseId, customerType, search } = req.query;

  let list = [...db.customers];

  if (franchiseId) {
    list = list.filter((c) => c.franchiseId === franchiseId);
  }

  if (customerType) {
    list = list.filter((c) => c.customerType === customerType);
  }

  if (search) {
    const q = String(search).toLowerCase();
    list = list.filter((c) => c.name.toLowerCase().includes(q) || c.phone.includes(q) || c.city.toLowerCase().includes(q));
  }

  res.json({ success: true, count: list.length, data: list });
});

// POST /api/customers
router.post("/", authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const { franchiseId, name, phone, email, address, city, state, customerType } = req.body;

  if (!name || !phone || !address || !city) {
    return res.status(400).json({ success: false, error: { code: "VALIDATION_ERROR", message: "Name, phone, address and city required" } });
  }

  const customer = {
    id: `cust-${Date.now()}`,
    franchiseId: franchiseId || null,
    name,
    phone,
    email: email || null,
    address,
    city,
    state: state || "Rajasthan",
    customerType: customerType || "RESIDENTIAL",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  db.customers.push(customer);
  res.status(201).json({ success: true, data: customer, message: "Customer created in CRM" });
});

// POST /api/quotations
router.post("/quotations", authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const { customerId, franchiseId, totalAmount, items } = req.body;

  if (!customerId || !totalAmount) {
    return res.status(400).json({ success: false, error: { code: "VALIDATION_ERROR", message: "Customer ID and total amount required" } });
  }

  const quoteNumber = generateQuotationNumber();
  const quotation = {
    id: `qt-${Date.now()}`,
    quotationNumber: quoteNumber,
    customerId,
    franchiseId: franchiseId || null,
    totalAmount: parseFloat(totalAmount),
    items: items || [],
    status: "GENERATED",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  db.quotations.push(quotation);
  res.status(201).json({ success: true, data: quotation, message: `Quotation ${quoteNumber} generated` });
});

// POST /api/orders
router.post("/orders", authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const { customerId, franchiseId, totalAmount, items } = req.body;

  if (!customerId || !totalAmount) {
    return res.status(400).json({ success: false, error: { code: "VALIDATION_ERROR", message: "Customer ID and total amount required" } });
  }

  const orderNumber = generateOrderNumber();
  const order = {
    id: `ord-${Date.now()}`,
    orderNumber,
    customerId,
    franchiseId: franchiseId || null,
    totalAmount: parseFloat(totalAmount),
    items: items || [],
    status: "CONFIRMED",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  db.salesOrders.push(order);
  res.status(201).json({ success: true, data: order, message: `Sales Order ${orderNumber} created` });
});

export default router;
