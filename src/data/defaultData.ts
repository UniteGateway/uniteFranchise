import { DynamicFranchiseConfig, FranchiseTerritory } from "../types";
import { REQUIRED_DOCUMENT_TYPES } from "../lib/requiredDocuments";

/**
 * Pre-API fallbacks.
 *
 * Both values are initial React state, replaced as soon as /api/config and
 * /api/territories resolve. They exist so the public landing page renders its
 * commercial terms and district list on first paint instead of flashing empty.
 *
 * The sample applications, follow-ups and catalogue products that used to live here
 * were unreferenced fiction and have been removed.
 */

export const defaultDynamicConfig: DynamicFranchiseConfig = {
  franchiseFee: 500000, // Unit Store Franchise Fee (5 Lakhs)
  serviceProfitShare: 20, // Unit Store Service Profit Share (20%)
  billSavingsProfitShare: 30, // Unit Store Power Bill Savings Share (30%)

  // District Master Franchise Rights Settings
  districtFranchiseFee: 1000000, // District Master Franchise Rights Fee (10 Lakhs)
  districtServiceProfitShare: 25, // District Rights Net Profit Share (25%)
  districtBillSavingsProfitShare: 50, // District Power Bill Net Savings Share (50%)
  interTerritorialLeadShare: 12.5, // Inter-territorial business revenue share (12.5%)
  companyLeadRevenueShare: true, // Revenue shared on all company leads in district

  productMarginMin: 6,
  productMarginMax: 10,
  updatedAt: new Date().toISOString(),
  // Empty rather than a sample catalogue: /api/config supplies the real products, and
  // painting invented ones for the first few hundred milliseconds is worse than none.
  products: [],
  // Same reasoning as products: the real brand strip comes from /api/config.
  partnerBrands: [],
  // Empty for the same reason as products and partnerBrands: /api/config is the
  // source of truth, and this list had drifted to 12 categories against the 5 in the
  // database.
  productCategories: [],
  requiredDocuments: [...REQUIRED_DOCUMENT_TYPES],
};

export const defaultFranchiseTerritories: FranchiseTerritory[] = [
  // --- COMPLETED / ALLOTTED FRANCHISES ---
  {
    id: "ter-c1",
    district: "Jaipur Urban District",
    state: "Rajasthan",
    status: "Completed / Allotted",
    rightsType: "District Master Rights (10L)",
    allottedPartnerName: "Manoj Sharma",
    storeName: "Sharma Electricals & Unite Solar Hub",
    storeAddress: "14-A, Tonk Road Main Market, Jaipur",
    launchDate: "15 Jan 2026",
    solarPotential: "Ultra High",
    districtPopulation: "31 Lakhs",
    activeCompanyLeads: 48,
    monthlyRevenuePotential: "₹25–35 Lakhs",
  },
  {
    id: "ter-c2",
    district: "Lucknow Central District",
    state: "Uttar Pradesh",
    status: "Completed / Allotted",
    rightsType: "District Master Rights (10L)",
    allottedPartnerName: "Sanjay Gupta",
    storeName: "Gupta Hardware & Unite Solar Center",
    storeAddress: "Shop No 4, Commercial Complex, Hazratganj, Lucknow",
    launchDate: "20 Dec 2025",
    solarPotential: "Ultra High",
    districtPopulation: "28 Lakhs",
    activeCompanyLeads: 62,
    monthlyRevenuePotential: "₹30–45 Lakhs",
  },
  {
    id: "ter-c3",
    district: "Surat Urban District",
    state: "Gujarat",
    status: "Completed / Allotted",
    rightsType: "Unit Store Franchise (5L)",
    allottedPartnerName: "Ketan Patel",
    storeName: "Patel Power & Unite Solar Store",
    storeAddress: "G-11, Silicon Shoppers, Udhna Main Road, Surat",
    launchDate: "10 Feb 2026",
    solarPotential: "Very High",
    districtPopulation: "45 Lakhs",
    activeCompanyLeads: 55,
    monthlyRevenuePotential: "₹18–28 Lakhs",
  },
  {
    id: "ter-c4",
    district: "Indore District",
    state: "Madhya Pradesh",
    status: "Completed / Allotted",
    rightsType: "District Master Rights (10L)",
    allottedPartnerName: "Vikram Singh",
    storeName: "Malwa Solar & Energy Experience Center",
    storeAddress: "AB Road, Opposite C21 Mall, Indore",
    launchDate: "05 Nov 2025",
    solarPotential: "Very High",
    districtPopulation: "22 Lakhs",
    activeCompanyLeads: 39,
    monthlyRevenuePotential: "₹22–32 Lakhs",
  },
  {
    id: "ter-c5",
    district: "Ludhiana District",
    state: "Punjab",
    status: "Completed / Allotted",
    rightsType: "Unit Store Franchise (5L)",
    allottedPartnerName: "Gurpreet Singh",
    storeName: "Punjab Clean Power Store",
    storeAddress: "Ferozepur Road, Ludhiana",
    launchDate: "01 Feb 2026",
    solarPotential: "High",
    districtPopulation: "17 Lakhs",
    activeCompanyLeads: 28,
    monthlyRevenuePotential: "₹15–25 Lakhs",
  },
  {
    id: "ter-c6",
    district: "Pune Urban District",
    state: "Maharashtra",
    status: "Completed / Allotted",
    rightsType: "District Master Rights (10L)",
    allottedPartnerName: "Nitin Deshmukh",
    storeName: "Sahyadri Unite Solar Experience Center",
    storeAddress: "FC Road, Shivajinagar, Pune",
    launchDate: "18 Oct 2025",
    solarPotential: "Ultra High",
    districtPopulation: "38 Lakhs",
    activeCompanyLeads: 74,
    monthlyRevenuePotential: "₹35–50 Lakhs",
  },

  // --- AVAILABLE FRANCHISE TERRITORIES (OPEN FOR ALLOTMENT) ---
  {
    id: "ter-a1",
    district: "Kota Industrial District",
    state: "Rajasthan",
    status: "Available",
    rightsType: "Both Available",
    solarPotential: "Ultra High",
    districtPopulation: "19 Lakhs",
    activeCompanyLeads: 42,
    monthlyRevenuePotential: "₹20–30 Lakhs",
  },
  {
    id: "ter-a2",
    district: "Jodhpur Sun-City District",
    state: "Rajasthan",
    status: "Available",
    rightsType: "District Master Rights (10L)",
    solarPotential: "Ultra High",
    districtPopulation: "24 Lakhs",
    activeCompanyLeads: 65,
    monthlyRevenuePotential: "₹25–40 Lakhs",
  },
  {
    id: "ter-a3",
    district: "Kanpur Nagar Commercial Zone",
    state: "Uttar Pradesh",
    status: "Available",
    rightsType: "District Master Rights (10L)",
    solarPotential: "Very High",
    districtPopulation: "45 Lakhs",
    activeCompanyLeads: 58,
    monthlyRevenuePotential: "₹30–45 Lakhs",
  },
  {
    id: "ter-a4",
    district: "Varanasi Smart City District",
    state: "Uttar Pradesh",
    status: "Available",
    rightsType: "Both Available",
    solarPotential: "Very High",
    districtPopulation: "36 Lakhs",
    activeCompanyLeads: 35,
    monthlyRevenuePotential: "₹18–28 Lakhs",
  },
  {
    id: "ter-a5",
    district: "Vadodara Industrial Corridor",
    state: "Gujarat",
    status: "Available",
    rightsType: "District Master Rights (10L)",
    solarPotential: "Ultra High",
    districtPopulation: "21 Lakhs",
    activeCompanyLeads: 49,
    monthlyRevenuePotential: "₹25–38 Lakhs",
  },
  {
    id: "ter-a6",
    district: "Ahmedabad Commercial District",
    state: "Gujarat",
    status: "Available",
    rightsType: "District Master Rights (10L)",
    solarPotential: "Ultra High",
    districtPopulation: "55 Lakhs",
    activeCompanyLeads: 78,
    monthlyRevenuePotential: "₹40–60 Lakhs",
  },
  {
    id: "ter-a7",
    district: "Bhopal Capital District",
    state: "Madhya Pradesh",
    status: "Available",
    rightsType: "Both Available",
    solarPotential: "High",
    districtPopulation: "23 Lakhs",
    activeCompanyLeads: 32,
    monthlyRevenuePotential: "₹18–26 Lakhs",
  },
  {
    id: "ter-a8",
    district: "Nagpur Vidarbha Hub",
    state: "Maharashtra",
    status: "Available",
    rightsType: "District Master Rights (10L)",
    solarPotential: "Ultra High",
    districtPopulation: "25 Lakhs",
    activeCompanyLeads: 51,
    monthlyRevenuePotential: "₹25–35 Lakhs",
  },
  {
    id: "ter-a9",
    district: "Nashik Agri-Solar Belt",
    state: "Maharashtra",
    status: "Available",
    rightsType: "Both Available",
    solarPotential: "Very High",
    districtPopulation: "20 Lakhs",
    activeCompanyLeads: 40,
    monthlyRevenuePotential: "₹20–30 Lakhs",
  },
  {
    id: "ter-a10",
    district: "Coimbatore Industrial Hub",
    state: "Tamil Nadu",
    status: "Available",
    rightsType: "District Master Rights (10L)",
    solarPotential: "Ultra High",
    districtPopulation: "34 Lakhs",
    activeCompanyLeads: 60,
    monthlyRevenuePotential: "₹30–50 Lakhs",
  },
  {
    id: "ter-a11",
    district: "Mysuru District Zone",
    state: "Karnataka",
    status: "Available",
    rightsType: "Both Available",
    solarPotential: "High",
    districtPopulation: "18 Lakhs",
    activeCompanyLeads: 38,
    monthlyRevenuePotential: "₹18–25 Lakhs",
  },
  {
    id: "ter-a12",
    district: "Gurugram & Faridabad NCR Belt",
    state: "Haryana",
    status: "Available",
    rightsType: "District Master Rights (10L)",
    solarPotential: "Ultra High",
    districtPopulation: "30 Lakhs",
    activeCompanyLeads: 85,
    monthlyRevenuePotential: "₹45–70 Lakhs",
  },
];
