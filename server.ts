import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { config } from "./src/config/index.js";
import { verifyConfigOrExit } from "./src/config/verify.js";
import { errorHandler, apiNotFound } from "./src/middleware/errorHandler.js";
import {
  cors,
  securityHeaders,
  hideFingerprint,
} from "./src/middleware/security.js";
import { requestContext } from "./src/middleware/requestContext.js";
import { requestTimeout } from "./src/middleware/requestTimeout.js";
import { apiLimiter } from "./src/middleware/rateLimit.js";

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
import trainingRouter from "./src/routes/training.js";
import financingRouter from "./src/routes/financing.js";
import settingsRouter from "./src/routes/settings.js";
import notificationsRouter from "./src/routes/notifications.js";
import auditRouter from "./src/routes/audit.js";
import dashboardRouter from "./src/routes/dashboard.js";
import otpRouter from "./src/routes/otp.js";
import paymentsRouter from "./src/routes/payments.js";
import solarRouter from "./src/routes/solar.js";
import partnerRouter from "./src/routes/partner.js";
import customerPortalRouter from "./src/routes/customerPortal.js";
import networkRouter from "./src/routes/network.js";
import energyRouter from "./src/routes/energy.js";
import marketplaceRouter from "./src/routes/marketplace.js";
import aiRouter from "./src/routes/ai.js";

import { loadCommercialSettings } from "./src/routes/settings.js";
import { listAll } from "./src/lib/query.js";
import { getSupabase } from "./src/lib/supabase.js";

export async function createApp() {
  const app = express();

  // Must be set before any middleware reads req.ip. See config.trustProxyHops for why
  // this is a count rather than `true`.
  app.set("trust proxy", config.trustProxyHops);
  app.disable("x-powered-by");

  app.use(hideFingerprint);
  app.use(requestContext);
  app.use(requestTimeout());
  app.use(securityHeaders);
  app.use(cors);

  // 1 MB is ample for JSON. The photo checklist posts base64 images, so those two routes
  // get their own larger ceiling below rather than raising the limit for every endpoint —
  // a 25 MB body limit on /auth/login is free denial-of-service capacity.
  app.use("/api/stores/photos", express.json({ limit: "12mb" }));
  app.use("/api/documents", express.json({ limit: "12mb" }));
  app.use("/api/applications", express.json({ limit: "12mb" }));
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true, limit: "1mb" }));

  // Liveness: is the process up. Deliberately does not touch the database, so a database
  // blip cannot make an orchestrator kill healthy app containers.
  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      service: "Unite Solar Franchise API Engine",
      timestamp: new Date().toISOString(),
      version: "2026.1.0",
    });
  });

  // Readiness: can this instance actually serve traffic. Checked by load balancers before
  // routing to a new deployment.
  app.get("/api/ready", async (_req, res) => {
    try {
      const { error } = await getSupabase()
        .from("system_settings")
        .select("key", { count: "exact", head: true })
        .limit(1);

      if (error) throw error;

      res.json({ status: "ready", database: "ok" });
    } catch (err) {
      res.status(503).json({
        status: "not_ready",
        database: "unreachable",
        message: err instanceof Error ? err.message : String(err),
      });
    }
  });

  // Blanket ceiling. Route-specific limiters (login, OTP, application submission) are
  // stricter and are applied inside their routers.
  app.use("/api", apiLimiter);

  // Legacy dynamic config endpoint, kept for older clients. /api/settings is the
  // current equivalent and returns the same commercial figures in an envelope.
  app.get("/api/config", async (_req, res, next) => {
    try {
      const [{ resolved }, partnerBrands, products, productCategories] =
        await Promise.all([
          loadCommercialSettings(),
          listAll("partner_brands", "display_order"),
          listAll("products", "name"),
          listAll("product_categories", "display_order"),
        ]);

      res.json({
        ...resolved,
        partnerBrands,
        products,
        productCategories,
        updatedAt: new Date().toISOString(),
      });
    } catch (err) {
      next(err);
    }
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
  app.use("/api/training", trainingRouter);
  app.use("/api/financing", financingRouter);
  app.use("/api/settings", settingsRouter);
  app.use("/api/notifications", notificationsRouter);
  app.use("/api/audit-logs", auditRouter);
  app.use("/api/dashboard", dashboardRouter);
  app.use("/api/otp", otpRouter);
  app.use("/api/payments", paymentsRouter);
  app.use("/api/solar", solarRouter);
  app.use("/api/partner", partnerRouter);
  app.use("/api/customer-portal", customerPortalRouter);
  app.use("/api/network", networkRouter);
  app.use("/api/energy", energyRouter);
  app.use("/api/marketplace", marketplaceRouter);
  app.use("/api/ai", aiRouter);

  // An unmatched /api path must not fall through to the SPA fallback below, or a typo'd
  // endpoint returns index.html with a 200 and the client fails while parsing HTML as JSON.
  app.use("/api", apiNotFound);

  // Scoped to /api so it lives inside createApp: an API error must produce the JSON error
  // envelope even when the app is constructed without the static/SPA layers around it.
  // Without this, a thrown route error escaped to Express's default handler and came back
  // as an HTML error page that the frontend could not parse.
  app.use("/api", errorHandler);

  return app;
}

async function startServer() {
  verifyConfigOrExit();

  const app = await createApp();
  const PORT = config.port;

  // Vite development middleware vs Static asset serving
  if (config.nodeEnv !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");

    app.use(
      express.static(distPath, {
        // Vite fingerprints asset filenames, so they can be cached indefinitely.
        setHeaders: (res, filePath) => {
          if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader(
              "Cache-Control",
              "public, max-age=31536000, immutable",
            );
          } else {
            res.setHeader("Cache-Control", "no-cache");
          }
        },
      }),
    );

    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // Catch-all for errors raised outside /api — the static handler and the SPA fallback.
  // API errors were already handled inside createApp.
  app.use(errorHandler);

  const server = app.listen(PORT, "0.0.0.0", () => {
    console.log(
      JSON.stringify({
        level: "info",
        message: "Unite Solar Franchise Platform listening",
        url: `http://0.0.0.0:${PORT}`,
        env: config.nodeEnv,
      }),
    );
  });

  // Graceful shutdown: stop accepting connections, let in-flight requests finish, then
  // exit. Without this, a deploy or scale-down kills requests mid-write.
  let shuttingDown = false;

  const shutdown = (signal: string) => {
    if (shuttingDown) return;
    shuttingDown = true;

    console.log(
      JSON.stringify({
        level: "info",
        message: `${signal} received, draining`,
      }),
    );

    server.close((err) => {
      if (err) {
        console.error("[shutdown] error while closing server:", err);
        process.exit(1);
      }
      console.log(
        JSON.stringify({ level: "info", message: "drained, exiting" }),
      );
      process.exit(0);
    });

    // Don't hang forever on a stuck connection.
    setTimeout(() => {
      console.error("[shutdown] timed out after 15s, forcing exit");
      process.exit(1);
    }, 15_000).unref();
  };

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));

  // A rejection nobody handled means state is unknown; log loudly rather than continuing
  // in a state we cannot reason about.
  process.on("unhandledRejection", (reason) => {
    console.error("[fatal] unhandled promise rejection:", reason);
  });

  process.on("uncaughtException", (err) => {
    console.error("[fatal] uncaught exception:", err);
    shutdown("uncaughtException");
  });

  return server;
}

// Only auto-start when run directly, so tests can import createApp without binding a port.
if (process.env.NODE_ENV !== "test") {
  startServer();
}
