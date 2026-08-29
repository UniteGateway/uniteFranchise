import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import express from "express";
import request from "supertest";
import { rateLimit, resetRateLimits } from "../src/middleware/rateLimit.js";
import { cors, securityHeaders } from "../src/middleware/security.js";
import { errorHandler, apiNotFound } from "../src/middleware/errorHandler.js";
import { requestContext } from "../src/middleware/requestContext.js";
import { validateBody, loginSchema } from "../src/middleware/validate.js";
import { config } from "../src/config/index.js";

beforeEach(() => resetRateLimits());

describe("rateLimit", () => {
  it("permits up to the limit then returns 429 with Retry-After", async () => {
    const app = express();
    app.use(rateLimit({ name: "t1", windowMs: 60_000, max: 3 }));
    app.get("/", (_req, res) => res.json({ ok: true }));

    for (let i = 0; i < 3; i++) {
      await request(app).get("/").expect(200);
    }

    const blocked = await request(app).get("/").expect(429);
    expect(blocked.body.error.code).toBe("RATE_LIMITED");
    expect(blocked.headers["retry-after"]).toBeDefined();
  });

  it("reports remaining budget in RateLimit-Remaining", async () => {
    const app = express();
    app.use(rateLimit({ name: "t2", windowMs: 60_000, max: 5 }));
    app.get("/", (_req, res) => res.json({ ok: true }));

    const first = await request(app).get("/");
    expect(first.headers["ratelimit-remaining"]).toBe("4");
    const second = await request(app).get("/");
    expect(second.headers["ratelimit-remaining"]).toBe("3");
  });

  it("with countFailuresOnly, successes are never charged", async () => {
    // This is what stops a busy legitimate user being locked out of sign-in.
    const app = express();
    app.use(rateLimit({ name: "t3", windowMs: 60_000, max: 2, countFailuresOnly: true }));
    app.get("/", (_req, res) => res.json({ ok: true }));

    for (let i = 0; i < 10; i++) {
      await request(app).get("/").expect(200);
    }
  });

  it("with countFailuresOnly, failures are charged and eventually block", async () => {
    const app = express();
    app.use(rateLimit({ name: "t4", windowMs: 60_000, max: 2, countFailuresOnly: true }));
    app.get("/", (_req, res) => res.status(401).json({ nope: true }));

    await request(app).get("/").expect(401);
    await request(app).get("/").expect(401);
    await request(app).get("/").expect(429);
  });

  it("starts a fresh budget once the window elapses", async () => {
    vi.useFakeTimers();
    try {
      const app = express();
      app.use(rateLimit({ name: "t5", windowMs: 1_000, max: 1 }));
      app.get("/", (_req, res) => res.json({ ok: true }));

      await request(app).get("/").expect(200);
      await request(app).get("/").expect(429);

      vi.advanceTimersByTime(1_100);

      await request(app).get("/").expect(200);
    } finally {
      vi.useRealTimers();
    }
  });

  it("keys signed-in callers by token so a shared office IP is not one bucket", async () => {
    const app = express();
    app.use(rateLimit({ name: "tok", windowMs: 60_000, max: 1 }));
    app.get("/", (_req, res) => res.json({ ok: true }));

    await request(app).get("/").set("Authorization", "Bearer user-one-token-aaaa").expect(200);
    await request(app).get("/").set("Authorization", "Bearer user-two-token-bbbb").expect(200);
    await request(app).get("/").set("Authorization", "Bearer user-one-token-aaaa").expect(429);
  });

  it("keeps separate budgets per limiter name", async () => {
    const app = express();
    app.get("/a", rateLimit({ name: "n1", windowMs: 60_000, max: 1 }), (_r, res) =>
      res.json({ ok: true })
    );
    app.get("/b", rateLimit({ name: "n2", windowMs: 60_000, max: 1 }), (_r, res) =>
      res.json({ ok: true })
    );

    await request(app).get("/a").expect(200);
    await request(app).get("/a").expect(429);
    // A different limiter must be unaffected.
    await request(app).get("/b").expect(200);
  });
});

describe("cors", () => {
  const app = express();
  app.use(cors);
  app.get("/", (_req, res) => res.json({ ok: true }));

  it("echoes an allowlisted origin", async () => {
    const res = await request(app).get("/").set("Origin", config.frontendUrl).expect(200);
    expect(res.headers["access-control-allow-origin"]).toBe(config.frontendUrl);
    expect(res.headers["vary"]).toContain("Origin");
  });

  it("sends no allow-origin for an unknown origin", async () => {
    // Absence of the header is what makes the browser block the response.
    const res = await request(app).get("/").set("Origin", "https://evil.example").expect(200);
    expect(res.headers["access-control-allow-origin"]).toBeUndefined();
  });

  it("never answers with a wildcard", async () => {
    const res = await request(app).get("/").set("Origin", config.frontendUrl);
    expect(res.headers["access-control-allow-origin"]).not.toBe("*");
  });

  it("tolerates a trailing slash on the origin", async () => {
    const res = await request(app).get("/").set("Origin", `${config.frontendUrl}/`);
    expect(res.headers["access-control-allow-origin"]).toBe(`${config.frontendUrl}/`);
  });

  it("short-circuits preflight with 204", async () => {
    await request(app).options("/").set("Origin", config.frontendUrl).expect(204);
  });
});

describe("securityHeaders", () => {
  const app = express();
  app.use(securityHeaders);
  app.get("/api/thing", (_req, res) => res.json({ ok: true }));
  app.get("/page", (_req, res) => res.send("hi"));

  it("sets the framing, sniffing and referrer protections", async () => {
    const res = await request(app).get("/page").expect(200);
    expect(res.headers["x-frame-options"]).toBe("DENY");
    expect(res.headers["x-content-type-options"]).toBe("nosniff");
    expect(res.headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  });

  it("forbids framing and object embedding in the CSP", async () => {
    const res = await request(app).get("/page");
    const csp = res.headers["content-security-policy"];
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("default-src 'self'");
  });

  it("does not allow inline or remote script", async () => {
    const res = await request(app).get("/page");
    const scriptSrc = res.headers["content-security-policy"]
      .split(";")
      .map((part: string) => part.trim())
      .find((part: string) => part.startsWith("script-src"));

    expect(scriptSrc).toBe("script-src 'self'");
    expect(scriptSrc).not.toContain("unsafe-inline");
    expect(scriptSrc).not.toContain("unsafe-eval");
  });

  it("marks API responses no-store but leaves pages cacheable", async () => {
    const api = await request(app).get("/api/thing");
    expect(api.headers["cache-control"]).toBe("no-store");

    const page = await request(app).get("/page");
    expect(page.headers["cache-control"]).toBeUndefined();
  });
});

describe("errorHandler", () => {
  function appWith(err: Error) {
    const app = express();
    app.use(requestContext);
    app.get("/", (_req, _res, next) => next(err));
    app.use(errorHandler);
    return app;
  }

  const originalEnv = config.nodeEnv;
  afterEach(() => {
    config.nodeEnv = originalEnv;
  });

  it("returns a deliberate 4xx message verbatim", async () => {
    const err = Object.assign(new Error("Name is required"), {
      statusCode: 400,
      code: "VALIDATION_ERROR"
    });

    const res = await request(appWith(err)).get("/").expect(400);
    expect(res.body.error.message).toBe("Name is required");
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("suppresses a 500's internal message in production", async () => {
    config.nodeEnv = "production";

    // A raw Postgres error is exactly the kind of thing that must not reach a client.
    const err = Object.assign(
      new Error('relation "payment_transactions" does not exist'),
      { code: "42P01" }
    );

    const res = await request(appWith(err)).get("/").expect(500);
    expect(res.body.error.message).not.toContain("payment_transactions");
    expect(res.body.error.message).toContain("Something went wrong");
    expect(res.body.error.requestId).toBeTruthy();
  });

  it("still shows the 500 detail outside production, for debugging", async () => {
    config.nodeEnv = "development";
    const err = new Error("boom in the widget factory");
    const res = await request(appWith(err)).get("/").expect(500);
    expect(res.body.error.message).toBe("boom in the widget factory");
  });
});

describe("apiNotFound", () => {
  it("returns JSON rather than falling through to the SPA", async () => {
    const app = express();
    app.use("/api", apiNotFound);

    const res = await request(app).get("/api/nope").expect(404);
    expect(res.body.error.code).toBe("NOT_FOUND");
    expect(res.headers["content-type"]).toContain("application/json");
  });
});

describe("requestContext", () => {
  const app = express();
  app.use(requestContext);
  app.get("/", (_req, res) => res.json({ ok: true }));

  it("issues an X-Request-Id", async () => {
    const res = await request(app).get("/").expect(200);
    expect(res.headers["x-request-id"]).toMatch(/^[0-9a-f-]{36}$/);
  });

  it("reuses a well-formed inbound id so traces survive the hop", async () => {
    const res = await request(app).get("/").set("X-Request-Id", "abc-123");
    expect(res.headers["x-request-id"]).toBe("abc-123");
  });

  it("replaces an id containing header-injection characters", async () => {
    const res = await request(app).get("/").set("X-Request-Id", "bad id with spaces");
    expect(res.headers["x-request-id"]).not.toBe("bad id with spaces");
    expect(res.headers["x-request-id"]).toMatch(/^[0-9a-f-]{36}$/);
  });
});

describe("validateBody", () => {
  const app = express();
  app.use(express.json());
  app.post("/login", validateBody(loginSchema), (req, res) => res.json(req.body));

  it("normalises a valid body", async () => {
    const res = await request(app)
      .post("/login")
      .send({ email: "  USER@Example.COM ", password: "hunter2hunter2" })
      .expect(200);

    expect(res.body.email).toBe("user@example.com");
  });

  it("rejects a malformed email with a field-scoped message", async () => {
    const res = await request(app)
      .post("/login")
      .send({ email: "not-an-email", password: "x" })
      .expect(400);

    expect(res.body.error.code).toBe("VALIDATION_ERROR");
    expect(res.body.error.message).toContain("email");
  });

  it("rejects unknown keys on a strict schema", async () => {
    await request(app)
      .post("/login")
      .send({ email: "a@b.com", password: "x", role: "SUPER_ADMIN" })
      .expect(400);
  });

  it("rejects a missing body", async () => {
    await request(app).post("/login").send({}).expect(400);
  });
});
