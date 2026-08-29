import { describe, it, expect } from "vitest";
import {
  DEFAULT_LIMIT,
  MAX_LIMIT,
  MAX_OFFSET,
  pageWindow,
  parsePositiveInt
} from "../src/lib/query.js";

describe("pageWindow", () => {
  it("defaults to page 1 and DEFAULT_LIMIT", () => {
    const w = pageWindow(undefined, undefined);
    expect(w.page).toBe(1);
    expect(w.limit).toBe(DEFAULT_LIMIT);
    expect(w.from).toBe(0);
    expect(w.to).toBe(DEFAULT_LIMIT - 1);
  });

  it("caps limit at MAX_LIMIT", () => {
    const w = pageWindow(1, 10_000);
    expect(w.limit).toBe(MAX_LIMIT);
    expect(w.to).toBe(MAX_LIMIT - 1);
  });

  it("clamps a page that would skip past MAX_OFFSET", () => {
    const w = pageWindow(1_000_000, 20);
    expect(w.from).toBeLessThanOrEqual(MAX_OFFSET);
    expect(w.from + w.limit - 1).toBe(w.to);
    expect((w.page - 1) * w.limit).toBe(w.from);
  });

  it("lets HQ page through 10k franchises at 20 per page", () => {
    const w = pageWindow(500, 20);
    expect(w.from).toBe(9980);
    expect(w.to).toBe(9999);
  });
});

describe("parsePositiveInt", () => {
  it("falls back on junk", () => {
    expect(parsePositiveInt("nope", 7)).toBe(7);
    expect(parsePositiveInt(-3, 7)).toBe(7);
    expect(parsePositiveInt(0, 7)).toBe(7);
  });
});
