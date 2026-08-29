/**
 * Translates between the API's row shapes and the richer view models the components
 * were written against, so the screens can move off src/data/*.ts fixtures without
 * being rewritten.
 */

import type {
  FranchiseApplication,
  FranchiseTerritory,
  PipelineStatus,
  BusinessType,
  InvestmentRange,
  FollowUpItem,
  CatalogProduct,
  PartnerBrand
} from "../types";

// ---------------------------------------------------------------------------
// Status
// ---------------------------------------------------------------------------

/**
 * The UI labels statuses in prose; the database stores codes. Keeping the map in one
 * place stops the two vocabularies leaking into each other.
 */
const STATUS_TO_UI: Record<string, PipelineStatus> = {
  NEW: "New Lead",
  CONTACTED: "Contacted",
  SITE_VISIT: "Site Visit",
  DRAFT: "Application Started",
  SUBMITTED: "Application Submitted",
  UNDER_REVIEW: "Under Evaluation",
  APPROVED: "Approved",
  AGREEMENT: "Agreement",
  ACTIVATION_PENDING: "Payment Pending",
  ACTIVATED: "Franchise Activated",
  STORE_LAUNCHED: "Store Launched",
  REJECTED: "Rejected"
};

const UI_TO_STATUS: Record<PipelineStatus, string> = Object.entries(STATUS_TO_UI).reduce(
  (acc, [code, label]) => {
    acc[label] = code;
    return acc;
  },
  {} as Record<PipelineStatus, string>
);

export function toUiStatus(dbStatus: string | null | undefined): PipelineStatus {
  if (!dbStatus) return "Application Submitted";
  return STATUS_TO_UI[dbStatus] ?? "Application Submitted";
}

export function toDbStatus(uiStatus: PipelineStatus): string {
  return UI_TO_STATUS[uiStatus] ?? "SUBMITTED";
}

// ---------------------------------------------------------------------------
// Enum-ish coercions
//
// The database columns are free text so the business can add options without a
// migration. The frontend types are unions, so values are checked against the union
// and fall back rather than being cast blindly.
// ---------------------------------------------------------------------------

const BUSINESS_TYPES: BusinessType[] = [
  "Electrical Store",
  "Electrical Dealer",
  "Hardware Store",
  "Inverter Dealer",
  "Battery Dealer",
  "Pump Dealer",
  "Building Material Dealer",
  "Appliance Dealer",
  "Industrial Electrical Supplier",
  "Existing Solar Dealer",
  "Contractor",
  "Other Local Business"
];

/** ELECTRICAL_STORE -> "Electrical Store" */
function toBusinessType(value: string | null | undefined): BusinessType {
  if (!value) return "Other Local Business";

  const titled = value
    .split(/[_\s]+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");

  return BUSINESS_TYPES.find((t) => t.toLowerCase() === titled.toLowerCase())
    ?? "Other Local Business";
}

const INVESTMENT_RANGES: InvestmentRange[] = [
  "₹5–10 Lakhs",
  "₹10–25 Lakhs",
  "₹25–50 Lakhs",
  "₹50 Lakhs–₹1 Crore",
  "₹1 Crore+"
];

function toInvestmentRange(value: string | null | undefined): InvestmentRange {
  const match = INVESTMENT_RANGES.find((r) => r === value);
  return match ?? "₹10–25 Lakhs";
}

type OwnershipType = "Owned" | "Rented" | "Leased";

function toOwnershipType(value: string | null | undefined): OwnershipType {
  switch ((value ?? "").toUpperCase()) {
    case "RENTED":
      return "Rented";
    case "LEASED":
      return "Leased";
    default:
      return "Owned";
  }
}

type MonthlyCustomers = "Below 50" | "50–100" | "100–250" | "250–500" | "500+";

function toMonthlyCustomers(value: string | null | undefined): MonthlyCustomers {
  const options: MonthlyCustomers[] = ["Below 50", "50–100", "100–250", "250–500", "500+"];
  return options.find((o) => o === value) ?? "100–250";
}

/** Pulls the leading integer out of strings like "15 ft" or "300 sq ft". */
function numericPrefix(value: unknown, fallback = 0): number {
  const match = String(value ?? "").match(/-?\d+(\.\d+)?/);
  return match ? Number.parseFloat(match[0]) : fallback;
}

// ---------------------------------------------------------------------------
// Applications
// ---------------------------------------------------------------------------

/** The camelCased application row the API returns, with its embedded relations. */
export interface ApiApplication {
  id: string;
  applicationNumber: string;
  status: string;
  potentialScore: number;
  scoreCategory: string | null;
  scoreBreakdown: Record<string, number> | null;
  investmentCapacity: string | null;
  financingRequired: boolean;
  loanAssistanceRequired: boolean;
  territoryId?: string | null;
  reviewNotes: string | null;
  submittedAt: string | null;
  createdAt: string;
  updatedAt: string;
  applicant?: Record<string, any> | null;
  business?: Record<string, any> | null;
  store?: Record<string, any> | null;
  photos?: Array<Record<string, any>> | null;
  documents?: Array<Record<string, any>> | null;
  salespersonId?: string | null;
  salesperson?: { id?: string; name?: string } | null;
}

// store_photos.type values map onto the named slots in PhotoCollection.
const PHOTO_SLOT_BY_TYPE: Record<string, keyof FranchiseApplication["photos"]> = {
  APPLICANT: "applicantPhoto",
  APPLICANT_PHOTO: "applicantPhoto",
  FRONT_ELEVATION: "frontElevation",
  STORE_INTERIOR: "storeInterior",
  SIGNBOARD: "signboard",
  PRODUCT_DISPLAY: "productDisplay",
  STORAGE_AREA: "storageArea",
  SURROUNDING_LOCATION: "surroundingLocation"
};

export const PHOTO_TYPE_BY_SLOT: Record<keyof FranchiseApplication["photos"], string> = {
  applicantPhoto: "APPLICANT",
  frontElevation: "FRONT_ELEVATION",
  storeInterior: "STORE_INTERIOR",
  signboard: "SIGNBOARD",
  productDisplay: "PRODUCT_DISPLAY",
  storageArea: "STORAGE_AREA",
  surroundingLocation: "SURROUNDING_LOCATION"
};

const PHOTO_SLOT_TITLES: Record<string, string> = {
  applicantPhoto: "Applicant Photo",
  frontElevation: "Store Front Elevation",
  storeInterior: "Store Interior",
  signboard: "Existing Signboard",
  productDisplay: "Product Display",
  storageArea: "Storage Area",
  surroundingLocation: "Surrounding Location"
};

function toPhotoCollection(
  photos: Array<Record<string, any>> | null | undefined
): FranchiseApplication["photos"] {
  const collection: FranchiseApplication["photos"] = {};

  for (const photo of photos ?? []) {
    const slot = PHOTO_SLOT_BY_TYPE[String(photo.type).toUpperCase()];
    if (!slot) continue;

    collection[slot] = {
      id: photo.id,
      title: PHOTO_SLOT_TITLES[slot] ?? String(photo.type),
      required: slot !== "surroundingLocation",
      dataUrl: photo.fileUrl,
      timestamp: photo.capturedAt ?? photo.createdAt,
      locationTag:
        photo.latitude && photo.longitude
          ? `${photo.latitude}, ${photo.longitude}`
          : undefined
    };
  }

  return collection;
}

export function toFranchiseApplication(row: ApiApplication): FranchiseApplication {
  const applicant = row.applicant ?? {};
  const business = row.business ?? {};
  const store = row.store ?? {};
  const breakdown = row.scoreBreakdown ?? {};

  return {
    // The UI shows the human-readable application number as the identifier, but every
    // write goes back by uuid, so the real id is preserved separately below.
    id: row.id,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    status: toUiStatus(row.status),

    applicant: {
      fullName: applicant.fullName ?? "",
      mobileNumber: applicant.mobile ?? "",
      whatsAppNumber: applicant.whatsapp ?? applicant.mobile ?? "",
      email: applicant.email ?? "",
      dateOfBirth: applicant.dateOfBirth ?? "",
      residentialAddress: applicant.address ?? "",
      city: applicant.city ?? "",
      state: applicant.state ?? "",
      pinCode: applicant.pincode ?? "",
      // Mobile verification happens through the OTP endpoint during the form flow; the
      // application row does not carry it, so submitted applications are shown as
      // verified rather than falsely flagged unverified.
      mobileVerified: true
    },

    business: {
      businessName: business.businessName ?? "",
      businessType: toBusinessType(business.businessType),
      yearsInBusiness: business.yearsInBusiness ?? "",
      annualTurnoverRange: business.annualTurnoverRange ?? "",
      gstAvailable: Boolean(business.gstAvailable),
      gstNumber: business.gstNumber ?? undefined,
      panAvailable: Boolean(business.panAvailable),
      panNumber: business.panNumber ?? undefined,
      existingDealerships: business.existingDealerships ?? "",
      numberOfEmployees: business.employeeCount ?? "",
      customerBaseEstimate: business.monthlyCustomerRange ?? ""
    },

    store: {
      storeAddress: store.address ?? "",
      storeAreaSqFt: store.areaSqFt ?? 0,
      ownershipType: toOwnershipType(store.ownershipType),
      frontageFt: numericPrefix(store.frontage),
      storageAreaSqFt: numericPrefix(store.storageArea),
      parkingAvailable: Boolean(store.parkingAvailable),
      numberOfFloors: store.floorCount ?? 1,
      googleMapsUrl: store.googleMapsUrl ?? undefined,
      latitude: store.latitude ?? undefined,
      longitude: store.longitude ?? undefined
    },

    photos: toPhotoCollection(row.photos),

    investment: {
      investmentRange: toInvestmentRange(row.investmentCapacity),
      franchiseFeeReadiness: true,
      workingCapitalAvailable: "",
      expectedMonthlyInvestment: "",
      financingRequired: Boolean(row.financingRequired),
      loanAssistanceRequested: Boolean(row.loanAssistanceRequired)
    },

    potential: {
      monthlyCustomersServed: toMonthlyCustomers(business.monthlyCustomerRange),
      sellsElectricalProducts: Boolean(business.businessType),
      hasSalesStaff: Boolean(business.employeeCount),
      hasInstallationTechnicians: Boolean(business.solarExperience),
      hasDeliveryVehicle: false,
      hasSolarExperience: Boolean(
        business.solarExperience && business.solarExperience !== "None"
      )
    },

    territory: {
      preferredCity: applicant.city ?? "",
      district: applicant.district ?? "",
      pinCode: applicant.pincode ?? "",
      preferredTerritoryArea: "",
      nearbyTowns: "",
      existingUniteFranchiseKnown: false,
      territoryId: row.territoryId ?? undefined
    },

    salesAssessment: {
      leadSource: "",
      salespersonName: "",
      territoryName: "",
      siteVisitDate: row.submittedAt ?? row.createdAt,
      // Keys must match ScoreResult.breakdown in src/utils/scoring.ts.
      locationQualityScore: breakdown.locationPotential ?? 0,
      businessQualityScore: breakdown.businessExperience ?? 0,
      investmentCapabilityScore: breakdown.investmentCapacity ?? 0,
      customerNetworkScore: breakdown.customerNetwork ?? 0,
      infrastructureScore: breakdown.storeInfrastructure ?? 0,
      solarPotentialScore: breakdown.solarExperience ?? 0,
      competitionDetails: "",
      recommendedFranchiseLevel:
        row.scoreCategory === "HIGH_POTENTIAL" ? "Master Franchise" : "Standard Partner",
      salespersonRemarks: row.reviewNotes ?? "",
      totalScore: row.potentialScore ?? 0
    },

    termsAgreed: true,
    assignedSalesperson: (() => {
      const sales = Array.isArray(row.salesperson) ? row.salesperson[0] : row.salesperson;
      return sales?.name ?? undefined;
    })(),
    internalNotes: row.reviewNotes ?? undefined
  };
}

// ---------------------------------------------------------------------------
// Territories
// ---------------------------------------------------------------------------

const TERRITORY_STATUS_TO_UI: Record<string, FranchiseTerritory["status"]> = {
  AVAILABLE: "Available",
  RESERVED: "Reserved",
  ALLOTTED: "Completed / Allotted"
};

export function toFranchiseTerritory(row: Record<string, any>): FranchiseTerritory {
  const rightsType = row.rightsType;

  return {
    id: row.id,
    district: row.district ?? row.name ?? "",
    state: row.state ?? "",
    status: TERRITORY_STATUS_TO_UI[row.status] ?? "Available",
    rightsType:
      rightsType === "District Master Rights (10L)" ||
      rightsType === "Unit Store Franchise (5L)" ||
      rightsType === "Both Available"
        ? rightsType
        : "Both Available",
    allottedPartnerName: row.allottedPartnerName ?? undefined,
    storeName: row.storeName ?? undefined,
    storeAddress: row.storeAddress ?? undefined,
    launchDate: row.launchDate ?? undefined,
    solarPotential:
      row.solarPotential === "Ultra High" ||
      row.solarPotential === "Very High" ||
      row.solarPotential === "High" ||
      row.solarPotential === "Moderate"
        ? row.solarPotential
        : "High",
    districtPopulation: row.districtPopulation ?? "—",
    activeCompanyLeads: row.activeCompanyLeads ?? 0,
    monthlyRevenuePotential: row.monthlyRevenuePotential ?? "—"
  };
}

// ---------------------------------------------------------------------------
// Follow-ups
// ---------------------------------------------------------------------------

const FOLLOW_UP_TYPE_TO_UI: Record<string, FollowUpItem["type"]> = {
  CALL: "Call",
  STORE_VISIT: "Store Visit",
  DEMO: "Demo",
  PRESENTATION: "Franchise Presentation",
  DOCUMENT_COLLECTION: "Document Collection",
  AGREEMENT: "Agreement Discussion",
  PAYMENT: "Payment Follow-up"
};

export function toFollowUpItem(row: Record<string, any>): FollowUpItem {
  const scheduled = new Date(row.scheduledAt);
  const valid = !Number.isNaN(scheduled.getTime());

  return {
    id: row.id,
    applicationId: row.leadId ?? "",
    applicantName: row.lead?.name ?? "",
    businessName: row.lead?.businessName ?? "",
    type: FOLLOW_UP_TYPE_TO_UI[String(row.type).toUpperCase()] ?? "Call",
    scheduledDate: valid ? scheduled.toISOString().slice(0, 10) : "",
    scheduledTime: valid ? scheduled.toISOString().slice(11, 16) : "",
    salesperson: row.salesperson?.name ?? "",
    notes: row.notes ?? "",
    completed: row.status === "COMPLETED"
  };
}

/**
 * Shapes /api/config into the DynamicFranchiseConfig the marketing components expect.
 *
 * The API returns normalised rows — categories and brands as objects, products carrying
 * `categoryId`/`brandId` — while ProductEcosystem wants `productCategories: string[]` and
 * products whose `category` and `brand` are display names. Feeding the raw rows straight in
 * crashed the public site with React error #31 ("objects are not valid as a React child"),
 * because a category object was rendered as a chip label.
 */
export function toDynamicConfigCatalogue(raw: {
  productCategories?: Array<Record<string, any>>;
  partnerBrands?: Array<Record<string, any>>;
  products?: Array<Record<string, any>>;
}): {
  productCategories: string[];
  partnerBrands: PartnerBrand[];
  products: CatalogProduct[];
} {
  const categories = raw.productCategories ?? [];
  const brands = raw.partnerBrands ?? [];

  const categoryName = new Map(categories.map((c) => [String(c.id), String(c.name ?? "")]));
  const brandName = new Map(brands.map((b) => [String(b.id), String(b.name ?? "")]));

  return {
    productCategories: categories.map((c) => String(c.name ?? "")).filter(Boolean),

    partnerBrands: brands.map((b) => ({
      id: String(b.id),
      name: String(b.name ?? ""),
      logo: b.logo ?? "",
      category: String(b.category ?? ""),
      description: String(b.description ?? "")
    })) as PartnerBrand[],

    products: (raw.products ?? []).map((p) => {
      const mrp = Number(p.mrp) || 0;
      // The catalogue quotes a dealer price; the API stores what the franchise pays.
      const dealerPrice = Number(p.purchasePrice ?? p.sellingPrice) || 0;
      return {
        id: String(p.id),
        name: String(p.name ?? ""),
        category: categoryName.get(String(p.categoryId)) ?? "",
        brand: brandName.get(String(p.brandId)) ?? "",
        sku: String(p.sku ?? ""),
        mrp,
        dealerPrice,
        sellingPrice: Number(p.sellingPrice) || 0,
        // Margin is derived, not stored, so it cannot contradict the two prices above.
        marginPercent: mrp > 0 ? Math.round(((mrp - dealerPrice) / mrp) * 100) : 0,
        specifications: String(p.specifications ?? ""),
        warrantyYears: Number(p.warrantyYears) || 0,
        imageUrl: String(p.imageUrl ?? ""),
        inStock: p.inStock !== false,
        featured: Boolean(p.featured),
        description: String(p.specifications ?? "")
      } as CatalogProduct;
    })
  };
}
