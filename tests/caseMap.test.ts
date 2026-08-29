import { describe, it, expect } from "vitest";
import { camelize, snakeize, pickSnake, toCamelKey, toSnakeKey } from "../src/lib/caseMap.js";

describe("key conversion", () => {
  it("converts snake to camel", () => {
    expect(toCamelKey("application_number")).toBe("applicationNumber");
    expect(toCamelKey("area_sq_ft")).toBe("areaSqFt");
    expect(toCamelKey("id")).toBe("id");
  });

  it("converts camel to snake", () => {
    expect(toSnakeKey("applicationNumber")).toBe("application_number");
    expect(toSnakeKey("areaSqFt")).toBe("area_sq_ft");
    expect(toSnakeKey("id")).toBe("id");
  });

  it("round-trips a realistic column set", () => {
    const columns = [
      "franchise_fee",
      "loan_assistance_required",
      "score_breakdown",
      "gateway_payment_id",
      "district_population"
    ];
    for (const column of columns) {
      expect(toSnakeKey(toCamelKey(column))).toBe(column);
    }
  });

  it("handles digits in column names without splitting them off", () => {
    // area_sq_ft style names are common here; a naive regex can mangle trailing digits.
    expect(toCamelKey("phase_4_flag")).toBe("phase4Flag");
    expect(toSnakeKey("phase4Flag")).toBe("phase4_flag");
  });
});

describe("camelize", () => {
  it("recurses through nested objects and arrays", () => {
    const row = {
      application_number: "US-FR-1",
      applicant: { full_name: "Manoj Sharma", photo_url: null },
      documents: [{ verification_status: "PENDING" }, { verification_status: "VERIFIED" }]
    };

    expect(camelize(row)).toEqual({
      applicationNumber: "US-FR-1",
      applicant: { fullName: "Manoj Sharma", photoUrl: null },
      documents: [{ verificationStatus: "PENDING" }, { verificationStatus: "VERIFIED" }]
    });
  });

  it("passes primitives and null through untouched", () => {
    expect(camelize(null)).toBeNull();
    expect(camelize(42)).toBe(42);
    expect(camelize("a_b")).toBe("a_b");
  });

  it("does not convert Date instances into plain objects", () => {
    const date = new Date("2026-08-17T00:00:00.000Z");
    const result = camelize<{ createdAt: Date }>({ created_at: date });
    expect(result.createdAt).toBeInstanceOf(Date);
    expect(result.createdAt.toISOString()).toBe("2026-08-17T00:00:00.000Z");
  });
});

describe("snakeize", () => {
  it("converts top-level keys and drops undefined", () => {
    expect(snakeize({ businessName: "X", notes: undefined, potentialScore: 80 })).toEqual({
      business_name: "X",
      potential_score: 80
    });
  });

  it("keeps null, because null is a deliberate 'clear this column'", () => {
    expect(snakeize({ gstNumber: null })).toEqual({ gst_number: null });
  });

  it("leaves nested objects alone so jsonb payload keys survive", () => {
    // score_breakdown and items are jsonb; their inner keys must reach Postgres exactly
    // as the frontend sent them.
    const result = snakeize({
      scoreBreakdown: { locationPotential: 20, businessExperience: 15 }
    });
    expect(result).toEqual({
      score_breakdown: { locationPotential: 20, businessExperience: 15 }
    });
  });
});

describe("pickSnake", () => {
  it("keeps only allowed fields", () => {
    const body = { name: "Jaipur", state: "Rajasthan", role: "SUPER_ADMIN", id: "hax" };
    expect(pickSnake(body, ["name", "state"])).toEqual({
      name: "Jaipur",
      state: "Rajasthan"
    });
  });

  it("refuses to pass through a field it was not told to allow", () => {
    // This is the guard that stops a client escalating its own role or overwriting an id.
    const body = { role: "SUPER_ADMIN", id: "00000000-0000-0000-0000-000000000000" };
    expect(pickSnake(body, ["name", "phone"])).toEqual({});
  });

  it("omits absent fields rather than writing undefined", () => {
    expect(pickSnake({ name: "A" }, ["name", "phone", "status"])).toEqual({ name: "A" });
  });
});
