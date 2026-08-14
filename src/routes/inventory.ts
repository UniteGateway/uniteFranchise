import { Router, Response } from "express";
import { db } from "../services/store.js";
import { authenticateJWT, AuthenticatedRequest } from "../middleware/auth.js";

const router = Router();

// GET /api/inventory
router.get("/", authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const { franchiseId, productId } = req.query;

  let list = [...db.inventory];

  if (franchiseId) {
    list = list.filter((i) => i.franchiseId === franchiseId);
  }

  if (productId) {
    list = list.filter((i) => i.productId === productId);
  }

  res.json({ success: true, count: list.length, data: list });
});

// POST /api/inventory/transactions
router.post("/transactions", authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const { productId, franchiseId, type, quantity, referenceNumber, notes } = req.body;

  if (!productId || !type || !quantity) {
    return res.status(400).json({ success: false, error: { code: "VALIDATION_ERROR", message: "Product ID, type and quantity required" } });
  }

  const qty = parseInt(String(quantity), 10);
  let inv = db.inventory.find((i) => i.productId === productId && i.franchiseId === (franchiseId || null));

  if (!inv) {
    inv = {
      id: `inv-${Date.now()}`,
      productId,
      franchiseId: franchiseId || null,
      warehouseId: "MAIN_WH",
      quantity: 0,
      reservedQuantity: 0,
      availableQuantity: 0,
      reorderLevel: 10,
      updatedAt: new Date().toISOString()
    };
    db.inventory.push(inv);
  }

  if (type === "PURCHASE" || type === "TRANSFER_IN" || type === "RETURN") {
    inv.quantity += qty;
  } else if (type === "SALE" || type === "TRANSFER_OUT") {
    inv.quantity = Math.max(0, inv.quantity - qty);
  } else if (type === "ADJUSTMENT") {
    inv.quantity = qty;
  }

  inv.availableQuantity = Math.max(0, inv.quantity - inv.reservedQuantity);
  inv.updatedAt = new Date().toISOString();

  const transaction = {
    id: `tx-${Date.now()}`,
    inventoryId: inv.id,
    productId,
    type,
    quantity: qty,
    referenceNumber: referenceNumber || null,
    notes: notes || null,
    createdBy: req.user?.name || "Stock Manager",
    createdAt: new Date().toISOString()
  };

  db.stockTransactions.push(transaction);

  res.status(201).json({ success: true, data: { inventory: inv, transaction }, message: `Stock transaction logged: ${type} (${qty})` });
});

export default router;
