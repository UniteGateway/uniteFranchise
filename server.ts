import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { config } from "./src/config/index.js";
import { errorHandler } from "./src/middleware/errorHandler.js";

// Import API Routers
import authRouter from "./src/routes/auth.js";
import usersRouter from "./src/routes/users.js";
import leadsRouter from "./src/routes/leads.js";
import applicantsRouter from "./src/routes/applicants.js";
import storesRouter from "./src/routes/stores.js";
import documentsRouter from "./src/routes/documents.js";
import applicationsRouter from "./src/routes/applications.js";
import territoriesRouter from "./src/routes/territories.js";
import followupsRouter from "./src/routes/followups.js";
import franchisesRouter from "./src/routes/franchises.js";
import productsRouter from "./src/routes/products.js";
import inventoryRouter from "./src/routes/inventory.js";
import customersRouter from "./src/routes/customers.js";
import servicesRouter from "./src/routes/services.js";
import supportRouter from "./src/routes/support.js";
import trainingRouter from "./src/routes/training.js";
import financingRouter from "./src/routes/financing.js";
import settingsRouter from "./src/routes/settings.js";
import notificationsRouter from "./src/routes/notifications.js";
import auditRouter from "./src/routes/audit.js";
import dashboardRouter from "./src/routes/dashboard.js";
import otpRouter from "./src/routes/otp.js";
import phase4Router from "./src/routes/phase4.js";
import phase5Router from "./src/routes/phase5.js";
import phase6Router from "./src/routes/phase6.js";
import phase7Router from "./src/routes/phase7.js";

import { db } from "./src/services/store.js";

async function startServer() {
  const app = express();
  const PORT = config.port;

  // Body parser middleware
  app.use(express.json({ limit: "25mb" }));
  app.use(express.urlencoded({ extended: true, limit: "25mb" }));

  // CORS headers
  app.use((_req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
    res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, Authorization");
    if (_req.method === "OPTIONS") {
      return res.sendStatus(200);
    }
    next();
  });

  // Health Check
  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      service: "Unite Solar Franchise API Engine",
      timestamp: new Date().toISOString(),
      version: "2026.1.0"
    });
  });

  // Legacy dynamic config endpoints compatibility
  app.get("/api/config", (_req, res) => {
    const settingsObj: Record<string, any> = {};
    db.systemSettings.forEach((s) => {
      const num = Number(s.value);
      settingsObj[s.key] = isNaN(num) ? s.value : num;
    });

    res.json({
      franchiseFee: settingsObj.FRANCHISE_FEE || 500000,
      districtFranchiseFee: settingsObj.DISTRICT_FRANCHISE_FEE || 1000000,
      serviceProfitShare: settingsObj.SERVICE_PROFIT_SHARE || 20,
      districtServiceProfitShare: settingsObj.DISTRICT_SERVICE_PROFIT_SHARE || 25,
      billSavingsProfitShare: settingsObj.BILL_SAVINGS_PROFIT_SHARE || 30,
      districtBillSavingsProfitShare: settingsObj.DISTRICT_BILL_SAVINGS_PROFIT_SHARE || 50,
      productMarginMin: settingsObj.PRODUCT_MARGIN_MIN || 6,
      productMarginMax: settingsObj.PRODUCT_MARGIN_MAX || 10,
      partnerBrands: db.partnerBrands,
      products: db.products,
      updatedAt: new Date().toISOString()
    });
  });

  app.post("/api/config/update", (req, res) => {
    if (req.body.products && Array.isArray(req.body.products)) {
      db.products = req.body.products;
    }
    res.json({ success: true, message: "Config updated" });
  });

  // Mount API Modules
  app.use("/api/auth", authRouter);
  app.use("/api/users", usersRouter);
  app.use("/api/leads", leadsRouter);
  app.use("/api/applicants", applicantsRouter);
  app.use("/api/stores", storesRouter);
  app.use("/api/documents", documentsRouter);
  app.use("/api/applications", applicationsRouter);
  app.use("/api/territories", territoriesRouter);
  app.use("/api/followups", followupsRouter);
  app.use("/api/franchises", franchisesRouter);
  app.use("/api", productsRouter); // handles /api/products, /api/categories, /api/brands
  app.use("/api/inventory", inventoryRouter);
  app.use("/api/customers", customersRouter);
  app.use("/api/services", servicesRouter);
  app.use("/api/support", supportRouter);
  app.use("/api/training", trainingRouter);
  app.use("/api/financing", financingRouter);
  app.use("/api/settings", settingsRouter);
  app.use("/api/notifications", notificationsRouter);
  app.use("/api/audit-logs", auditRouter);
  app.use("/api/dashboard", dashboardRouter);
  app.use("/api/otp", otpRouter);
  app.use("/api/v1", phase4Router);
  app.use("/api/v1", phase5Router);
  app.use("/api/v1", phase6Router);
  app.use("/api/v1", phase7Router);
  app.use("/api", phase7Router);

  // Error Handler
  app.use(errorHandler);

  // Vite development middleware vs Static asset serving
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Unite Solar Franchise Full-Stack Platform listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
