import { Router, Response } from "express";
import { db } from "../services/store.js";
import { authenticateJWT, requireRoles, AuthenticatedRequest } from "../middleware/auth.js";

const router = Router();

// GET /api/categories
router.get("/categories", (_req, res) => {
  res.json({ success: true, count: db.productCategories.length, data: db.productCategories });
});

// GET /api/brands
router.get("/brands", (_req, res) => {
  res.json({ success: true, count: db.partnerBrands.length, data: db.partnerBrands });
});

// POST /api/brands
router.post("/brands", authenticateJWT, requireRoles("SUPER_ADMIN", "ADMIN"), (req: AuthenticatedRequest, res: Response) => {
  const { name, logo, category, description, territories, commercialTerms } = req.body;
  if (!name || !logo) {
    return res.status(400).json({ success: false, error: { code: "VALIDATION_ERROR", message: "Brand name and logo URL required" } });
  }

  const brand = {
    id: `brd-${Date.now()}`,
    name,
    logo,
    category: category || "Solar Solutions",
    description: description || null,
    active: true,
    territories: territories || "Pan-India",
    commercialTerms: commercialTerms || "6–10% margin",
    displayOrder: db.partnerBrands.length + 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  db.partnerBrands.push(brand);
  res.status(201).json({ success: true, data: brand, message: "Partner brand added" });
});

// GET /api/products
router.get("/products", (req, res) => {
  const { categoryId, brandId, search, activeOnly } = req.query;

  let list = [...db.products];

  if (activeOnly === "true") {
    list = list.filter((p) => p.active);
  }

  if (categoryId) {
    list = list.filter((p) => p.categoryId === categoryId);
  }

  if (brandId) {
    list = list.filter((p) => p.brandId === brandId);
  }

  if (search) {
    const q = String(search).toLowerCase();
    list = list.filter((p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.specifications?.toLowerCase().includes(q));
  }

  res.json({ success: true, count: list.length, products: list, data: list });
});

// POST /api/products
router.post("/products", authenticateJWT, requireRoles("SUPER_ADMIN", "ADMIN", "STOCK_MANAGER"), (req: AuthenticatedRequest, res: Response) => {
  const { sku, name, categoryId, brandId, mrp, sellingPrice, purchasePrice, marginMin, marginMax, specifications, warrantyYears, imageUrl, featured } = req.body;

  if (!sku || !name || !mrp || !sellingPrice) {
    return res.status(400).json({ success: false, error: { code: "VALIDATION_ERROR", message: "SKU, name, MRP and dealer selling price required" } });
  }

  const newProduct = {
    id: `prod-${Date.now()}`,
    sku,
    name,
    categoryId: categoryId || "cat-1",
    brandId: brandId || null,
    mrp: parseFloat(mrp),
    sellingPrice: parseFloat(sellingPrice),
    purchasePrice: purchasePrice ? parseFloat(purchasePrice) : parseFloat(sellingPrice) * 0.9,
    marginMin: marginMin ? parseFloat(marginMin) : 6,
    marginMax: marginMax ? parseFloat(marginMax) : 10,
    active: true,
    specifications: specifications || "",
    warrantyYears: warrantyYears ? parseInt(String(warrantyYears), 10) : 5,
    imageUrl: imageUrl || "https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=500&auto=format&fit=crop&q=80",
    inStock: true,
    featured: Boolean(featured),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  db.products.unshift(newProduct);
  res.status(201).json({ success: true, product: newProduct, data: newProduct, message: "Product added to catalogue" });
});

// PUT /api/products/:id
router.put("/products/:id", authenticateJWT, requireRoles("SUPER_ADMIN", "ADMIN", "STOCK_MANAGER"), (req: AuthenticatedRequest, res: Response) => {
  const index = db.products.findIndex((p) => p.id === req.params.id || p.sku === req.params.id);
  if (index === -1) {
    return res.status(404).json({ success: false, error: { code: "NOT_FOUND", message: "Product not found" } });
  }

  db.products[index] = { ...db.products[index], ...req.body, updatedAt: new Date().toISOString() };
  res.json({ success: true, product: db.products[index], data: db.products[index], message: "Product updated" });
});

// DELETE /api/products/:id
router.delete("/products/:id", authenticateJWT, requireRoles("SUPER_ADMIN", "ADMIN"), (req: AuthenticatedRequest, res: Response) => {
  db.products = db.products.filter((p) => p.id !== req.params.id && p.sku !== req.params.id);
  res.json({ success: true, message: "Product deleted" });
});

export default router;
