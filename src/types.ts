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
  | "Store Launched"
  | "Rejected";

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
  /** Available territory chosen on the public form; used at activation. */
  territoryId?: string;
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
  sellingPrice?: number; // Optional selling price in INR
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

export type ViewMode =
  | "presentation"
  | "benefits"
  | "calculator"
  | "branding"
  | "products"
  | "territories"
  | "apply"
  | "crm"
  | "admin"
  | "users"
  | "pilot"
  | "enterprise"
  | "partner_app"
  | "customer_app"
  | "ecosystem_marketplace"
  | "ai_engine"
  | "national_network"
  | "unite_energy"
  | "unite_global"
  | "success";

export type UserRole = "sales" | "partner" | "admin";

export type PilotRole =
  | "SALES_EXECUTIVE"
  | "SALES_MANAGER"
  | "FRANCHISE_REVIEWER"
  | "FINANCE"
  | "FRANCHISE_PARTNER"
  | "SUPER_ADMIN";

export interface PilotIssue {
  id: string;
  issue: string;
  category: "UI" | "UX" | "BUSINESS" | "SECURITY" | "PAYMENT" | "GST" | "CRM" | "TECHNICAL" | "DATA" | "PERFORMANCE" | "TRAINING";
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  user: string;
  module: string;
  description: string;
  createdAt: string;
  assignedTo: string;
  status: "OPEN" | "IN_REVIEW" | "RESOLVED" | "VERIFIED";
  resolution?: string;
  retest?: string;
}

export interface PilotFeedback {
  id: string;
  userName: string;
  userRole: string;
  applicationEaseRating: number; // 1-5
  onboardingRating: number; // 1-5
  presentationRating: number; // 1-5
  supportRating: number; // 1-5
  comments: string;
  timestamp: string;
}

export interface FieldSalesFeedback {
  id: string;
  salesperson: string;
  mostUsefulScreen: string;
  customerHesitationPoint: string;
  difficultInfo: string;
  screenTookTooLong: string;
  internetConnectivityProblem: boolean;
  understoodFranchiseFee: boolean;
  understoodServiceProfitShare: boolean;
  understoodProductMargins: boolean;
  improvementSuggestions: string;
  timestamp: string;
}

export interface InstallationJob {
  id: string;
  projectId: string;
  customerName: string;
  customerPhone: string;
  franchiseId: string;
  siteAddress: string;
  systemCapacityKw: number;
  installer: string;
  scheduledDate: string;
  status: "SCHEDULED" | "ASSIGNED" | "IN_PROGRESS" | "COMPLETED" | "VERIFICATION" | "CLOSED";
  beforePhotos: string[];
  equipmentPhotos: string[];
  completionPhotos: string[];
  customerConfirmation: boolean;
  technicalChecklist: boolean;
  notes: string;
  completedAt?: string;
}

export interface SolarQuotation {
  id: string;
  quotationNumber: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  customerType: "RESIDENTIAL" | "COMMERCIAL" | "INDUSTRIAL" | "INSTITUTIONAL" | "GOVERNMENT";
  systemCapacityKw: number;
  modules: string;
  inverter: string;
  structure: string;
  estimatedAnnualKwh: number;
  grossAmount: number;
  applicableSubsidy: number;
  netPayable: number;
  gstAmount: number;
  paymentSchedule: string;
  status: "DRAFT" | "SENT" | "ACCEPTED" | "ORDER_PLACED" | "REJECTED";
  validUntil: string;
  createdAt: string;
}

export interface CustomerRecord {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  customerType: "RESIDENTIAL" | "COMMERCIAL" | "INDUSTRIAL" | "INSTITUTIONAL" | "GOVERNMENT";
  monthlyBill: number;
  sanctionedLoadKw: number;
  solarInterest: string;
  roofAreaSqFt: number;
  shadowFreeSqFt: number;
  roofType: "RCC Flat" | "Metal Tin Shed" | "Tiled Slanted" | "Ground Mount";
  surveyCompleted: boolean;
  quotationId?: string;
  orderStatus?: "NONE" | "QUOTED" | "ACCEPTED" | "ORDERED" | "INSTALLING" | "COMMISSIONED";
  franchiseId: string;
  createdAt: string;
}

export interface FinancialReconciliationRecord {
  id: string;
  applicationId: string;
  applicantName: string;
  franchiseFee: number;
  paymentId: string;
  paymentStatus: "INITIATED" | "SUCCESS" | "VERIFIED" | "FAILED";
  paymentGateway: "RAZORPAY" | "CASHFREE" | "PAYU" | "NEFT_RTGS";
  invoiceNumber: string;
  gstAmount: number;
  accountingSyncId: string;
  accountingStatus: "SYNCED" | "PENDING";
  reconciled: boolean;
}

export interface PilotTargets {
  leadsTarget: number;
  applicationsTarget: number;
  approvedTarget: number;
  paidTarget: number;
  activatedTarget: number;
  firstCustomerTarget: number;
  firstOrderTarget: number;
}

// ============================================================================
// PHASE 3: ENTERPRISE BUSINESS OPERATING SYSTEM INTERFACES
// ============================================================================

export interface Franchise360Profile {
  id: string;
  partnerName: string;
  businessName: string;
  mobile: string;
  email: string;
  franchiseType: "UNIT_5L" | "DISTRICT_10L";
  territory: string;
  district: string;
  state: string;
  pinCode: string;
  status: "ACTIVE" | "PENDING_ONBOARDING" | "PROBATION" | "SUSPENDED";
  franchiseFeePaid: number;
  activationDate: string;
  storeAreaSqFt: number;
  storeBrandingStatus: "COMPLETED" | "IN_PROGRESS" | "PENDING";
  trainingProgressPct: number;
  salesScorecard: {
    totalLeads: number;
    activeOpportunities: number;
    quotationsGenerated: number;
    ordersWon: number;
    totalRevenueInr: number;
    conversionRatePct: number;
  };
  operationsScorecard: {
    activeProjects: number;
    commissionedProjects: number;
    totalInstalledKw: number;
    avgInstallDays: number;
    customerSatisfactionRating: number;
  };
  complianceScorecard: {
    kycVerified: boolean;
    agreementSigned: boolean;
    msmeCertIssued: boolean;
    brandSignboardVerified: boolean;
    overallScorePct: number;
  };
  assignedWarehouse: string;
  currentStockValueInr: number;
  netProfitShareEarnedInr: number;
  openSupportTickets: number;
}

export interface TerritoryHierarchyNode {
  id: string;
  country: string;
  state: string;
  region: string;
  district: string;
  city: string;
  pinCode: string;
  status: "AVAILABLE" | "RESERVED" | "ALLOCATED";
  assignedFranchiseId?: string;
  assignedPartnerName?: string;
  solarIrradiationKwhM2: number;
  estimatedRooftopPotentialMw: number;
  leadDensity: number;
  activeSolarProjects: number;
  marketPotentialRank: "TIER_1_ULTRA" | "TIER_2_HIGH" | "TIER_3_MEDIUM" | "EMERGING";
}

export interface OpportunityRecord {
  id: string;
  opportunityName: string;
  leadId: string;
  customerName: string;
  customerPhone: string;
  customerType: "RESIDENTIAL" | "COMMERCIAL" | "INDUSTRIAL" | "INSTITUTIONAL";
  franchiseId: string;
  salesExecutive: string;
  territory: string;
  capacityKw: number;
  stage: "NEW_LEAD" | "CONTACTED" | "QUALIFIED" | "SITE_VISIT" | "OPPORTUNITY" | "PROPOSAL" | "NEGOTIATION" | "WON" | "LOST";
  expectedValueInr: number;
  closeProbabilityPct: number;
  weightedValueInr: number;
  expectedCloseDate: string;
  nextAction: string;
  nextActionDate: string;
}

export interface Customer360Profile {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pinCode: string;
  customerType: "RESIDENTIAL" | "COMMERCIAL" | "INDUSTRIAL" | "INSTITUTIONAL" | "GOVERNMENT";
  sanctionedLoadKw: number;
  monthlyBillInr: number;
  discomName: string;
  consumerNumber: string;
  franchiseId: string;
  franchiseName: string;
  assignedProjectIds: string[];
  totalInstalledKw: number;
  totalSpentInr: number;
  amcActive: boolean;
  amcExpiryDate?: string;
  inverterSerialNumbers: string[];
  moduleBatchNumbers: string[];
  warrantyStatus: "ACTIVE" | "EXPIRING_SOON" | "EXPIRED";
  documentsCount: number;
  openTicketsCount: number;
  lastInteractionDate: string;
  surveyData?: {
    roofAreaSqFt: number;
    shadowFreeSqFt: number;
    roofType: string;
    surveyDate: string;
  };
}

export interface SolarProject12Stage {
  id: string;
  projectId: string;
  customerId: string;
  customerName: string;
  franchiseId: string;
  territory: string;
  systemCapacityKw: number;
  projectType: "RESIDENTIAL_ROOFTOP" | "COMMERCIAL_C_AND_I" | "INSTITUTIONAL" | "GROUND_MOUNT";
  currentStage:
    | "1_LEAD"
    | "2_SITE_SURVEY"
    | "3_DESIGN"
    | "4_PROPOSAL"
    | "5_QUOTATION"
    | "6_ORDER"
    | "7_PROCUREMENT"
    | "8_INSTALLATION"
    | "9_TESTING"
    | "10_COMMISSIONING"
    | "11_HANDOVER"
    | "12_AMC";
  stageProgressPct: number;
  discomSubsidyApplied: boolean;
  pmSuryaGharSubsidyInr: number;
  grossContractValueInr: number;
  netPayableInr: number;
  installerTeam: string;
  inverterModel: string;
  inverterSerialNo: string;
  moduleDetails: string;
  bomGenerated: boolean;
  scheduledCommissionDate: string;
  actualCommissionDate?: string;
  documentChecklist: {
    electricityBill: boolean;
    sitePhotos: boolean;
    bomApproved: boolean;
    discomApproval: boolean;
    netMeterInstalled: boolean;
    commissioningReport: boolean;
    handoverSigned: boolean;
  };
}

export interface BillOfMaterialsItem {
  id: string;
  category: "MODULES" | "INVERTER" | "STRUCTURE" | "DC_CABLE" | "AC_CABLE" | "MC4" | "DCDB_ACDB" | "EARTHING" | "LIGHTNING_ARRESTER" | "ACCESSORIES";
  itemDescription: string;
  makeModel: string;
  specifications: string;
  quantity: number;
  unit: string;
  unitRateInr: number;
  taxRatePct: number;
  totalCostInr: number;
  stockStatus: "AVAILABLE_CENTRAL" | "AVAILABLE_FRANCHISE" | "ALLOCATED" | "PO_REQUIRED";
}

export interface EnterpriseInventoryItem {
  id: string;
  sku: string;
  productName: string;
  category: "SOLAR_PANELS" | "INVERTERS" | "BATTERIES" | "STRUCTURES" | "BOS_ELECTRICAL" | "HEAT_PUMPS";
  brand: string;
  model: string;
  specs: string;
  hsnCode: string;
  warehouseLocation: "CENTRAL_JAIPUR" | "REGIONAL_PUNE" | "REGIONAL_INDORE" | "FRANCHISE_STORE" | "PROJECT_SITE" | "IN_TRANSIT";
  franchiseStoreId?: string;
  status: "AVAILABLE" | "RESERVED" | "ALLOCATED" | "IN_TRANSIT" | "DAMAGED" | "RETURNED" | "INSTALLED";
  quantity: number;
  reorderLevel: number;
  unitCostInr: number;
  mrpInr: number;
  partnerPriceInr: number;
  trackedSerialNumbers: string[];
}

export interface SerialNumberRecord {
  serialNumber: string;
  sku: string;
  productName: string;
  brand: string;
  purchaseOrderId: string;
  warehouseLocation: string;
  franchiseId?: string;
  customerId?: string;
  customerName?: string;
  projectId?: string;
  installationDate?: string;
  warrantyStart?: string;
  warrantyEnd?: string;
  warrantyStatus: "ACTIVE" | "EXPIRED" | "CLAIM_UNDERWAY";
}

export interface Supplier360Profile {
  id: string;
  supplierName: string;
  contactPerson: string;
  phone: string;
  email: string;
  city: string;
  gstin: string;
  categoriesSupplied: string[];
  paymentTermsDays: number;
  leadTimeDays: number;
  qualityRatingStars: number;
  totalOrdersValueInr: number;
  outstandingPayableInr: number;
  status: "ACTIVE" | "APPROVED" | "BLOCKED";
}

export interface PurchaseOrderRecord {
  id: string;
  poNumber: string;
  supplierId: string;
  supplierName: string;
  deliveryWarehouse: string;
  itemsCount: number;
  taxableAmountInr: number;
  gstAmountInr: number;
  totalAmountInr: number;
  status: "DRAFT" | "PENDING_APPROVAL" | "APPROVED" | "SENT" | "PARTIALLY_RECEIVED" | "RECEIVED" | "CANCELLED";
  paymentTerms: string;
  expectedDeliveryDate: string;
  createdAt: string;
}

export interface FranchiseProfitShareRecord {
  id: string;
  serviceId: string;
  serviceType: "COMMERCIAL_ROOFTOP_EPC" | "MW_GROUND_MOUNT" | "ANNUAL_MAINTENANCE" | "REPOWERING";
  projectName: string;
  franchiseId: string;
  franchiseName: string;
  projectGrossRevenueInr: number;
  directCostsInr: number;
  eligibleNetProfitInr: number;
  applicableSharePct: number; // e.g. 20%
  franchiseShareEarnedInr: number;
  uniteSolarShareInr: number;
  payoutStatus: "CALCULATED" | "APPROVED" | "DISBURSED";
  disbursementRef?: string;
  calculatedAt: string;
}

export interface EnterpriseSupportTicket {
  id: string;
  ticketNumber: string;
  category: "CUSTOMER_CARE" | "TECHNICAL_SITE" | "INSTALLATION_GRID" | "PRODUCT_WARRANTY" | "STOCK_DISPATCH" | "CRM_SYSTEM" | "BILLING_GST";
  priority: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  customerOrPartnerName: string;
  phone: string;
  franchiseId?: string;
  subject: string;
  description: string;
  slaTargetHours: number; // e.g. 2h, 8h, 24h, 72h
  timeElapsedHours: number;
  slaBreached: boolean;
  assignedTeam: "UNITE_SOLAR_HQ_CARE" | "FIELD_ENGINEERING" | "WARRANTY_DESK" | "DISPATCH_LOGISTICS";
  status: "OPEN" | "IN_PROGRESS" | "ESCALATED" | "RESOLVED" | "CLOSED";
  customerRating?: number; // 1-5
  createdAt: string;
  resolvedAt?: string;
}

export interface AcademyTrainingModule {
  id: string;
  moduleCode: string;
  title: string;
  category: "ORIENTATION" | "SOLAR_FUNDAMENTALS" | "PRODUCT_ECOSYSTEM" | "SALES_COMMERCIAL" | "CRM_TECH" | "INSTALLATION_ENGINEERING" | "CUSTOMER_CARE" | "DIGITAL_MARKETING";
  durationMinutes: number;
  lessonCount: number;
  assessmentPassScorePct: number;
  certificateEligible: boolean;
  iconName: string;
  activeEnrolledCount: number;
  completionRatePct: number;
}

export interface MarketingCollateralItem {
  id: string;
  title: string;
  category: "BROCHURE" | "FLYER" | "STORE_SIGNBOARD" | "SOCIAL_CREATIVE" | "PRESENTATION_DECK" | "VIDEO_AD" | "SUBSIDY_CALCULATOR_SHEET";
  language: "ENGLISH" | "HINDI" | "REGIONAL";
  fileFormat: "PDF" | "CDR_PRINT" | "PNG" | "MP4";
  fileSizeBytes: string;
  downloadCount: number;
  previewUrl: string;
  tag: string;
}

export interface EnterpriseMarketingCampaign {
  id: string;
  campaignName: string;
  channel: "DIGITAL_META_GOOGLE" | "REGIONAL_NEWSPAPER" | "EXHIBITION_EXPO" | "DEALER_MEET" | "RADIO_FM";
  targetStateDistrict: string;
  budgetInr: number;
  spentInr: number;
  leadsGenerated: number;
  franchiseApplicationsClosed: number;
  solarProjectsWonInr: number;
  roiMultiplier: number;
  status: "ACTIVE" | "SCHEDULED" | "COMPLETED";
  startDate: string;
  endDate: string;
}

export interface EnterpriseFeatureFlags {
  ADVANCED_CRM: boolean;
  ADVANCED_STOCK: boolean;
  PROCUREMENT: boolean;
  WARRANTY: boolean;
  PARTNER_APP: boolean;
  BI: boolean;
  AI_ASSISTANT: boolean;
  WHATSAPP_AUTOMATION: boolean;
  ADVANCED_FINANCE: boolean;
  ERP_SYNC: boolean;
  AI_SALES_ASSISTANT: boolean;
  AI_SOLAR_ENGINEER: boolean;
  AI_INVENTORY_FORECAST: boolean;
  AI_TERRITORY_INTELLIGENCE: boolean;
  AI_CUSTOMER_SUPPORT: boolean;
  AI_GOVERNANCE: boolean;
  PARTNER_APP_LIVE: boolean;
  CUSTOMER_APP_LIVE: boolean;
  ENERGY_MARKETPLACE: boolean;
  CUSTOMER_FINANCING: boolean;
  DIGITAL_DOCUMENTS: boolean;
  E_SIGNATURE: boolean;
  NATIONAL_MAPS: boolean;
  API_ECOSYSTEM: boolean;
  WEBHOOKS: boolean;
  MULTI_LANGUAGE: boolean;
}

export type IntegrationStatusType =
  | "CONNECTED"
  | "SANDBOX"
  | "CONFIGURED"
  | "NOT_CONNECTED"
  | "ERROR"
  | "DISABLED";

export type SupportedLanguage = "en" | "hi" | "te" | "ta" | "kn" | "mr";

// PARTNER APP TYPES
export interface PartnerLead {
  id: string;
  customerName: string;
  mobile: string;
  city: string;
  state: string;
  source: "DIRECT_STORE" | "META_AD" | "WEBSITE" | "REFERRAL";
  systemCapacityInterest: string;
  budgetInr: number;
  stage: "NEW" | "CONTACTED" | "SURVEY_SCHEDULED" | "PROPOSAL_SENT" | "NEGOTIATION" | "WON" | "LOST";
  createdDate: string;
  lastContactDate: string;
  aiRecommendedNextAction: string;
  aiSuggestedChannel: "WHATSAPP" | "CALL" | "SITE_VISIT" | "EMAIL";
  followUpDueDate: string;
  assignedExecutive: string;
}

export interface PartnerQuotationItem {
  id: string;
  quotationNumber: string;
  customerName: string;
  customerMobile: string;
  customerAddress: string;
  systemCapacityKw: number;
  panelModel: string;
  panelQty: number;
  inverterModel: string;
  inverterQty: number;
  structureType: string;
  installationCostInr: number;
  equipmentCostInr: number;
  gst18Inr: number;
  subtotalInr: number;
  pmSuryaGharSubsidyInr: number;
  netPayableInr: number;
  status: "DRAFT" | "SENT_TO_CUSTOMER" | "ACCEPTED" | "REVISED" | "EXPIRED";
  createdDate: string;
  validUntil: string;
  financingOptionIncluded: boolean;
}

export interface PartnerDashboardSummary {
  franchiseId: string;
  partnerName: string;
  storeName: string;
  tier: "UNIT_STORE" | "DISTRICT_MASTER";
  territory: string;
  activeLeadsCount: number;
  wonCustomersCount: number;
  activeQuotationsCount: number;
  runningProjectsCount: number;
  totalRevenueInr: number;
  earnedProfitShareInr: number;
  monthlyTargetRevenueInr: number;
  targetAchievementPct: number;
  nationalSalesRank: number;
  totalFranchisesInRegion: number;
  localStockValuationInr: number;
  lowStockItemsCount: number;
  openServiceTicketsCount: number;
  csatRating: number;
}

// CUSTOMER APP TYPES
export interface CustomerPortalProfile {
  id: string;
  customerName: string;
  mobile: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pinCode: string;
  discomName: string;
  consumerKNumber: string;
  sanctionedLoadKw: number;
  allocatedFranchiseStore: string;
  franchiseMobile: string;
}

export interface CustomerSolarTelemetry {
  systemCapacityKw: number;
  installationDate: string;
  gridCommissionDate: string;
  inverterBrand: string;
  inverterSerialNumber: string;
  panelBrand: string;
  panelCount: number;
  telemetryMode: "LIVE_CONNECTED" | "ESTIMATED_UNAVAILABLE";
  isOnline: boolean;
  lastUpdated: string;
  liveCurrentKw: number;
  todayGenerationKwh: number;
  monthlyGenerationKwh: number;
  lifetimeGenerationKwh: number;
  lifetimeCo2AvoidedKg: number;
  lifetimeSavingsInr: number;
  systemStatus: "OPTIMAL" | "ATTENTION_REQUIRED" | "OFFLINE" | "ESTIMATING";
  activeAlerts: string[];
}

export interface CustomerPaymentLedgerItem {
  id: string;
  invoiceNumber: string;
  milestoneTitle: string;
  amountInr: number;
  taxGstInr: number;
  totalAmountInr: number;
  paidAmountInr: number;
  pendingAmountInr: number;
  paymentStatus: "PAID" | "PARTIALLY_PAID" | "PENDING_DUE" | "OVERDUE";
  dueDate: string;
  paidDate?: string;
  paymentMode?: "UPI" | "NET_BANKING" | "NEFT_RTGS" | "CHEQUE";
  transactionRef?: string;
  invoicePdfUrl: string;
  receiptPdfUrl?: string;
}

export interface CustomerDocumentRecord {
  id: string;
  title: string;
  documentCategory: "QUOTATION" | "SALES_AGREEMENT" | "TAX_INVOICE" | "WARRANTY_CERTIFICATE" | "NET_METER_APPROVAL" | "HANDOVER_CERTIFICATE" | "SUBSIDY_DISBURSEMENT";
  fileName: string;
  fileSizeBytes: string;
  version: string;
  uploadDate: string;
  eSignStatus: "SIGNED" | "AWAITING_SIGNATURE" | "NOT_APPLICABLE";
  verifiedByHq: boolean;
  downloadUrl: string;
}

export interface CustomerServiceTicketItem {
  id: string;
  ticketNumber: string;
  category: "GENERATION_DROP" | "INVERTER_FAULT" | "PHYSICAL_CLEANING" | "GRID_METER_ISSUE" | "AMC_ROUTINE_CHECK" | "BILLING_QUERY";
  priority: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  status: "OPEN" | "ENGINEER_ASSIGNED" | "ON_SITE_INSPECTION" | "RESOLVED" | "CLOSED";
  subject: string;
  description: string;
  createdDate: string;
  assignedEngineerName: string;
  assignedEngineerMobile: string;
  scheduledVisitDate: string;
  resolutionRemarks?: string;
  resolvedDate?: string;
}

// AI ENGINE & GOVERNANCE TYPES
export interface KnowledgeArticle {
  id: string;
  title: string;
  category: "PRODUCTS" | "INSTALLATION" | "FRANCHISE" | "SALES" | "CUSTOMER_CARE" | "TECHNICAL" | "FINANCE" | "GST" | "WARRANTY" | "POLICIES";
  version: string;
  status: "DRAFT" | "PENDING_APPROVAL" | "APPROVED" | "ARCHIVED";
  approvedBy: string;
  approvedDate: string;
  summary: string;
  content: string;
  tags: string[];
}

export interface AIGovernanceLogItem {
  id: string;
  featureName: string;
  aiModel: string;
  promptVersion: string;
  requestedByRole: string;
  requestedByUserId: string;
  timestamp: string;
  dataScopeApproved: boolean;
  tokensConsumed: number;
  estimatedCostInr: number;
  humanApprovalRequired: boolean;
  humanApprovalStatus: "APPROVED" | "REJECTED" | "NOT_REQUIRED" | "PENDING";
  safetyStatus: "SAFE" | "RESTRICTED_BLOCKED";
  outputSnippet: string;
}

export interface AISolarDesignRecommendation {
  capacityKw: number;
  panelModelRecommended: string;
  panelCount: number;
  inverterModelRecommended: string;
  structureRecommendation: string;
  roofAreaRequiredSqFt: number;
  monthlyAverageGenerationKwh: number;
  monthlyAverageSavingsInr: number;
  annualReturnOnInvestmentPct: number;
  simplePaybackYears: number;
  totalSystemCostInr: number;
  pmSuryaGharSubsidyInr: number;
  netPayableAfterSubsidyInr: number;
  disclaimer: string;
  preliminaryBomList: {
    component: string;
    specification: string;
    qty: number;
    unit: string;
    unitRateInr: number;
  }[];
}

export interface AITerritoryExpansionNode {
  id: string;
  state: string;
  district: string;
  expansionScore: number;
  solarIrradiationDni: number;
  leadDensityLevel: "VERY_HIGH" | "HIGH" | "MODERATE" | "EMERGING";
  franchiseCoverage: "UNSERVED" | "PARTIALLY_SERVED" | "SATURATED";
  commercialDemandFactor: number;
  estimatedRooftopPotentialMw: number;
  keyDrivers: string[];
  recommendedAction: string;
}

export interface AIInventoryForecastNode {
  id: string;
  sku: string;
  productName: string;
  category: "SOLAR_PANELS" | "INVERTERS" | "STRUCTURES" | "CABLES" | "SWITCHGEAR";
  currentStock: number;
  reservedStock: number;
  predicted30DayDemand: number;
  recommendedReorderQty: number;
  optimalOrderDate: string;
  stockVelocity: "FAST_MOVING" | "MODERATE" | "SLOW_MOVING";
  estimatedStockoutRiskDays: number;
  supplierName: string;
  requiresManagerApproval: boolean;
}

// STORE LAUNCH 10-STEP CHECKLIST
export interface StoreLaunchTaskItem {
  stepNumber: number;
  id: string;
  title: string;
  category: "LEGAL" | "PAYMENT" | "SIGNBOARD" | "BRANDING" | "TRAINING" | "STOCK" | "CRM" | "MARKETING" | "STAFF" | "FIRST_CUSTOMER";
  description: string;
  isCompleted: boolean;
  completedDate?: string;
  verificationProof?: string;
}

export interface StoreLaunchDossier {
  franchiseId: string;
  partnerName: string;
  storeName: string;
  city: string;
  state: string;
  launchScorePct: number;
  isStoreLive: boolean;
  activatedDate?: string;
  tasks: StoreLaunchTaskItem[];
}

// NATIONAL MAPS
export interface NationalMapMarker {
  id: string;
  type: "FRANCHISE_STORE" | "SOLAR_PROJECT" | "CENTRAL_WAREHOUSE" | "REGIONAL_DEPOT" | "HIGH_DENSITY_LEAD_ZONE";
  title: string;
  state: string;
  district: string;
  city: string;
  lat: number;
  lng: number;
  capacityKw?: number;
  status: string;
  revenueInr?: number;
  phone?: string;
  details: string;
}

// ENERGY MARKETPLACE
export interface EnergyMarketplaceListingItem {
  id: string;
  title: string;
  category: "SOLAR_EPC_PROJECT" | "SOLAR_OM_CONTRACT" | "EQUIPMENT_BATCH" | "BATTERY_BESS" | "EV_CHARGING_HUB" | "OPEN_ACCESS_PPA";
  locationState: string;
  locationDistrict: string;
  capacityMetric: string;
  technology: string;
  commercialModel: "CAPEX" | "RESCO_PPA" | "LEASE" | "SUPPLY_ONLY";
  estimatedValueInr: number;
  availableCapacity: string;
  listingStatus: "APPROVED_ACTIVE" | "PENDING_REVIEW" | "COMPLETED";
  publisherName: string;
  publisherType: "UNITE_HQ" | "CERTIFIED_FRANCHISE" | "COMMERCIAL_CLIENT";
  eoiSubmissionsCount: number;
  postedDate: string;
  description: string;
}

export interface CustomerFinancingProgram {
  id: string;
  loanProgramName: string;
  financialPartner: string;
  interestRateAnnualPct: string;
  tenureMonthsMax: number;
  maxFinancingPct: number;
  minCibilScore: number;
  processingTimeDays: string;
  requiredDocuments: string[];
  indicativeEmiPerLakh: number;
  applicationStatus: "ELIGIBLE" | "APPLIED" | "IN_REVIEW" | "APPROVED" | "DISBURSED";
  supportedCustomerTypes: ("RESIDENTIAL" | "COMMERCIAL" | "INDUSTRIAL")[];
}

// E-SIGNATURE INTEGRATION SPEC
export interface ESignatureTransaction {
  id: string;
  documentTitle: string;
  documentCategory: string;
  signerName: string;
  signerEmail: string;
  signerMobile: string;
  signerRole: "FRANCHISE_APPLICANT" | "CUSTOMER" | "HQ_AUTHORIZED_SIGNATORY" | "LEGAL_COUNSEL";
  providerName: "Aadhaar eSign" | "DigiLocker" | "DocuSign" | "Sandbox Test Service";
  status: "SENT" | "VIEWED" | "SIGNED" | "REJECTED" | "EXPIRED";
  sentTimestamp: string;
  viewedTimestamp?: string;
  signedTimestamp?: string;
  auditTrailHash: string;
  ipAddress: string;
}

// ==========================================
// PHASE 5: NATIONAL FRANCHISE NETWORK & SCALE
// ==========================================

export type NationalHierarchyLevel = "NATIONAL" | "ZONE" | "STATE" | "REGION" | "DISTRICT" | "TERRITORY" | "FRANCHISE";

export type NationalRole =
  | "NATIONAL_ADMIN"
  | "ZONE_ADMIN"
  | "STATE_MANAGER"
  | "REGIONAL_MANAGER"
  | "DISTRICT_MANAGER"
  | "TERRITORY_MANAGER"
  | "FRANCHISE_PARTNER"
  | "ENTERPRISE_SALES"
  | "FIELD_EXECUTIVE"
  | "TECHNICIAN";

export interface HierarchicalScope {
  countryId: string;
  zoneId?: string;
  stateId?: string;
  regionId?: string;
  districtId?: string;
  territoryId?: string;
  franchiseId?: string;
}

export interface NationalOrgNode {
  id: string;
  name: string;
  level: NationalHierarchyLevel;
  parentId?: string;
  code: string;
  headOfOperations: string;
  contactEmail: string;
  contactPhone: string;
  activeFranchisesCount: number;
  pipelineFranchisesCount: number;
  installedCapacityMw: number;
  pipelineCapacityMw: number;
  monthlyRevenueInr: number;
  status: "ACTIVE" | "EXPANDING" | "PLANNED" | "INACTIVE";
}

export interface NationalHQMetrics {
  totalFranchises: number;
  activeFranchises: number;
  newFranchisesMtd: number;
  pendingApplications: number;
  stateCoverageCount: number;
  territoryCoverageCount: number;
  totalLeadsMtd: number;
  solarSalesMwMtd: number;
  totalMwPipeline: number;
  totalRevenueMtdInr: number;
  totalCollectionsMtdInr: number;
  outstandingReceivablesInr: number;
  profitShareDistributedInr: number;
  nationalStockValueInr: number;
  lowStockAlertsCount: number;
  activeInstallationProjects: number;
  delayedProjectsCount: number;
  openServiceTicketsCount: number;
  averageCsatScore: number;
}

export interface StateOperationsNode {
  id: string;
  stateName: string;
  stateCode: string;
  zoneId: string;
  zoneName: string;
  stateManagerName: string;
  stateManagerEmail: string;
  salesTeamLead: string;
  technicalTeamLead: string;
  primaryWarehouseName: string;
  totalDistricts: number;
  activeFranchises: number;
  targetFranchisesYear: number;
  leadsActiveCount: number;
  activeSolarProjects: number;
  installedCapacityMw: number;
  pipelineCapacityMw: number;
  monthlyRevenueInr: number;
  monthlyTargetInr: number;
  targetAchievementPct: number;
  districtsList: string[];
}

export interface RegionalOfficeNode {
  id: string;
  regionName: string;
  regionCode: string;
  stateId: string;
  stateName: string;
  regionalManagerName: string;
  assignedDistricts: string[];
  activeFranchisesCount: number;
  solarMwPipeline: number;
  monthlyRevenueInr: number;
  monthlyTargetInr: number;
  openTickets: number;
  inventoryValueInr: number;
}

export interface Territory20Record {
  id: string;
  territoryName: string;
  districtId: string;
  districtName: string;
  stateName: string;
  zoneName: string;
  pincodeRange: string[];
  exclusivityType: "EXCLUSIVE" | "NON_EXCLUSIVE" | "DEVELOPMENT_TERRITORY" | "TEMPORARY_RESERVATION" | "SPECIAL_APPROVAL";
  status: "ALLOCATED" | "AVAILABLE" | "RESERVED" | "UNDER_REVIEW" | "EXPANDING" | "MERGED" | "CLOSED";
  franchiseStoreId?: string;
  franchiseStoreName?: string;
  partnerName?: string;
  rooftopCapacityPotentialMw: number;
  unservedLeadsCount: number;
  populationDensityCategory: "METRO" | "URBAN" | "SEMI_URBAN" | "RURAL_COMMERCIAL";
  minDistanceBufferKm: number;
  createdDate: string;
  lastAuditedDate: string;
  auditTrail: { timestamp: string; action: string; performedBy: string; notes: string }[];
}

export interface FranchiseExpansionCampaign {
  id: string;
  title: string;
  targetState: string;
  targetDistricts: string[];
  targetFranchiseCount: number;
  actualAcquiredFranchiseCount: number;
  startDate: string;
  endDate: string;
  marketingBudgetInr: number;
  budgetSpentInr: number;
  salesTeamLead: string;
  campaignOwner: string;
  status: "ACTIVE" | "PLANNED" | "COMPLETED" | "PAUSED";
  conversionMetrics: {
    leadsGenerated: number;
    qualifiedLeads: number;
    applicationsReceived: number;
    approvedAgreements: number;
    feesPaid: number;
    storesLive: number;
  };
}

export interface FranchiseQualityScorecard {
  franchiseId: string;
  franchiseName: string;
  ownerName: string;
  territoryName: string;
  stateName: string;
  qualityIndexScore: number; // 0 - 100
  ratingBand: "PLATINUM" | "GOLD" | "SILVER" | "NEEDS_IMPROVEMENT" | "AT_RISK";
  breakdown: {
    storeQualityScore: number;
    trainingCompletionScore: number;
    crmUsageScore: number;
    salesActivityScore: number;
    csatScore: number;
    technicalComplianceScore: number;
    paymentDisciplineScore: number;
    brandingComplianceScore: number;
  };
  complianceStatus: "COMPLIANT" | "WARNING" | "ACTION_REQUIRED" | "SUSPENDED";
  contractStartDate: string;
  contractEndDate: string;
  daysUntilRenewal: number;
  renewalStatus: "ACTIVE" | "RENEWAL_DUE_180" | "RENEWAL_DUE_90" | "CRITICAL_30" | "RENEWED" | "EXPIRED";
}

export interface FieldSalesExecutive {
  id: string;
  name: string;
  roleTitle: string;
  stateName: string;
  regionName: string;
  assignedDistricts: string[];
  monthlyLeadTarget: number;
  monthlyLeadActual: number;
  monthlyFranchiseTarget: number;
  monthlyFranchiseActual: number;
  monthlySolarCapacityMwTarget: number;
  monthlySolarCapacityMwActual: number;
  monthlyIncentiveEarnedInr: number;
  callsLoggedMtd: number;
  fieldVisitsCompletedMtd: number;
  pipelineApplications: number;
  todayPlannedVisits: {
    id: string;
    prospectName: string;
    location: string;
    scheduledTime: string;
    visitType: "FRANCHISE_PROSPECT" | "ROOFTOP_SURVEY" | "STORE_INSPECTION" | "COMMERCIAL_CLIENT";
    status: "PLANNED" | "COMPLETED" | "RESCHEDULED";
    notes?: string;
  }[];
}

export interface MultiTierWarehouse {
  id: string;
  name: string;
  tier: "NATIONAL" | "REGIONAL" | "STATE" | "FRANCHISE_BUFFER";
  stateName: string;
  city: string;
  managerName: string;
  totalCapacitySqFt: number;
  utilizationPct: number;
  inventoryValuationInr: number;
  topStockCategories: { category: string; availableQty: number; valueInr: number }[];
  servingTerritories: string[];
}

export interface NationalLogisticsShipment {
  id: string;
  trackingNumberAwb: string;
  originWarehouse: string;
  destinationNode: string;
  destinationType: "REGIONAL_WAREHOUSE" | "STATE_WAREHOUSE" | "FRANCHISE_STORE" | "PROJECT_SITE";
  transporterName: string;
  itemsSummary: string;
  dispatchDate: string;
  estimatedDeliveryDate: string;
  actualDeliveryDate?: string;
  shipmentStatus: "DISPATCHED" | "IN_TRANSIT" | "OUT_FOR_DELIVERY" | "DELIVERED" | "DAMAGED" | "RETURNED";
  damageReported?: boolean;
}

export interface NationalSupplierScorecard {
  id: string;
  supplierName: string;
  productCategory: string;
  regionCoverage: string[];
  monthlySupplyCapacityMw: number;
  contractedPricePerUnitInr: number;
  leadTimeDays: number;
  priceScore: number; // /100
  qualityScore: number; // /100
  deliveryScore: number; // /100
  serviceScore: number; // /100
  overallScore: number; // /100
  ratingBand: "TIER_1_PREFERRED" | "QUALIFIED" | "WATCHLIST";
}

export interface TechnicianJobAssignment {
  id: string;
  jobCode: string;
  projectTitle: string;
  customerName: string;
  customerPhone: string;
  siteAddress: string;
  systemCapacityKw: number;
  scheduledDate: string;
  technicianName: string;
  technicianPhone: string;
  installationStatus: "ASSIGNED" | "SURVEY_COMPLETED" | "STRUCTURE_ERECTED" | "PANELS_MOUNTED" | "INVERTER_WIRED" | "TESTING_PASSED" | "COMMISSIONED" | "HANDOVER_DONE";
  qaPassed: boolean;
  bomChecklistCompleted: boolean;
  serialNumbersLogged: { component: string; serialNumber: string; warrantyMonths: number }[];
  photosUploadedCount: number;
}

export interface NationalCustomerSegment {
  id: string;
  customerName: string;
  segmentType: "RESIDENTIAL" | "COMMERCIAL" | "INDUSTRIAL" | "INSTITUTIONAL" | "DEVELOPER" | "SME" | "GOVERNMENT" | "ENTERPRISE";
  stateName: string;
  city: string;
  allocatedFranchiseName: string;
  totalSitesCount: number;
  totalCapacityKw: number;
  projectStatus: "INQUIRY" | "QUOTED" | "ORDERED" | "UNDER_INSTALLATION" | "COMMISSIONED" | "AMC_ACTIVE";
  accountManagerName?: string;
  lifetimeRevenueInr: number;
  csatRating: number;
}

export interface SolarCapacityPipelineMetric {
  stateName: string;
  pipelineMw: number;
  quotedMw: number;
  orderedMw: number;
  installationMw: number;
  commissionedMw: number;
  amcActiveMw: number;
  monthYear: string;
}

export interface RenewableProjectDatabaseRecord {
  id: string;
  projectName: string;
  projectType: "ROOFTOP_SOLAR" | "GROUND_MOUNTED" | "SOLAR_PARK" | "WIND_HYBRID" | "BESS" | "EV_CHARGING" | "OPEN_ACCESS_PPA" | "GROUP_CAPTIVE";
  capacityMw: number;
  locationState: string;
  locationDistrict: string;
  developmentStage: "FEASIBILITY" | "LAND_BANKING" | "DISCOM_CONNECTIVITY" | "POWER_PURCHASE_AGREEMENT" | "CONSTRUCTION" | "COMMISSIONED";
  ownershipModel: "CAPEX" | "RESCO_PPA" | "UNITE_DEVELOPED" | "JOINT_VENTURE";
  tariffPerKwhInr: number;
  ppaOfftakerName: string;
  ppaTermYears: number;
}

export interface RevenueTraceabilityRecord {
  id: string;
  leadId: string;
  customerId: string;
  customerName: string;
  franchiseId: string;
  franchiseName: string;
  stateName: string;
  quotationId: string;
  orderId: string;
  systemCapacityKw: number;
  grossOrderValueInr: number;
  gst18PctInr: number;
  netOrderValueInr: number;
  costOfGoodsSoldInr: number;
  grossMarginInr: number;
  uniteCompanyOperatingCostInr: number;
  netProfitInr: number;
  franchise20PctProfitShareInr: number;
  franchiseCommissionPaidStatus: "PAID" | "PENDING_RECONCILIATION" | "PROCESSING";
  paymentReference: string;
  transactionTimestamp: string;
}

export interface PlatformEconomicMetrics {
  firebaseFirestoreCostMtdInr: number;
  cloudRunComputeCostMtdInr: number;
  aiTokensCostMtdInr: number;
  whatsAppSmsCostMtdInr: number;
  paymentGatewayFeeMtdInr: number;
  totalPlatformCostMtdInr: number;
  costPerActiveFranchiseInr: number;
  costPerAcquiredLeadInr: number;
  costPerSolarProjectInr: number;
}

export interface UniteSOPDocument {
  id: string;
  sopCode: string;
  title: string;
  category: "FRANCHISE_SALES" | "STORE_SETUP" | "SITE_SURVEY" | "INSTALLATION_QA" | "CUSTOMER_SERVICE" | "WARRANTY_FINANCE" | "COMPLIANCE";
  version: string;
  effectiveDate: string;
  ownerDepartment: string;
  approvedBy: string;
  status: "ACTIVE" | "UNDER_REVISION" | "SUPERSEDED";
  summary: string;
  keySteps: string[];
}

// ==========================================
// PHASE 6: UNITE ENERGY MARKETPLACE TYPES
// ==========================================

export type MarketplaceUserRole =
  | "PROJECT_OWNER"
  | "PROJECT_DEVELOPER"
  | "ENERGY_BUYER"
  | "EPC_PROVIDER"
  | "OM_PROVIDER"
  | "EQUIPMENT_SUPPLIER"
  | "FINANCING_PARTNER"
  | "FRANCHISE_ORIGINATOR"
  | "APPROVED_INVESTOR"
  | "MARKETPLACE_ADMIN";

export type EnergyCategory =
  | "SOLAR_ROOFTOP"
  | "SOLAR_GROUND_MOUNTED"
  | "SOLAR_PARK"
  | "CAPTIVE_SOLAR"
  | "GROUP_CAPTIVE"
  | "OPEN_ACCESS_SOLAR"
  | "WIND_PROJECT"
  | "WIND_SOLAR_HYBRID"
  | "BESS_STORAGE"
  | "SOLAR_PLUS_BESS"
  | "GRID_STORAGE"
  | "EV_CHARGING"
  | "FLEET_CHARGING"
  | "CHARGING_INFRA"
  | "EPC_SERVICES"
  | "OM_SERVICES"
  | "ENERGY_AUDIT"
  | "ENERGY_EFFICIENCY"
  | "CONSULTING";

export type ProjectLifecycleStatus =
  | "DRAFT"
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "VERIFIED"
  | "PUBLISHED"
  | "EOI_RECEIVED"
  | "RFQ"
  | "NEGOTIATION"
  | "CONTRACT"
  | "EXECUTION"
  | "OPERATIONAL"
  | "CLOSED";

export type VerificationLevel =
  | "LEVEL_0_UNVERIFIED"
  | "LEVEL_1_BUSINESS_KYC"
  | "LEVEL_2_TECHNICAL_DOCS"
  | "LEVEL_3_COMMERCIAL_DILIGENCE"
  | "VERIFIED_PROJECT";

export type DataTrustState =
  | "VERIFIED"
  | "UNVERIFIED"
  | "ESTIMATED"
  | "INDICATIVE"
  | "CONTRACTED";

export interface ProjectVerificationChecklist {
  passed: boolean;
  score: number;
  notes: string;
}

export interface EnergyProjectDocument {
  id: string;
  title: string;
  docType: "DPR" | "LAND_DOCUMENTS" | "GRID_CONNECTIVITY" | "APPROVALS" | "PPA" | "TECHNICAL_REPORTS" | "FINANCIAL_MODEL" | "CEIG_CLEARANCE";
  fileUrl: string;
  verifiedStatus: "VERIFIED" | "PENDING" | "REJECTED";
  verifiedBy: string;
  date: string;
  hash: string;
  isConfidential: boolean;
}

export interface EnergyProjectListing {
  id: string;
  title: string;
  category: EnergyCategory;
  developerName: string;
  ownerName: string;
  location: string;
  state: string;
  district: string;
  latitude: number;
  longitude: number;
  technical: {
    dcCapacityMw: number;
    acCapacityMw: number;
    moduleTech: string;
    inverterTech: string;
    gridConnectivity: string;
    evacuationSubstationKv: number;
    codStatus: "OPERATIONAL" | "UNDER_CONSTRUCTION" | "DEVELOPMENT";
    landAreaAcres: number;
    landStatus: string;
    interconnectionStatus: string;
    expectedAnnualGenMwh: number;
  };
  commercial: {
    totalCapacityMw: number;
    availableCapacityMw: number;
    minOfftakeMw: number;
    expectedTariffInrPerKwh: number;
    ppaModel: "PPA_THIRD_PARTY" | "GROUP_CAPTIVE" | "CAPEX_SALE" | "LEASE" | "RESCO";
    contractPeriodYears: number;
    targetCodDate: string;
    buyerEligibilityRequirements: string;
  };
  documents: EnergyProjectDocument[];
  verification: {
    level: VerificationLevel;
    verifiedBy: string;
    verificationDate: string;
    developerChecklist: ProjectVerificationChecklist;
    landChecklist: ProjectVerificationChecklist;
    gridChecklist: ProjectVerificationChecklist;
    approvalsChecklist: ProjectVerificationChecklist;
    technicalChecklist: ProjectVerificationChecklist;
    commercialChecklist: ProjectVerificationChecklist;
  };
  riskScore: {
    overallRisk: "LOW" | "MEDIUM" | "HIGH" | "INSUFFICIENT_DATA";
    landScore: number;
    gridScore: number;
    approvalsScore: number;
    financialScore: number;
    disclaimer: string;
  };
  trustScore: number;
  viewCount: number;
  eoiCount: number;
  rfqCount: number;
  isDemoData: boolean;
}

export interface EnergyBuyerProfile {
  id: string;
  companyName: string;
  industryType: string;
  state: string;
  district: string;
  city: string;
  annualEnergyConsumptionMwh: number;
  contractDemandKva: number;
  currentGridTariffInr: number;
  targetRenewablePercentage: number;
  preferredProjectLocations: string[];
  requiredCapacityMw: number;
  preferredPpaTenureYears: number;
  commercialPreference: "GROUP_CAPTIVE" | "PPA_THIRD_PARTY" | "RESCO" | "CAPEX_BUY";
  isVerified: boolean;
}

export interface EnergyRequirementPosting {
  id: string;
  buyerId: string;
  buyerCompanyName: string;
  requiredCapacityMw: number;
  energyCategory: EnergyCategory;
  preferredStates: string[];
  ppaTenureYears: number;
  maxTariffInrPerKwh: number;
  targetCod: string;
  buyerIndustry: string;
  status: "ACTIVE" | "MATCHED" | "IN_NEGOTIATION" | "FULFILLED" | "CLOSED";
  createdAt: string;
}

export interface ProjectMatchResult {
  requirementId: string;
  projectId: string;
  projectTitle: string;
  matchScorePct: number;
  matchingFactors: {
    stateMatch: boolean;
    capacityMatch: boolean;
    tariffMatch: boolean;
    codMatch: boolean;
    techMatch: boolean;
    statusMatch: boolean;
  };
  disclaimer: string;
}

export interface MarketplaceEOI {
  id: string;
  projectId: string;
  projectTitle: string;
  buyerId: string;
  buyerCompanyName: string;
  contactPerson: string;
  contactPhone: string;
  contactEmail: string;
  requestedCapacityMw: number;
  proposedTariffInrPerKwh: number;
  expectedTenureYears: number;
  targetOfftakeDate: string;
  specialRequirements: string;
  status: "SUBMITTED" | "UNDER_REVIEW" | "SHORTLISTED" | "DECLINED" | "NEGOTIATION";
  submittedAt: string;
  updatedAt: string;
}

export interface RFQBidProposal {
  providerId: string;
  providerName: string;
  bidAmountInr: number;
  timelineMonths: number;
  proposalDocUrl: string;
  submittedAt: string;
  status: "SUBMITTED" | "SHORTLISTED" | "ACCEPTED" | "REJECTED";
}

export interface MarketplaceRFQ {
  id: string;
  title: string;
  category: "SOLAR_EPC" | "BESS" | "EV_CHARGING" | "OM" | "ENERGY_PROJECT" | "EQUIPMENT";
  buyerId: string;
  buyerName: string;
  scopeDescription: string;
  targetCapacityMw: number;
  locationState: string;
  technicalSpecs: string;
  commercialBudgetInr: number;
  submissionDeadline: string;
  bidsReceived: RFQBidProposal[];
  status: "OPEN" | "EVALUATION" | "AWARDED" | "CANCELLED";
}

export interface EPCProviderProfile {
  id: string;
  companyName: string;
  statesServed: string[];
  totalMwInstalled: number;
  certifications: string[];
  experienceYears: number;
  completedProjectsCount: number;
  specializedTech: string[];
  rating: number;
  verifiedStatus: "VERIFIED" | "UNDER_AUDIT" | "UNVERIFIED";
  sampleProjects: string[];
}

export interface EquipmentSupplierListing {
  id: string;
  category: "MODULES" | "INVERTERS" | "STRUCTURES" | "BESS" | "TRANSFORMERS" | "SWITCHGEAR" | "CABLES" | "EV_CHARGERS" | "MONITORING";
  manufacturer: string;
  distributorName: string;
  sku: string;
  specs: string;
  pricePerUnitInr: number;
  unit: string;
  warrantyYears: number;
  stockAvailability: number;
  leadTimeWeeks: number;
  warehouseLocation: string;
  verifiedTier: "TIER_1" | "TIER_2" | "CERTIFIED_DISTRIBUTOR";
}

export interface BESSOpportunity {
  id: string;
  title: string;
  capacityMw: number;
  capacityMwh: number;
  batteryTech: string;
  durationHours: number;
  locationState: string;
  application: "PEAK_SHAVING" | "BACKUP" | "RENEWABLE_INTEGRATION" | "GRID_SERVICES" | "COMMERCIAL_STORAGE";
  projectStatus: "OPERATIONAL" | "UNDER_CONSTRUCTION" | "DEVELOPMENT";
  commercialModel: string;
  estimatedCapexInr: number;
  targetCod: string;
}

export interface EVChargingStation {
  id: string;
  stationName: string;
  location: string;
  state: string;
  chargerTypes: string[];
  totalPowerKw: number;
  liveAvailability: "AVAILABLE" | "OCCUPIED" | "MAINTENANCE";
  operatorName: string;
  franchisePartnerId: string;
  usageKwhMonthly: number;
  revenueMonthlyInr: number;
  protocolSupport: string;
}

export interface EnergyContractRecord {
  id: string;
  contractNumber: string;
  buyerName: string;
  sellerName: string;
  projectId: string;
  projectTitle: string;
  contractedCapacityMw: number;
  tariffPerKwhInr: number;
  tenureYears: number;
  ppaType: "GROUP_CAPTIVE" | "PPA_THIRD_PARTY" | "RESCO" | "CAPEX";
  billingCycle: string;
  startDate: string;
  endDate: string;
  status: "DRAFT" | "NEGOTIATION" | "LEGAL_REVIEW" | "SIGNED" | "ACTIVE" | "EXPIRED" | "TERMINATED";
  executedDocumentUrl: string;
  isIndicativeOnly: boolean;
}

export interface OpenAccessOpportunity {
  id: string;
  buyerName: string;
  state: string;
  drawalSubstation: string;
  contractDemandKva: number;
  consumptionUnitsMonthly: number;
  currentTariff: number;
  openAccessType: "INTER_STATE" | "INTRA_STATE" | "THIRD_PARTY" | "GROUP_CAPTIVE";
  stage: "CUSTOMER_REQUIREMENT" | "ELIGIBILITY_REVIEW" | "PROJECT_MATCH" | "COMMERCIAL_ANALYSIS" | "TECHNICAL_REVIEW" | "LEGAL_REGULATORY_REVIEW" | "PROPOSAL" | "CONTRACT";
  crossSubsidySurchargeInr: number;
  bankingProvision: string;
  eligibilityNotes: string;
}

export interface GroupCaptiveBuyer {
  buyerName: string;
  equityContributionInr: number;
  equityPct: number;
  offtakeCapacityMw: number;
  offtakePct: number;
}

export interface GroupCaptiveRecord {
  id: string;
  projectTitle: string;
  specialPurposeVehicleName: string;
  state: string;
  totalEquityRequiredInr: number;
  captiveConsumerEquityPct: number;
  captiveOfftakePct: number;
  participatingBuyers: GroupCaptiveBuyer[];
  complianceStatus: "RULE_4_COMPLIANT_VERIFIED" | "IN_STRUCTURING" | "AUDIT_REQUIRED";
}

export interface ProjectFinancialModelInputs {
  capexPerMwInr: number;
  opexPerMwYearInr: number;
  capacityMw: number;
  expectedCufPct: number;
  tariffInrPerKwh: number;
  annualDegradationPct: number;
  debtPct: number;
  loanInterestPct: number;
  loanTenureYears: number;
  taxRatePct: number;
}

export interface ProjectFinancialModelOutputs {
  annualGenMwhYear1: number;
  totalCapexInr: number;
  equityCapexInr: number;
  debtCapexInr: number;
  annualRevenueYear1: number;
  annualOpexYear1: number;
  ebitdaYear1: number;
  paybackPeriodYears: number;
  projectIrrPct: number;
  equityIrrPct: number;
  npvCrores: number;
  disclaimer: "MODELLED / ESTIMATED";
}

export interface DealRoomDocument {
  id: string;
  title: string;
  category: "TECHNICAL" | "FINANCIAL" | "LEGAL" | "APPROVALS" | "CONTRACTS";
  version: string;
  sizeMb: number;
  downloadPermitted: boolean;
  watermarked: boolean;
  uploadedDate: string;
}

export interface DealRoomFolder {
  folderName: string;
  documents: DealRoomDocument[];
}

export interface DealRoomAuditEntry {
  user: string;
  action: string;
  timestamp: string;
  ip: string;
}

export interface DigitalDealRoom {
  id: string;
  dealTitle: string;
  projectId: string;
  partiesInvolved: string[];
  confidentialityLevel: "CONFIDENTIAL_NDA" | "RESTRICTED" | "PUBLIC";
  folders: DealRoomFolder[];
  auditLog: DealRoomAuditEntry[];
}

export interface MarketplaceMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: MarketplaceUserRole;
  recipientId: string;
  recipientRole: MarketplaceUserRole;
  subject: string;
  messageBody: string;
  threadId: string;
  timestamp: string;
  privacyProtected: boolean;
}

export interface MarketplaceRevenueSummary {
  listingFeeRevenueInr: number;
  subscriptionRevenueInr: number;
  successFeeRevenueInr: number;
  epcLeadFeeRevenueInr: number;
  omMarketplaceFeeInr: number;
  platformCommissionTotalInr: number;
  underlyingEnergyGMVInr: number;
  franchiseOriginatorPayoutsInr: number;
}

export interface FranchiseOriginatorRecord {
  id: string;
  franchiseId: string;
  franchiseName: string;
  partnerName: string;
  leadCompanyName: string;
  opportunityType: string;
  capacityMw: number;
  dealStatus: "LEAD_LOGGED" | "SHORTLISTED" | "NEGOTIATION" | "CONTRACT_SIGNED" | "CLOSED";
  contractValueInr: number;
  originatorCommissionPct: number;
  calculatedCommissionInr: number;
  payoutStatus: "PENDING" | "APPROVED" | "PAID";
}

export interface MarketplaceDisputeRecord {
  id: string;
  disputeCode: string;
  buyerName: string;
  sellerName: string;
  projectId: string;
  issueCategory: string;
  description: string;
  evidenceDocs: string[];
  status: "OPEN" | "UNDER_REVIEW" | "RESPONDER_ACTION" | "MEDIATION" | "RESOLVED" | "CLOSED";
  filedAt: string;
  resolutionNotes: string;
}

export interface MarketplaceComplianceCheck {
  id: string;
  domain: "COMPANY_KYB" | "PROJECT_LAND_GRID" | "ENERGY_REGULATIONS" | "CONTRACTS" | "TAX_GST" | "PAYMENT_COMPLIANCE" | "DATA_PRIVACY";
  title: string;
  status: "PASSED" | "ACTION_REQUIRED" | "PENDING_DOCUMENT";
  lastAudited: string;
  notes: string;
}

export interface StateEnergyPolicyWatch {
  id: string;
  state: string;
  regulationName: string;
  policySummary: string;
  openAccessChargesInr: number;
  groupCaptiveRules: string;
  effectiveDate: string;
  status: "ACTIVE_RULE" | "DRAFT_REGULATION" | "UNDER_REVIEW";
}

export interface EnergyMarketplaceEvent {
  id: string;
  eventName: string;
  entityId: string;
  entityType: "PROJECT" | "BUYER" | "REQUIREMENT" | "MATCH" | "EOI" | "RFQ" | "DEAL" | "CONTRACT" | "SETTLEMENT";
  actorId: string;
  payload: Record<string, any>;
  timestamp: string;
}

// ============================================================================
// PHASE 7: GLOBAL RENEWABLE ENERGY NETWORK & INTERNATIONAL MARKETPLACE TYPES
// ============================================================================

export type GlobalCountryCode = "IN" | "AE" | "SA" | "OM" | "QA" | "US" | "GB" | "DE" | "KE" | "AU";
export type GlobalCurrencyCode = "INR" | "USD" | "EUR" | "GBP" | "AED" | "SAR" | "QAR" | "OMR" | "KWD" | "AUD" | "CAD" | "KES";
export type GlobalLanguageCode = "en" | "ar" | "hi" | "te" | "fr" | "es" | "de" | "pt";

export type GlobalProjectCategory =
  | "SOLAR_UTILITY"
  | "WIND_OFFSHORE"
  | "WIND_ONSHORE"
  | "HYBRID_RTC"
  | "BESS_UTILITY"
  | "GREEN_HYDROGEN"
  | "EV_FASTGRID"
  | "FLOATING_SOLAR";

export type GlobalVerificationLevel =
  | "UNVERIFIED"
  | "BUSINESS_VERIFIED"
  | "DOCUMENT_VERIFIED"
  | "TECHNICALLY_REVIEWED"
  | "COMMERCIAL_REVIEWED"
  | "FULL_DUE_DILIGENCE";

export type GlobalCommercialModel =
  | "CORPORATE_VPPA"
  | "PHYSICAL_PPA"
  | "GROUP_CAPTIVE"
  | "MERCHANT_WHOLESALE"
  | "GOVT_FEED_IN"
  | "BILATERAL_CFD";

export type GlobalMarketplaceRole =
  | "GLOBAL_ADMIN"
  | "COUNTRY_ADMIN"
  | "REGIONAL_ADMIN"
  | "COUNTRY_FINANCE"
  | "COUNTRY_OPERATIONS"
  | "COUNTRY_TECHNICAL"
  | "COUNTRY_COMPLIANCE"
  | "GLOBAL_PARTNER"
  | "GLOBAL_PROJECT_OWNER"
  | "GLOBAL_ENERGY_BUYER"
  | "GLOBAL_EPC_PROVIDER"
  | "GLOBAL_SUPPLIER"
  | "GLOBAL_FINANCIER";

export interface CountryTaxConfig {
  taxType: "VAT" | "GST" | "SALES_TAX" | "NONE";
  standardRatePct: number;
  whtRatePct: number;
  customDutyBasePct: number;
  taxRegistrationName: string; // e.g., "TRN (Tax Registration Number)", "GSTIN", "EIN"
  effectiveDate: string;
}

export interface CountryEnergyRegulatoryConfig {
  marketStructure: "DEREGULATED_WHOLESALE" | "BILATERAL_PPA" | "SINGLE_BUYER_DISCOM" | "OPEN_ACCESS_HYBRID";
  regulatorName: string;
  gridFrequencyHz: number;
  gridVoltageTransmissionKv: number[];
  crossBorderWheelingAllowed: boolean;
  corporatePpaPermitted: boolean;
  wheelingAndLossSurchargePct: number;
  iRecRegistryActive: boolean;
}

export interface CountryMasterConfig {
  countryCode: GlobalCountryCode;
  countryName: string;
  continent: "ASIA" | "MIDDLE_EAST" | "EUROPE" | "NORTH_AMERICA" | "AFRICA" | "OCEANIA";
  currency: GlobalCurrencyCode;
  currencySymbol: string;
  timeZone: string;
  defaultLanguage: GlobalLanguageCode;
  supportedLanguages: GlobalLanguageCode[];
  isRtl: boolean;
  flagEmoji: string;
  capital: string;
  taxConfig: CountryTaxConfig;
  regulatoryConfig: CountryEnergyRegulatoryConfig;
  kybRequirements: string[];
  paymentGateways: string[];
  franchiseModel: {
    initialFeeUsd: number;
    royaltyPct: number;
    originatorCommissionPct: number;
    trainingWeeks: number;
  };
  operationalStatus: "ACTIVE_PILOT" | "CONFIGURED_READY" | "PLANNED_EXPANSION";
  activeProjectsCount: number;
  totalRenewableSupplyMw: number;
}

export interface GlobalExchangeRate {
  id: string;
  pair: string; // e.g. "USD/INR", "USD/AED", "USD/EUR"
  baseCurrency: GlobalCurrencyCode;
  targetCurrency: GlobalCurrencyCode;
  spotRate: number;
  accountingRate: number;
  contractRate: number;
  source: string;
  effectiveDate: string;
  lastUpdated: string;
  change24hPct: number;
}

export interface InternationalPartner360 {
  id: string;
  countryCode: GlobalCountryCode;
  partnerName: string;
  partnerType: "FRANCHISE" | "DISTRIBUTOR" | "DEALER" | "EPC" | "O_AND_M" | "CONSULTANT" | "DEVELOPER" | "ORIGINATOR" | "FINANCING";
  territory: string;
  kycKybStatus: "VERIFIED" | "PENDING_REVIEW" | "REQUIRES_UPDATE";
  investmentCapacityUsd: number;
  activeProjectsCount: number;
  contractedMw: number;
  complianceScore: number;
  contactEmail: string;
  contactPhone: string;
  primaryCurrency: GlobalCurrencyCode;
  activatedDate: string;
  renewalDate: string;
}

export interface GlobalEnergyProjectListing {
  id: string;
  countryCode: GlobalCountryCode;
  countryName: string;
  regionOrState: string;
  title: string;
  category: GlobalProjectCategory;
  capacityMw: number;
  bessMwh?: number;
  storageHours?: number;
  developerName: string;
  ownerEntity: string;
  locationName: string;
  coordinates: { lat: number; lng: number };
  commercialModel: GlobalCommercialModel;
  localCurrency: GlobalCurrencyCode;
  expectedTariffLocal: number;
  equivalentTariffUsd: number;
  tariffUnit: string; // e.g. "INR/kWh", "USD/MWh", "AED/kWh", "EUR/MWh"
  codStatus: "OPERATIONAL" | "UNDER_CONSTRUCTION" | "DEVELOPMENT" | "READY_TO_BUILD";
  targetCodDate: string;
  technical: {
    technologySpecs: string;
    inverterOrTurbineSpecs: string;
    substationName: string;
    evacuationVoltageKv: number;
    annualExpectedGenerationMWh: number;
    landAcres: number;
    landTenureYears: number;
  };
  verification: {
    level: GlobalVerificationLevel;
    verifiedBy: string;
    verificationDate: string;
    corporateCheck: boolean;
    landTitleCheck: boolean;
    gridConnectionPermit: boolean;
    environmentalImpactCheck: boolean;
    technicalYieldAudit: boolean;
    commercialPpaBankability: boolean;
    notes: string;
  };
  riskScore: {
    overallRisk: "LOW" | "MEDIUM" | "ELEVATED" | "INSUFFICIENT_DATA";
    score: number; // 0 - 100
    disclaimer: string;
  };
  isDemoData: boolean;
  availableCapacityMw: number;
  eoiCount: number;
  dealRoomId?: string;
}

export interface MultiCountryRequirementItem {
  id: string;
  countryCode: GlobalCountryCode;
  countryName: string;
  requiredCapacityMw: number;
  categoryPreference: GlobalProjectCategory[];
  preferredCommercialModel: GlobalCommercialModel;
  maxTariffLocal: number;
  currency: GlobalCurrencyCode;
  targetCod: string;
  status: "ACTIVE" | "MATCHED" | "CONTRACT_DRAFTING" | "FULFILLED";
}

export interface GlobalEnergyBuyerProfile {
  id: string;
  companyName: string;
  headquartersCountry: GlobalCountryCode;
  industrySector: "DATA_CENTER" | "PHARMACEUTICALS" | "AUTOMOTIVE" | "HEAVY_MANUFACTURING" | "CHEMICALS" | "RETAIL_LOGISTICS" | "TELECOM";
  globalRe100Member: boolean;
  annualConsumptionTWh: number;
  targetRePct: number;
  currentRePct: number;
  targetNetZeroYear: number;
  contactPerson: string;
  contactEmail: string;
  multiCountryRequirements: MultiCountryRequirementItem[];
}

export interface GlobalProjectMatchResult {
  requirementId: string;
  buyerCompanyName: string;
  countryCode: GlobalCountryCode;
  projectId: string;
  projectTitle: string;
  matchScorePct: number;
  projectAvailableMw: number;
  requiredMw: number;
  tariffComparison: {
    buyerCapTariffUsd: number;
    projectTariffUsd: number;
    estimatedAnnualSavingsUsd: number;
  };
  matchingFactors: {
    countryAndGridFit: boolean;
    capacityAdequacy: boolean;
    commercialModelFit: boolean;
    timelineFeasibility: boolean;
    regulatoryPermitsPassed: boolean;
  };
  nonBindingDisclaimer: string;
}

export interface InternationalPPAContract {
  id: string;
  contractCode: string;
  countryCode: GlobalCountryCode;
  jurisdiction: string;
  governingLaw: string;
  buyerName: string;
  sellerName: string;
  projectId: string;
  projectTitle: string;
  capacityMw: number;
  tariffRate: number;
  currency: GlobalCurrencyCode;
  tenureYears: number;
  startDate: string;
  endDate: string;
  settlementMechanism: "PHYSICAL_DELIVERY" | "CONTRACT_FOR_DIFFERENCE_CFD" | "VIRTUAL_PPA_VPPA" | "SLEEVED_PPA";
  eSignStatus: "DRAFT" | "SENT_FOR_REVIEW" | "VIEWED" | "SIGNED" | "ACTIVE";
  eSignProviderRef: string;
  watermarkedDocUri: string;
  lastUpdated: string;
}

export interface GlobalProductCatalogItem {
  id: string;
  globalSku: string;
  countrySku: string;
  manufacturer: string;
  model: string;
  category: "TOPCON_SOLAR_MODULES" | "CENTRAL_INVERTER" | "LFP_BESS_CONTAINER" | "ULTRA_FAST_EV_CHARGER" | "GRID_TRANSFORMER";
  ratedCapacityKw: number;
  certifications: string[];
  countryApprovals: GlobalCountryCode[];
  voltageV: number;
  frequencyHz: number;
  warrantyYears: number;
  incotermsAvailable: ("FOB" | "CIF" | "DDP" | "EXW")[];
  leadTimeWeeks: number;
  unitPriceUsd: number;
  currency: GlobalCurrencyCode;
  inStockLocations: {
    countryCode: GlobalCountryCode;
    warehouseName: string;
    availableQty: number;
  }[];
}

export interface InternationalShipmentRecord {
  id: string;
  shipmentNo: string;
  originCountry: GlobalCountryCode;
  destinationCountry: GlobalCountryCode;
  incoterm: "FOB" | "CIF" | "DDP" | "EXW";
  carrier: string;
  awbBol: string;
  containersCount: number;
  cargoDescription: string;
  customsStatus: "CLEARANCE_PENDING" | "CUSTOMS_CLEARED" | "IN_TRANSIT" | "DELIVERED";
  estimatedArrival: string;
  dutiesPaidCurrency: GlobalCurrencyCode;
  dutiesPaidAmount: number;
}

export interface CarbonAttributeRecord {
  id: string;
  certificateType: "I_REC" | "GO_EUROPE" | "EAC_US" | "VERIFIED_CARBON_STANDARD_VCS" | "GOLD_STANDARD";
  issuingBody: string;
  projectCountry: GlobalCountryCode;
  projectId: string;
  projectName: string;
  volumeMWh: number;
  vintageYear: number;
  ownerName: string;
  status: "ISSUED" | "TRANSFERRED" | "RETIRED";
  registrySerialNumber: string;
  isEstimated: boolean;
  marketValueUsdPerMwh: number;
}

export interface GreenHydrogenOpportunity {
  id: string;
  countryCode: GlobalCountryCode;
  title: string;
  developerName: string;
  electrolyzerCapacityMw: number;
  annualH2OutputTons: number;
  renewablePowerSource: "DEDICATED_SOLAR_PARK" | "HYBRID_WIND_SOLAR" | "GRID_CERTIFIED_GREEN";
  waterSource: string;
  offtakeApplication: "STEEL_DIRECT_REDUCTION" | "AMMONIA_FERTILIZER" | "HEAVY_TRUCKING_MOBILITY" | "EXPORT_METHANOL";
  projectStage: "FEASIBILITY_DPR" | "FEED_ENGINEERING" | "OFFTAKE_STRUCTURING" | "EPC_TENDERING";
  levelizedCostPerKgUsd: number;
  targetCodYear: number;
  isDemoData: boolean;
}

export interface RenewableFinancingOpportunity {
  id: string;
  financierName: string;
  countryCode: GlobalCountryCode;
  institutionType: "INFRASTRUCTURE_FUND" | "DEVELOPMENT_BANK" | "COMMERCIAL_BANK" | "EQUIPMENT_LEASING" | "PRIVATE_CREDIT";
  minTicketSizeUsd: number;
  maxTicketSizeUsd: number;
  targetIrrRange: string;
  preferredInstruments: string[];
  indicativeTenureYears: number;
  contactEmail: string;
}

export interface GlobalConsolidatedFinancials {
  reportingPeriod: string;
  baseCurrency: "USD";
  totalGlobalRevenueUsd: number;
  totalGlobalEbitdaUsd: number;
  totalGlobalGmvUsd: number;
  activeProjectsPipelineMw: number;
  countryBreakdown: {
    countryCode: GlobalCountryCode;
    countryName: string;
    localCurrency: GlobalCurrencyCode;
    localRevenue: number;
    fxRateToUsd: number;
    revenueUsd: number;
    ebitdaUsd: number;
    activeProjectsMw: number;
  }[];
  fxExposureAnalysis: {
    currency: GlobalCurrencyCode;
    netExposureUsd: number;
    hedgeRatioPct: number;
    status: "NATURALLY_HEDGED" | "FORWARD_COVERED" | "OPEN_EXPOSURE";
  }[];
}

export interface CountryLaunchStage {
  stageId: string;
  stageName: string;
  category: "LEGAL" | "TAX" | "BANKING" | "ENERGY_REGULATORY" | "DATA_PRIVACY" | "SUPPLY_CHAIN" | "PILOT_OPERATIONS";
  status: "PASSED" | "IN_PROGRESS" | "PENDING_HUMAN_SIGN_OFF";
  assignedLead: string;
  completionDate?: string;
  notes: string;
}

export interface CountryLaunchChecklist {
  countryCode: GlobalCountryCode;
  countryName: string;
  overallReadinessPct: number;
  humanApprovalGranted: boolean;
  authorizedBy?: string;
  approvalTimestamp?: string;
  governanceDisclaimer: string;
  stages: CountryLaunchStage[];
}

export interface GlobalMarketplaceEvent {
  id: string;
  eventName: string;
  entityId: string;
  countryCode: GlobalCountryCode;
  actorId: string;
  payload: Record<string, any>;
  timestamp: string;
}




