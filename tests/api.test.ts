import { describe, it, expect, beforeEach, vi } from "vitest";
import request from "supertest";
import type { Express } from "express";

/**
 * Integration tests against the real Express app with the Supabase client mocked.
 *
 * These exercise the wiring that unit tests cannot: that the guards are actually mounted
 * on the routers, that an unmatched /api path returns JSON, and that a signed-in caller
 * with the wrong role is refused by requireRoles.
 */

// A chainable PostgrestFilterBuilder stand-in: every filter returns `this`, and awaiting
// it resolves to the configured result.
function queryStub(result: { data: unknown; error: unknown; count?: number }) {
  const builder: Record<string, unknown> = {};
  const chain = [
    "select", "insert", "update", "upsert", "delete", "eq", "neq", "in", "is",
    "not", "gte", "lte", "lt", "gt", "ilike", "or", "order", "limit", "range"
  ];
  for (const method of chain) {
    builder[method] = () => builder;
  }
  builder.single = () => Promise.resolve(result);
  builder.maybeSingle = () => Promise.resolve(result);
  builder.then = (resolve: (v: unknown) => unknown) => Promise.resolve(result).then(resolve);
  return builder;
}

const state = {
  user: null as null | { id: string; email: string },
  profile: null as null | Record<string, unknown>
};

vi.mock("../src/lib/supabase.js", () => ({
  getSupabase: () => ({
    auth: {
      getUser: () =>
        Promise.resolve(
          state.user
            ? { data: { user: state.user }, error: null }
            : { data: { user: null }, error: { message: "invalid token" } }
        ),
      admin: {
        createUser: () => Promise.resolve({ data: { user: null }, error: { message: "no" } }),
        signOut: () => Promise.resolve({ error: null })
      }
    },
    from: (_table: string) =>
      queryStub({ data: state.profile, error: null, count: 0 }),
    rpc: () => Promise.resolve({ data: null, error: null })
  }),
  createAuthClient: () => ({
    auth: {
      signInWithPassword: () =>
        Promise.resolve({ data: { session: null, user: null }, error: { message: "bad creds" } }),
      refreshSession: () =>
        Promise.resolve({ data: { session: null }, error: { message: "bad token" } }),
      resetPasswordForEmail: () => Promise.resolve({ error: null })
    }
  }),
  toApiError: (err: { message: string; code?: string }) =>
    Object.assign(new Error(err.message), { statusCode: 500, code: err.code ?? "DB" })
}));

let app: Express;

beforeEach(async () => {
  state.user = null;
  state.profile = null;
  const { createApp } = await import("../server.js");
  const { resetRateLimits } = await import("../src/middleware/rateLimit.js");
  resetRateLimits();
  app = await createApp();
});

function signedInAs(role: string) {
  state.user = { id: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa", email: "u@unitesolar.in" };
  state.profile = {
    id: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
    name: "Test User",
    email: "u@unitesolar.in",
    role,
    status: "ACTIVE"
  };
}

describe("health and readiness", () => {
  it("health does not touch the database", async () => {
    const res = await request(app).get("/api/health").expect(200);
    expect(res.body.status).toBe("ok");
  });

  it("readiness reports ok when the database answers", async () => {
    const res = await request(app).get("/api/ready").expect(200);
    expect(res.body.database).toBe("ok");
  });
});

describe("unmatched API paths", () => {
  it("return JSON 404, never the SPA shell", async () => {
    const res = await request(app).get("/api/does-not-exist").expect(404);
    expect(res.body.error.code).toBe("NOT_FOUND");
    expect(res.headers["content-type"]).toContain("application/json");
  });
});

describe("authentication guards", () => {
  const protectedRoutes: Array<[string, string]> = [
    ["get", "/api/leads"],
    ["get", "/api/applications"],
    ["get", "/api/franchises"],
    ["get", "/api/inventory"],
    ["get", "/api/customers"],
    ["get", "/api/notifications"],
    ["get", "/api/audit-logs"],
    ["get", "/api/users"],
    ["get", "/api/dashboard/admin"],
    ["get", "/api/payments"],
    ["get", "/api/auth/me"],
    ["get", "/api/auth/mfa/status"],
    ["post", "/api/auth/change-password"],
    ["get", "/api/documents/chase"],
    ["get", "/api/partner/leads"],
    ["get", "/api/energy/overview"],
    ["get", "/api/network/overview"]
  ];

  for (const [method, path] of protectedRoutes) {
    it(`${method.toUpperCase()} ${path} refuses an anonymous caller`, async () => {
      const res = await (request(app) as any)[method](path);
      expect(res.status).toBe(401);
      expect(res.body.error.code).toBe("UNAUTHORIZED");
    });
  }

  it("rejects a malformed Authorization header", async () => {
    const res = await request(app)
      .get("/api/leads")
      .set("Authorization", "NotBearer abc")
      .expect(401);
    expect(res.body.error.code).toBe("UNAUTHORIZED");
  });

  it("rejects a token the auth server does not recognise", async () => {
    state.user = null;
    const res = await request(app)
      .get("/api/leads")
      .set("Authorization", "Bearer madeuptoken")
      .expect(401);
    expect(res.body.error.code).toBe("INVALID_TOKEN");
  });

  it("refuses a valid token whose profile is deactivated", async () => {
    // The reason role and status are read from profiles rather than the JWT.
    signedInAs("ADMIN");
    state.profile!.status = "SUSPENDED";

    const res = await request(app)
      .get("/api/leads")
      .set("Authorization", "Bearer good")
      .expect(403);
    expect(res.body.error.code).toBe("ACCOUNT_INACTIVE");
  });

  it("refuses a valid token with no profile row", async () => {
    state.user = { id: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb", email: "ghost@x.com" };
    state.profile = null;

    const res = await request(app)
      .get("/api/leads")
      .set("Authorization", "Bearer good")
      .expect(403);
    expect(res.body.error.code).toBe("NO_PROFILE");
  });
});

describe("role guards", () => {
  it("blocks a sales executive from the audit log", async () => {
    signedInAs("SALES_EXECUTIVE");
    const res = await request(app)
      .get("/api/audit-logs")
      .set("Authorization", "Bearer good")
      .expect(403);
    expect(res.body.error.code).toBe("FORBIDDEN");
  });

  it("blocks a sales executive from the payments ledger", async () => {
    signedInAs("SALES_EXECUTIVE");
    await request(app).get("/api/payments").set("Authorization", "Bearer good").expect(403);
  });

  it("blocks a sales executive from creating logins", async () => {
    signedInAs("SALES_EXECUTIVE");
    const res = await request(app)
      .post("/api/users")
      .set("Authorization", "Bearer good")
      .send({
        name: "Nope",
        email: "nope@unitesolar.in",
        password: "long-enough-pw",
        role: "FRANCHISE_PARTNER"
      })
      .expect(403);
    expect(res.body.error.code).toBe("FORBIDDEN");
  });

  it("blocks an admin from minting a super admin", async () => {
    signedInAs("ADMIN");
    const res = await request(app)
      .post("/api/users")
      .set("Authorization", "Bearer good")
      .send({
        name: "Nope",
        email: "nope@unitesolar.in",
        password: "long-enough-pw",
        role: "SUPER_ADMIN"
      })
      .expect(403);
    expect(res.body.error.code).toBe("FORBIDDEN");
  });

  it("lets a delegated executive create a partner but not an admin", async () => {
    signedInAs("SALES_EXECUTIVE");
    state.profile!.can_provision_partners = true;

    const asAdmin = await request(app)
      .post("/api/users")
      .set("Authorization", "Bearer good")
      .send({
        name: "Nope",
        email: "nope.admin@unitesolar.in",
        password: "long-enough-pw",
        role: "ADMIN"
      })
      .expect(403);
    expect(asAdmin.body.error.message).toMatch(/franchise partner/i);

    const asPartner = await request(app)
      .post("/api/users")
      .set("Authorization", "Bearer good")
      .send({
        name: "Partner",
        email: "partner.new@unitesolar.in",
        password: "long-enough-pw",
        role: "FRANCHISE_PARTNER"
      });
    expect(asPartner.status).not.toBe(403);
  });

  it("blocks a franchise partner from activating a franchise", async () => {
    signedInAs("FRANCHISE_PARTNER");
    await request(app)
      .post("/api/franchises/activate")
      .set("Authorization", "Bearer good")
      .send({ applicationId: "11111111-1111-1111-1111-111111111111" })
      .expect(403);
  });

  it("blocks a non-super-admin from writing commercial settings", async () => {
    signedInAs("SALES_MANAGER");
    await request(app)
      .post("/api/settings/update")
      .set("Authorization", "Bearer good")
      .send({ franchiseFee: 1 })
      .expect(403);
  });

  it("lets an admin past the guard on the audit log", async () => {
    signedInAs("ADMIN");
    const res = await request(app).get("/api/audit-logs").set("Authorization", "Bearer good");
    expect(res.status).not.toBe(401);
    expect(res.status).not.toBe(403);
  });

  it("blocks a franchise partner from the HQ application pipeline", async () => {
    signedInAs("FRANCHISE_PARTNER");
    const res = await request(app)
      .get("/api/applications")
      .set("Authorization", "Bearer good")
      .expect(403);
    expect(res.body.error.code).toBe("FORBIDDEN");
  });

  it("blocks a franchise partner from the HQ admin dashboard", async () => {
    signedInAs("FRANCHISE_PARTNER");
    await request(app)
      .get("/api/dashboard/admin")
      .set("Authorization", "Bearer good")
      .expect(403);
  });

  it("blocks a franchise partner from listing every franchise", async () => {
    signedInAs("FRANCHISE_PARTNER");
    await request(app)
      .get("/api/franchises")
      .set("Authorization", "Bearer good")
      .expect(403);
  });

  it("blocks a franchise partner from the HQ customer list", async () => {
    signedInAs("FRANCHISE_PARTNER");
    await request(app)
      .get("/api/customers")
      .set("Authorization", "Bearer good")
      .expect(403);
  });

  it("blocks a sales executive from approving an application", async () => {
    signedInAs("SALES_EXECUTIVE");
    const res = await request(app)
      .patch("/api/applications/11111111-1111-1111-1111-111111111111/status")
      .set("Authorization", "Bearer good")
      .send({ status: "APPROVED" })
      .expect(403);
    expect(res.body.error.code).toBe("FORBIDDEN");
  });

  it("refuses to activate via a status PATCH", async () => {
    signedInAs("ADMIN");
    const res = await request(app)
      .patch("/api/applications/11111111-1111-1111-1111-111111111111/status")
      .set("Authorization", "Bearer good")
      .send({ status: "ACTIVATED" })
      .expect(400);
    expect(res.body.error.code).toBe("USE_ACTIVATE_ENDPOINT");
  });

  it("blocks a franchise partner from the national services dashboard", async () => {
    signedInAs("FRANCHISE_PARTNER");
    await request(app)
      .get("/api/dashboard/services")
      .set("Authorization", "Bearer good")
      .expect(403);
  });

  it("blocks a franchise partner from the energy exchange", async () => {
    signedInAs("FRANCHISE_PARTNER");
    await request(app)
      .get("/api/energy/overview")
      .set("Authorization", "Bearer good")
      .expect(403);
  });

  it("blocks a franchise partner from the national network", async () => {
    signedInAs("FRANCHISE_PARTNER");
    await request(app)
      .get("/api/network/overview")
      .set("Authorization", "Bearer good")
      .expect(403);
  });

  it("lets a franchise partner into their own partner leads list", async () => {
    signedInAs("FRANCHISE_PARTNER");
    const res = await request(app)
      .get("/api/partner/leads")
      .set("Authorization", "Bearer good");
    expect(res.status).not.toBe(401);
    expect(res.status).not.toBe(403);
  });
});

describe("public endpoints", () => {
  it("allow anonymous access to the territory directory", async () => {
    const res = await request(app).get("/api/territories");
    expect(res.status).not.toBe(401);
  });

  it("allow anonymous access to the catalogue", async () => {
    const res = await request(app).get("/api/products");
    expect(res.status).not.toBe(401);
  });

  it("allow anonymous rooftop sizing", async () => {
    const res = await request(app)
      .post("/api/solar/design")
      .send({ monthlyBillAmount: 5000, roofAreaSqFt: 900 })
      .expect(200);

    expect(res.body.data.recommendedCapacityKw).toBeGreaterThan(0);
  });

  it("reject rooftop sizing with a non-numeric bill", async () => {
    const res = await request(app)
      .post("/api/solar/design")
      .send({ monthlyBillAmount: "abc", roofAreaSqFt: 900 })
      .expect(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });
});

describe("input validation on public routes", () => {
  it("rejects a login with no body", async () => {
    const res = await request(app).post("/api/auth/login").send({}).expect(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("rejects anonymous registration — accounts are created by an admin", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ name: "Test User", email: "t@x.com", password: "longenoughpassword" })
      .expect(401);
    expect(res.body.error.code).toBe("UNAUTHORIZED");
  });

  it("rejects a registration with a short password once an admin is signed in", async () => {
    signedInAs("ADMIN");
    const res = await request(app)
      .post("/api/auth/register")
      .set("Authorization", "Bearer good")
      .send({ name: "Test User", email: "t@x.com", password: "short" })
      .expect(400);
    expect(res.body.error.message).toContain("12 characters");
  });

  it("ignores a client-supplied role on registration", async () => {
    // Strict schema: the field is refused outright rather than silently dropped, so a
    // privilege-escalation attempt is visible in the logs.
    signedInAs("ADMIN");
    const res = await request(app)
      .post("/api/auth/register")
      .set("Authorization", "Bearer good")
      .send({
        name: "Test User",
        email: "t@x.com",
        password: "longenoughpassword",
        role: "SUPER_ADMIN"
      })
      .expect(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("rejects an OTP request for a malformed number", async () => {
    const res = await request(app).post("/api/otp/send").send({ mobile: "123" }).expect(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("rejects an OTP verify with a 4-digit code", async () => {
    // The old client accepted any 4 digits locally; the API now requires 6.
    await request(app)
      .post("/api/otp/verify")
      .send({ mobile: "9829012345", otp: "4321" })
      .expect(400);
  });
});

describe("rate limiting on sensitive routes", () => {
  it("eventually throttles repeated failed logins", async () => {
    const attempt = () =>
      request(app)
        .post("/api/auth/login")
        .send({ email: "a@b.com", password: "wrongpassword" });

    let sawRateLimit = false;
    for (let i = 0; i < 15; i++) {
      const res = await attempt();
      if (res.status === 429) {
        sawRateLimit = true;
        break;
      }
    }

    expect(sawRateLimit).toBe(true);
  });

  it("throttles repeated OTP requests", async () => {
    let sawRateLimit = false;
    for (let i = 0; i < 10; i++) {
      const res = await request(app).post("/api/otp/send").send({ mobile: "9829012345" });
      if (res.status === 429) {
        sawRateLimit = true;
        break;
      }
    }
    expect(sawRateLimit).toBe(true);
  });
});

describe("security headers on API responses", () => {
  it("are present and forbid framing", async () => {
    const res = await request(app).get("/api/health");
    expect(res.headers["x-frame-options"]).toBe("DENY");
    expect(res.headers["content-security-policy"]).toContain("frame-ancestors 'none'");
  });

  it("do not advertise Express", async () => {
    const res = await request(app).get("/api/health");
    expect(res.headers["x-powered-by"]).toBeUndefined();
  });
});
