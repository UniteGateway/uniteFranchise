export type BusinessType =
  | "Electrical Store"
  | "Electrical Dealer"
  | "Hardware Store"
  | "Inverter Dealer"
  | "Battery Dealer"
  | "Pump Dealer"
  | "Building Material Dealer"
  | "Appliance Dealer"
  | "Industrial Electrical Supplier"
  | "Existing Solar Dealer"
  | "Contractor"
  | "Other Local Business";

export type InvestmentRange =
  | "₹5–10 Lakhs"
  | "₹10–25 Lakhs"
  | "₹25–50 Lakhs"
  | "₹50 Lakhs–₹1 Crore"
  | "₹1 Crore+";

export type PipelineStatus =
  | "New Lead"
  | "Contacted"
  | "Site Visit"
  | "Application Started"
  | "Application Submitted"
  | "Under Evaluation"
  | "Approved"
  | "Agreement"
  | "Payment Pending"
  | "Franchise Activated"
  | "Store Launched";

export interface PhotoSlot {
  id: string;
  title: string;
  required: boolean;
  dataUrl?: string;
  timestamp?: string;
  locationTag?: string;
}

export interface ApplicantProfile {
  fullName: string;
  mobileNumber: string;
  whatsAppNumber: string;
  email: string;
  dateOfBirth: string;
  residentialAddress: string;
  city: string;
  state: string;
  pinCode: string;
  mobileVerified: boolean;
}

export interface BusinessDetails {
  businessName: string;
  businessType: BusinessType;
  yearsInBusiness: string;
  annualTurnoverRange: string;
  gstAvailable: boolean;
  gstNumber?: string;
  panAvailable: boolean;
  panNumber?: string;
  existingDealerships: string;
  numberOfEmployees: string;
  customerBaseEstimate: string;
}

export interface StoreDetails {
  storeAddress: string;
  storeAreaSqFt: number;
  ownershipType: "Owned" | "Rented" | "Leased";
  frontageFt: number;
  storageAreaSqFt: number;
  parkingAvailable: boolean;
  numberOfFloors: number;
  googleMapsUrl?: string;
  latitude?: number;
  longitude?: number;
  locationAddressTag?: string;
}

export interface PhotoCollection {
  applicantPhoto?: PhotoSlot;
  frontElevation?: PhotoSlot;
  storeInterior?: PhotoSlot;
  signboard?: PhotoSlot;
  productDisplay?: PhotoSlot;
  storageArea?: PhotoSlot;
  surroundingLocation?: PhotoSlot;
}

export interface InvestmentDetails {
  investmentRange: InvestmentRange;
  franchiseFeeReadiness: boolean;
  workingCapitalAvailable: string;
  expectedMonthlyInvestment: string;
  financingRequired: boolean;
  loanAssistanceRequested: boolean;
}

export interface BusinessPotentialInfo {
  monthlyCustomersServed: "Below 50" | "50–100" | "100–250" | "250–500" | "500+";
  sellsElectricalProducts: boolean;
  hasSalesStaff: boolean;
  hasInstallationTechnicians: boolean;
  hasDeliveryVehicle: boolean;
  hasSolarExperience: boolean;
}

export interface FranchiseTerritoryInfo {
  preferredCity: string;
  district: string;
  pinCode: string;
  preferredTerritoryArea: string;
  nearbyTowns: string;
  existingUniteFranchiseKnown: boolean;
}

export interface SalesAssessment {
  leadSource: string;
  salespersonName: string;
  territoryName: string;
  siteVisitDate: string;
  locationQualityScore: number; // 0-20
  businessQualityScore: number; // 0-20
  investmentCapabilityScore: number; // 0-20
  customerNetworkScore: number; // 0-15
  infrastructureScore: number; // 0-10
  solarPotentialScore: number; // 0-15
  competitionDetails: string;
  recommendedFranchiseLevel: "Standard Partner" | "Master Franchise" | "Express Dealer";
  salespersonRemarks: string;
  totalScore: number; // Auto calculated out of 100
}

export interface FollowUpItem {
  id: string;
  applicationId: string;
  applicantName: string;
  businessName: string;
  type: "Call" | "Store Visit" | "Demo" | "Franchise Presentation" | "Document Collection" | "Agreement Discussion" | "Payment Follow-up";
  scheduledDate: string;
  scheduledTime: string;
  salesperson: string;
  notes: string;
  completed: boolean;
}

export interface FranchiseApplication {
  id: string; // US-FR-XXXXXX
  createdAt: string;
  updatedAt: string;
  status: PipelineStatus;
  
  applicant: ApplicantProfile;
  business: BusinessDetails;
  store: StoreDetails;
  photos: PhotoCollection;
  investment: InvestmentDetails;
  potential: BusinessPotentialInfo;
  territory: FranchiseTerritoryInfo;
  salesAssessment?: SalesAssessment;
  
  termsAgreed: boolean;
  assignedSalesperson?: string;
  internalNotes?: string;
}

export interface PartnerBrand {
  id: string;
  name: string;
  logo: string;
  category: string;
  description?: string;
}

export interface CatalogProduct {
  id: string;
  name: string;
  category: string;
  brand: string;
  sku: string;
  mrp: number; // MRP in INR
  dealerPrice: number; // Franchise Wholesale Price in INR
  marginPercent: number; // Franchise Profit Margin %
  specifications: string;
  warrantyYears: number;
  imageUrl: string;
  inStock: boolean;
  featured: boolean;
  description: string;
  updatedAt?: string;
}

export interface DynamicFranchiseConfig {
  franchiseFee: number; // Unit Store Fee (5 Lakhs)
  serviceProfitShare: number; // Commercial Installation Profit Share (e.g. 20%)
  billSavingsProfitShare?: number; // Power Bill Net Savings Share (e.g. 30%)
  
  // District Master Franchise Rights
  districtFranchiseFee: number; // District Rights Fee (10 Lakhs)
  districtServiceProfitShare: number; // District Service Profit Share (25%)
  districtBillSavingsProfitShare: number; // District Power Bill Share (50%)
  interTerritorialLeadShare: number; // Inter-territorial business share (12.5%)
  companyLeadRevenueShare: boolean; // Revenue shared on company leads
  
  productMarginMin: number;
  productMarginMax: number;
  partnerBrands: PartnerBrand[];
  productCategories: string[];
  requiredDocuments: string[];
  products?: CatalogProduct[];
  updatedAt: string;
}

export interface FranchiseTerritory {
  id: string;
  district: string;
  state: string;
  status: "Available" | "Completed / Allotted" | "Reserved";
  rightsType: "District Master Rights (10L)" | "Unit Store Franchise (5L)" | "Both Available";
  allottedPartnerName?: string;
  storeName?: string;
  storeAddress?: string;
  launchDate?: string;
  solarPotential: "Ultra High" | "Very High" | "High" | "Moderate";
  districtPopulation: string;
  activeCompanyLeads: number;
  monthlyRevenuePotential: string;
}

export type ViewMode = "presentation" | "benefits" | "calculator" | "branding" | "products" | "territories" | "apply" | "crm" | "admin";

export type UserRole = "sales" | "partner" | "admin";
