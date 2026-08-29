import { describe, it, expect } from "vitest";
import { SolarDesignService } from "../src/services/solarDesignService.js";

const base = {
  roofAreaSqFt: 1000,
  roofType: "RCC_FLAT" as const,
  state: "Rajasthan"
};

describe("rooftop system sizing", () => {
  it("applies the PM Surya Ghar subsidy tiers at their boundaries", () => {
    // ₹30,000 at 1 kW, ₹60,000 at 2 kW, ₹78,000 at 3 kW and above.
    const oneKw = SolarDesignService.calculateSolarSystem({ ...base, monthlyBillAmount: 1000 });
    expect(oneKw.recommendedCapacityKw).toBe(1);
    expect(oneKw.applicableSubsidies).toBe(30000);

    const twoKw = SolarDesignService.calculateSolarSystem({ ...base, monthlyBillAmount: 2000 });
    expect(twoKw.recommendedCapacityKw).toBe(2);
    expect(twoKw.applicableSubsidies).toBe(60000);

    const threeKw = SolarDesignService.calculateSolarSystem({ ...base, monthlyBillAmount: 3000 });
    expect(threeKw.recommendedCapacityKw).toBe(3);
    expect(threeKw.applicableSubsidies).toBe(78000);

    const tenKw = SolarDesignService.calculateSolarSystem({ ...base, monthlyBillAmount: 10000 });
    expect(tenKw.applicableSubsidies).toBe(78000);
  });

  it("never recommends less than 1 kW, even for a tiny bill", () => {
    const result = SolarDesignService.calculateSolarSystem({ ...base, monthlyBillAmount: 50 });
    expect(result.recommendedCapacityKw).toBe(1);
  });

  it("rounds capacity to the nearest half kilowatt", () => {
    for (const bill of [1500, 2750, 4321, 8888]) {
      const { recommendedCapacityKw } = SolarDesignService.calculateSolarSystem({
        ...base,
        monthlyBillAmount: bill
      });
      expect((recommendedCapacityKw * 2) % 1).toBe(0);
    }
  });

  it("flags a roof that cannot fit the recommended array", () => {
    // 80 sq ft per kWp, so a 5 kW system needs 400 sq ft.
    const tooSmall = SolarDesignService.calculateSolarSystem({
      ...base,
      roofAreaSqFt: 100,
      monthlyBillAmount: 5000
    });
    expect(tooSmall.requiredAreaSqFt).toBeGreaterThan(100);
    expect(tooSmall.isFeasibleForRoof).toBe(false);

    const bigEnough = SolarDesignService.calculateSolarSystem({
      ...base,
      roofAreaSqFt: 5000,
      monthlyBillAmount: 5000
    });
    expect(bigEnough.isFeasibleForRoof).toBe(true);
  });

  it("never returns a negative net investment when subsidy exceeds cost", () => {
    const result = SolarDesignService.calculateSolarSystem({ ...base, monthlyBillAmount: 1 });
    expect(result.netInvestment).toBeGreaterThanOrEqual(0);
  });

  it("honours a custom tariff — a higher tariff means fewer units for the same bill", () => {
    const cheap = SolarDesignService.calculateSolarSystem({
      ...base,
      monthlyBillAmount: 8000,
      averageTariffPerUnit: 4
    });
    const dear = SolarDesignService.calculateSolarSystem({
      ...base,
      monthlyBillAmount: 8000,
      averageTariffPerUnit: 12
    });
    expect(cheap.recommendedCapacityKw).toBeGreaterThan(dear.recommendedCapacityKw);
  });

  it("derives panel count from 550 W modules", () => {
    const result = SolarDesignService.calculateSolarSystem({ ...base, monthlyBillAmount: 5000 });
    expect(result.panelCount).toBe(Math.ceil((result.recommendedCapacityKw * 1000) / 550));
  });

  it("produces a coherent set of financials", () => {
    const r = SolarDesignService.calculateSolarSystem({ ...base, monthlyBillAmount: 6000 });

    expect(r.netInvestment).toBe(Math.max(0, r.estimatedCost - r.applicableSubsidies));
    expect(r.annualGenerationKwh).toBeGreaterThan(r.monthlyGenerationKwh);
    expect(r.annualSavings).toBeGreaterThan(r.monthlySavings);
    expect(r.paybackPeriodYears).toBeGreaterThan(0);
    expect(r.lifetimeCo2MitigatedTons).toBeGreaterThan(0);
  });
});
