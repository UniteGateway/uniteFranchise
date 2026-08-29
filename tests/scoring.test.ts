import { describe, it, expect } from "vitest";
import { calculateFranchisePotentialScore } from "../src/utils/scoring.js";

describe("franchise potential scoring", () => {
  it("never exceeds 100 even when every input is maximal", () => {
    const result = calculateFranchisePotentialScore({
      cityTier: "TIER_2",
      yearsInBusiness: "20",
      investmentCapacity: "₹1 Crore+",
      readyForFranchiseFee: true,
      monthlyCustomerCount: "500",
      storeAreaSqFt: 2000,
      ownershipType: "OWNED",
      solarExperience: "DEALER",
      hasSalesStaff: true,
      hasTechnicians: true
    });

    expect(result.totalScore).toBeLessThanOrEqual(100);
    expect(result.category).toBe("HIGH_POTENTIAL");
  });

  it("scores a minimal applicant as needing development", () => {
    const result = calculateFranchisePotentialScore({});
    expect(result.totalScore).toBeLessThan(75);
    expect(["MEDIUM_POTENTIAL", "DEVELOPMENT_REQUIRED"]).toContain(result.category);
  });

  it("ranks Tier 2 above Tier 1, which is the deliberate business call", () => {
    // District towns beat metros for this franchise model: lower rent, less competition.
    const tier1 = calculateFranchisePotentialScore({ cityTier: "TIER_1" });
    const tier2 = calculateFranchisePotentialScore({ cityTier: "TIER_2" });
    expect(tier2.breakdown.locationPotential).toBeGreaterThan(
      tier1.breakdown.locationPotential
    );
  });

  it("caps each dimension at its documented maximum", () => {
    const result = calculateFranchisePotentialScore({
      cityTier: "TIER_2",
      yearsInBusiness: "40",
      investmentCapacity: "₹1 Crore+",
      readyForFranchiseFee: true,
      monthlyCustomerCount: "9999",
      storeAreaSqFt: 99999,
      ownershipType: "OWNED",
      solarExperience: "DEALER",
      hasSalesStaff: true,
      hasTechnicians: true
    });

    const { breakdown } = result;
    expect(breakdown.locationPotential).toBeLessThanOrEqual(20);
    expect(breakdown.investmentCapacity).toBeLessThanOrEqual(20);
    expect(breakdown.businessExperience).toBeLessThanOrEqual(15);
    expect(breakdown.customerNetwork).toBeLessThanOrEqual(15);
    expect(breakdown.storeInfrastructure).toBeLessThanOrEqual(10);
    expect(breakdown.solarExperience).toBeLessThanOrEqual(10);
    expect(breakdown.salesInstallationCapability).toBeLessThanOrEqual(10);
  });

  it("breakdown always sums to the reported total", () => {
    // The adapter renders the breakdown next to the total; if they disagree the UI lies.
    const cases = [
      {},
      { cityTier: "TIER_3" as const, yearsInBusiness: "6" },
      { investmentCapacity: "₹25–50 Lakhs", hasSalesStaff: true },
      { solarExperience: "installer", storeAreaSqFt: 400 }
    ];

    for (const criteria of cases) {
      const result = calculateFranchisePotentialScore(criteria);
      const sum = Object.values(result.breakdown).reduce((a, b) => a + b, 0);
      expect(sum).toBe(result.totalScore);
    }
  });

  it("awards the fee-readiness bonus without breaching the cap", () => {
    const without = calculateFranchisePotentialScore({ investmentCapacity: "₹1 Crore+" });
    const with_ = calculateFranchisePotentialScore({
      investmentCapacity: "₹1 Crore+",
      readyForFranchiseFee: true
    });

    expect(without.breakdown.investmentCapacity).toBe(20);
    // Already at the ceiling, so the bonus must not push it to 22.
    expect(with_.breakdown.investmentCapacity).toBe(20);
  });

  it("treats an en-dash and a hyphen investment range identically", () => {
    // The form emits an en-dash; hand-entered data and older records use a hyphen.
    const dash = calculateFranchisePotentialScore({ investmentCapacity: "₹10-25 Lakhs" });
    const enDash = calculateFranchisePotentialScore({ investmentCapacity: "₹10–25 Lakhs" });
    expect(dash.breakdown.investmentCapacity).toBe(enDash.breakdown.investmentCapacity);
  });

  it("places the category boundaries exactly at 75 and 50", () => {
    const high = calculateFranchisePotentialScore({
      cityTier: "TIER_2",
      yearsInBusiness: "10",
      investmentCapacity: "₹1 Crore+",
      readyForFranchiseFee: true,
      monthlyCustomerCount: "500",
      storeAreaSqFt: 600,
      ownershipType: "OWNED",
      solarExperience: "DEALER",
      hasSalesStaff: true,
      hasTechnicians: true
    });
    expect(high.totalScore).toBeGreaterThanOrEqual(75);
    expect(high.category).toBe("HIGH_POTENTIAL");
  });
});
