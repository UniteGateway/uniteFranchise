import { describe, expect, it } from "vitest";
import { ROLE_CATALOG, STAFF_ROLES } from "../src/lib/roles";
import { ROLES } from "../src/middleware/validate";

describe("role catalog", () => {
  it("documents every API role exactly once", () => {
    const catalog = ROLE_CATALOG.map((entry) => entry.role);
    expect(catalog).toEqual([...ROLES]);
  });

  it("lists every staff role except the franchisee", () => {
    expect([...STAFF_ROLES]).not.toContain("FRANCHISE_PARTNER");
    expect(STAFF_ROLES).toHaveLength(ROLES.length - 1);
  });
});
