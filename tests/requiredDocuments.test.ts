import { describe, expect, it } from "vitest";
import { coversRequired, missingRequired } from "../src/lib/requiredDocuments.js";

describe("required document matching", () => {
  it("treats PAN / GST / Aadhaar aliases as covering the canonical names", () => {
    expect(coversRequired("PAN", "PAN Card of Business / Applicant")).toBe(true);
    expect(coversRequired("GST Certificate", "GST Registration Certificate")).toBe(true);
    expect(coversRequired("Aadhar Card", "Aadhaar Card of Owner")).toBe(true);
    expect(coversRequired("Rent agreement scan", "Store Ownership / Rent Agreement")).toBe(true);
    expect(coversRequired("6-month bank statement", "Bank Statement (Last 6 Months)")).toBe(true);
    expect(coversRequired("Shop front photo", "Shop Front Photograph")).toBe(true);
  });

  it("does not treat an unrelated upload as covering KYC", () => {
    expect(coversRequired("Passport", "PAN Card of Business / Applicant")).toBe(false);
  });

  it("lists every required type until a verified match exists", () => {
    const missing = missingRequired([
      { type: "PAN", verificationStatus: "VERIFIED" },
      { type: "GST", verificationStatus: "PENDING" }
    ]);
    expect(missing).toContain("GST Registration Certificate");
    expect(missing).not.toContain("PAN Card of Business / Applicant");
    expect(missing).toHaveLength(5);
  });
});
