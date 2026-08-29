import { describe, it, expect } from "vitest";
import {
  toUiStatus,
  toDbStatus,
  toFranchiseApplication,
  toFranchiseTerritory,
  toDynamicConfigCatalogue,
  type ApiApplication
} from "../src/lib/adapters.js";
import type { PipelineStatus } from "../src/types.js";

describe("status mapping", () => {
  const ALL: PipelineStatus[] = [
    "New Lead",
    "Contacted",
    "Site Visit",
    "Application Started",
    "Application Submitted",
    "Under Evaluation",
    "Approved",
    "Agreement",
    "Payment Pending",
    "Franchise Activated",
    "Store Launched",
    "Rejected"
  ];

  it("round-trips every UI status through the database code", () => {
    // A one-way mapping would silently reset a status on the next read.
    for (const label of ALL) {
      expect(toUiStatus(toDbStatus(label))).toBe(label);
    }
  });

  it("maps the codes the server itself writes", () => {
    expect(toUiStatus("SUBMITTED")).toBe("Application Submitted");
    expect(toUiStatus("ACTIVATION_PENDING")).toBe("Payment Pending");
    expect(toUiStatus("ACTIVATED")).toBe("Franchise Activated");
  });

  it("falls back rather than throwing on an unknown or missing code", () => {
    expect(toUiStatus("SOMETHING_NEW")).toBe("Application Submitted");
    expect(toUiStatus(null)).toBe("Application Submitted");
    expect(toUiStatus(undefined)).toBe("Application Submitted");
  });
});

function baseRow(overrides: Partial<ApiApplication> = {}): ApiApplication {
  return {
    id: "11111111-1111-1111-1111-111111111111",
    applicationNumber: "US-FR-2026-100001",
    status: "SUBMITTED",
    potentialScore: 82,
    scoreCategory: "HIGH_POTENTIAL",
    scoreBreakdown: {
      locationPotential: 20,
      businessExperience: 15,
      investmentCapacity: 16,
      customerNetwork: 9,
      storeInfrastructure: 8,
      solarExperience: 7,
      salesInstallationCapability: 7
    },
    investmentCapacity: "₹25–50 Lakhs",
    financingRequired: true,
    loanAssistanceRequired: false,
    reviewNotes: null,
    submittedAt: "2026-08-01T10:00:00.000Z",
    createdAt: "2026-08-01T10:00:00.000Z",
    updatedAt: "2026-08-02T10:00:00.000Z",
    applicant: {
      fullName: "Manoj Sharma",
      mobile: "9829012345",
      whatsapp: "9829012345",
      email: "manoj@example.com",
      address: "14-A Tonk Road",
      city: "Jaipur",
      district: "Jaipur",
      state: "Rajasthan",
      pincode: "302001"
    },
    business: {
      businessName: "Sharma Electricals",
      businessType: "ELECTRICAL_STORE",
      yearsInBusiness: "12",
      annualTurnoverRange: "₹25–50 Lakhs",
      monthlyCustomerRange: "100–250",
      solarExperience: "DEALER",
      employeeCount: "3-5 employees",
      gstAvailable: true,
      gstNumber: "08ABCDE1234F1Z5",
      panAvailable: true,
      panNumber: "ABCDE1234F"
    },
    store: {
      address: "14-A Tonk Road Market",
      areaSqFt: 420,
      ownershipType: "OWNED",
      frontage: "18 ft",
      storageArea: "120 sq ft",
      parkingAvailable: true,
      floorCount: 2,
      latitude: 26.9124,
      longitude: 75.7873
    },
    ...overrides
  };
}

describe("toFranchiseApplication", () => {
  it("maps the API field names onto the view model's names", () => {
    const app = toFranchiseApplication(baseRow());

    expect(app.applicant.mobileNumber).toBe("9829012345");
    expect(app.applicant.residentialAddress).toBe("14-A Tonk Road");
    expect(app.applicant.pinCode).toBe("302001");
    expect(app.store.storeAddress).toBe("14-A Tonk Road Market");
    expect(app.status).toBe("Application Submitted");
  });

  it("title-cases the business type enum into the UI union", () => {
    expect(toFranchiseApplication(baseRow()).business.businessType).toBe("Electrical Store");
  });

  it("falls back to 'Other Local Business' for an unrecognised type", () => {
    const row = baseRow();
    row.business!.businessType = "SOMETHING_UNMAPPED";
    expect(toFranchiseApplication(row).business.businessType).toBe("Other Local Business");
  });

  it("extracts numbers from measurement strings", () => {
    const app = toFranchiseApplication(baseRow());
    expect(app.store.frontageFt).toBe(18);
    expect(app.store.storageAreaSqFt).toBe(120);
  });

  it("reads score breakdown keys that match the scoring engine", () => {
    // These keys are produced by src/utils/scoring.ts; a mismatch shows every sub-score
    // as zero next to a non-zero total.
    const app = toFranchiseApplication(baseRow());
    expect(app.salesAssessment!.locationQualityScore).toBe(20);
    expect(app.salesAssessment!.businessQualityScore).toBe(15);
    expect(app.salesAssessment!.investmentCapabilityScore).toBe(16);
    expect(app.salesAssessment!.infrastructureScore).toBe(8);
    expect(app.salesAssessment!.totalScore).toBe(82);
  });

  it("survives an application with no business or store rows", () => {
    const app = toFranchiseApplication(
      baseRow({ business: null, store: null, scoreBreakdown: null })
    );
    expect(app.business.businessName).toBe("");
    expect(app.store.storeAreaSqFt).toBe(0);
    expect(app.salesAssessment!.locationQualityScore).toBe(0);
  });

  it("maps photo types onto their named slots", () => {
    const app = toFranchiseApplication(
      baseRow({
        photos: [
          { id: "p1", type: "FRONT_ELEVATION", fileUrl: "u1", createdAt: "x" },
          { id: "p2", type: "SIGNBOARD", fileUrl: "u2", latitude: 1, longitude: 2, createdAt: "y" },
          { id: "p3", type: "NOT_A_SLOT", fileUrl: "u3", createdAt: "z" }
        ]
      })
    );

    expect(app.photos.frontElevation?.dataUrl).toBe("u1");
    expect(app.photos.signboard?.locationTag).toBe("1, 2");
    // An unknown type is skipped rather than crashing the render.
    expect(Object.keys(app.photos)).toHaveLength(2);
  });

  it("reads assigned salesperson from the joined profile", () => {
    const app = toFranchiseApplication(
      baseRow({ salesperson: { id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", name: "Asha Mehta" } })
    );
    expect(app.assignedSalesperson).toBe("Asha Mehta");
  });

  it("tolerates PostgREST returning the salesperson embed as an array", () => {
    const app = toFranchiseApplication(
      baseRow({
        salesperson: [{ id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", name: "Asha Mehta" }] as unknown as ApiApplication["salesperson"]
      })
    );
    expect(app.assignedSalesperson).toBe("Asha Mehta");
  });

  it("leaves unassigned applications without an owner name", () => {
    expect(toFranchiseApplication(baseRow()).assignedSalesperson).toBeUndefined();
    expect(toFranchiseApplication(baseRow({ salesperson: null })).assignedSalesperson).toBeUndefined();
  });
});

describe("toFranchiseTerritory", () => {
  it("maps the allotted status to the UI label", () => {
    const t = toFranchiseTerritory({
      id: "t1",
      name: "Jaipur Urban District",
      district: "Jaipur Urban District",
      state: "Rajasthan",
      status: "ALLOTTED",
      rightsType: "District Master Rights (10L)",
      solarPotential: "Ultra High",
      districtPopulation: "31 Lakhs",
      activeCompanyLeads: 48,
      monthlyRevenuePotential: "₹25–35 Lakhs"
    });

    expect(t.status).toBe("Completed / Allotted");
    expect(t.rightsType).toBe("District Master Rights (10L)");
    expect(t.solarPotential).toBe("Ultra High");
  });

  it("supplies placeholders for missing directory copy", () => {
    const t = toFranchiseTerritory({ id: "t2", name: "New Zone", state: "MP", status: "AVAILABLE" });
    expect(t.status).toBe("Available");
    expect(t.districtPopulation).toBe("—");
    expect(t.monthlyRevenuePotential).toBe("—");
    expect(t.activeCompanyLeads).toBe(0);
    // Values outside the UI union must be coerced, not passed through.
    expect(t.solarPotential).toBe("High");
    expect(t.rightsType).toBe("Both Available");
  });
});

describe("toDynamicConfigCatalogue", () => {
  // /api/config returns normalised rows. Passing them through unshaped rendered a category
  // object as a React child and took the whole public site down with React error #31.
  const raw = {
    productCategories: [
      { id: "cat-1", name: "Solar Modules", slug: "solar-modules" },
      { id: "cat-2", name: "Batteries", slug: "batteries" }
    ],
    partnerBrands: [{ id: "b-1", name: "Godrej Solar", logo: null, category: "Inverters" }],
    products: [
      {
        id: "p-1",
        sku: "US-INV-5KW",
        name: "5kW Inverter",
        categoryId: "cat-1",
        brandId: "b-1",
        mrp: 100000,
        purchasePrice: 75000,
        sellingPrice: 90000,
        warrantyYears: 5,
        inStock: true
      }
    ]
  };

  it("flattens categories to plain strings so they can be rendered", () => {
    const out = toDynamicConfigCatalogue(raw);
    expect(out.productCategories).toEqual(["Solar Modules", "Batteries"]);
    out.productCategories.forEach((c) => expect(typeof c).toBe("string"));
  });

  it("resolves categoryId and brandId to the names the catalogue filters on", () => {
    const [product] = toDynamicConfigCatalogue(raw).products;
    expect(product.category).toBe("Solar Modules");
    expect(product.brand).toBe("Godrej Solar");
  });

  it("derives margin from mrp and dealer price rather than trusting a stored field", () => {
    const [product] = toDynamicConfigCatalogue(raw).products;
    expect(product.dealerPrice).toBe(75000);
    expect(product.marginPercent).toBe(25);
  });

  it("survives a null logo and unknown ids without throwing", () => {
    const out = toDynamicConfigCatalogue({
      productCategories: [],
      partnerBrands: [{ id: "b-9", name: "Orphan", logo: null }],
      products: [{ id: "p-9", sku: "X", name: "X", categoryId: "missing", brandId: "missing", mrp: 0 }]
    });
    expect(out.partnerBrands[0].logo).toBe("");
    expect(out.products[0].category).toBe("");
    expect(out.products[0].marginPercent).toBe(0);
  });

  it("handles a completely empty config", () => {
    const out = toDynamicConfigCatalogue({});
    expect(out).toEqual({ productCategories: [], partnerBrands: [], products: [] });
  });
});
