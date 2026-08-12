import { DynamicFranchiseConfig, FranchiseApplication, FollowUpItem, CatalogProduct, FranchiseTerritory } from "../types";

export const defaultCatalogProducts: CatalogProduct[] = [
  {
    id: "prod-1",
    name: "Unite Solar 550W Mono PERC Half-Cut Module",
    category: "Solar Modules",
    brand: "Waaree Energies",
    sku: "US-MOD-550W",
    mrp: 18500,
    dealerPrice: 16800,
    marginPercent: 9.2,
    specifications: "550W, 144 Half-Cut Cells, 21.3% Efficiency, Anodized Aluminum Frame",
    warrantyYears: 25,
    imageUrl: "https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=500&auto=format&fit=crop&q=80",
    inStock: true,
    featured: true,
    description: "Tier-1 high efficiency solar PV panel suitable for residential rooftops and commercial projects.",
    updatedAt: new Date().toISOString()
  },
  {
    id: "prod-2",
    name: "Unite Grid-Tie Solar Inverter 5kW Dual MPPT",
    category: "Solar Inverters",
    brand: "Godrej Solar",
    sku: "US-INV-5KW",
    mrp: 48000,
    dealerPrice: 43200,
    marginPercent: 10.0,
    specifications: "5kW Single Phase, Dual MPPT Tracker, WiFi Monitoring, IP65 Waterproof",
    warrantyYears: 10,
    imageUrl: "https://images.unsplash.com/photo-1509391365360-2e959784a276?w=500&auto=format&fit=crop&q=80",
    inStock: true,
    featured: true,
    description: "High efficiency smart solar inverter with mobile app monitoring and surge protection.",
    updatedAt: new Date().toISOString()
  },
  {
    id: "prod-3",
    name: "Unite Solar Tubular Battery 150Ah / 12V C10",
    category: "Batteries",
    brand: "Luminous Power",
    sku: "US-BAT-150AH",
    mrp: 16200,
    dealerPrice: 14800,
    marginPercent: 8.6,
    specifications: "150Ah C10 High Performance Deep Cycle Tall Tubular Battery",
    warrantyYears: 5,
    imageUrl: "https://images.unsplash.com/photo-1617788138017-80ad40651399?w=500&auto=format&fit=crop&q=80",
    inStock: true,
    featured: false,
    description: "Long-life heavy duty solar tubular battery engineered for deep discharge cycles.",
    updatedAt: new Date().toISOString()
  },
  {
    id: "prod-4",
    name: "Unite Smart BESS Lithium Storage 10kWh 48V",
    category: "BESS (Battery Storage)",
    brand: "Exide Solar",
    sku: "US-BESS-10KWH",
    mrp: 240000,
    dealerPrice: 220000,
    marginPercent: 8.3,
    specifications: "LiFePO4 Chemistry, 6000+ Cycles, Integrated BMS, Wall Mount",
    warrantyYears: 10,
    imageUrl: "https://images.unsplash.com/photo-1558441719-6705166e03c0?w=500&auto=format&fit=crop&q=80",
    inStock: true,
    featured: true,
    description: "Next-gen modular energy storage system for commercial and industrial power backup.",
    updatedAt: new Date().toISOString()
  },
  {
    id: "prod-5",
    name: "Unite Galvanized Solar Mounting Structure 5kW",
    category: "Solar Structures",
    brand: "Unite Solar",
    sku: "US-STR-5KW",
    mrp: 14500,
    dealerPrice: 13000,
    marginPercent: 10.3,
    specifications: "Hot Dip Galvanized Iron, 80 Micron Coating, Wind Speed Tested 150 km/h",
    warrantyYears: 15,
    imageUrl: "https://images.unsplash.com/photo-1544724569-5f546fd6f2b5?w=500&auto=format&fit=crop&q=80",
    inStock: true,
    featured: false,
    description: "Pre-fabricated elevated rooftop mounting structure designed for quick installation.",
    updatedAt: new Date().toISOString()
  },
  {
    id: "prod-6",
    name: "Unite All-In-One Solar Street Light 30W LED",
    category: "Solar Street Lights",
    brand: "Havells India",
    sku: "US-LGT-30W",
    mrp: 8500,
    dealerPrice: 7600,
    marginPercent: 10.5,
    specifications: "30W High Lumen LED, Integrated MPPT + PIR Motion Sensor, Lithium Battery",
    warrantyYears: 3,
    imageUrl: "https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?w=500&auto=format&fit=crop&q=80",
    inStock: true,
    featured: false,
    description: "Autofocus solar street lighting unit with automatic dusk-to-dawn operation.",
    updatedAt: new Date().toISOString()
  },
  {
    id: "prod-7",
    name: "Unite Submersible Solar Water Pump 5HP Dual Drive",
    category: "Solar Water Pumps",
    brand: "Godrej Solar",
    sku: "US-PMP-5HP",
    mrp: 115000,
    dealerPrice: 105000,
    marginPercent: 8.7,
    specifications: "5HP Stainless Steel Pump, Hybrid Solar VFD Controller, High Head Capacity",
    warrantyYears: 5,
    imageUrl: "https://images.unsplash.com/photo-1509391365360-2e959784a276?w=500&auto=format&fit=crop&q=80",
    inStock: true,
    featured: true,
    description: "Solar powered agricultural water pump for irrigation and commercial farming.",
    updatedAt: new Date().toISOString()
  },
  {
    id: "prod-8",
    name: "Unite Commercial EV Fast Charger 22kW Dual Gun",
    category: "EV Charging",
    brand: "Havells India",
    sku: "US-EV-22KW",
    mrp: 95000,
    dealerPrice: 86000,
    marginPercent: 9.4,
    specifications: "22kW AC Dual Gun Type-2, RFID & Mobile App Billing, Weatherproof IP65",
    warrantyYears: 3,
    imageUrl: "https://images.unsplash.com/photo-1558441719-6705166e03c0?w=500&auto=format&fit=crop&q=80",
    inStock: true,
    featured: false,
    description: "Public & commercial electric vehicle charging station with automated payment gateway.",
    updatedAt: new Date().toISOString()
  }
];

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
  products: defaultCatalogProducts,
  partnerBrands: [
    {
      id: "brand-1",
      name: "Godrej Solar",
      logo: "https://images.unsplash.com/photo-1509391365360-2e959784a276?w=200&auto=format&fit=crop&q=80",
      category: "Inverters & BESS",
      description: "Premium partner inverters, battery storage and solar solutions."
    },
    {
      id: "brand-2",
      name: "Havells India",
      logo: "https://images.unsplash.com/photo-1544724569-5f546fd6f2b5?w=200&auto=format&fit=crop&q=80",
      category: "Electrical Accessories & Cables",
      description: "Leading electrical switchgear, solar cables, and smart distribution panels."
    },
    {
      id: "brand-3",
      name: "Luminous Power",
      logo: "https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?w=200&auto=format&fit=crop&q=80",
      category: "Inverters & Batteries",
      description: "High performance solar hybrid inverters and long life solar batteries."
    },
    {
      id: "brand-4",
      name: "Waaree Energies",
      logo: "https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=200&auto=format&fit=crop&q=80",
      category: "Solar Modules",
      description: "Tier-1 high efficiency TOPCon & Mono PERC solar PV modules."
    },
    {
      id: "brand-5",
      name: "Exide Solar",
      logo: "https://images.unsplash.com/photo-1617788138017-80ad40651399?w=200&auto=format&fit=crop&q=80",
      category: "Batteries & BESS",
      description: "Tubular & Lithium-ion solar storage battery solutions."
    },
    {
      id: "brand-6",
      name: "Polycab Wires",
      logo: "https://images.unsplash.com/photo-1558441719-6705166e03c0?w=200&auto=format&fit=crop&q=80",
      category: "Cables & MC4 Connectors",
      description: "DC solar wires, earthing kits and protection devices."
    }
  ],
  productCategories: [
    "Solar Modules",
    "Solar Inverters",
    "Batteries",
    "Solar Structures",
    "Solar Street Lights",
    "Solar Water Pumps",
    "EV Charging",
    "BESS (Battery Storage)",
    "Electrical Products",
    "Energy Solutions",
    "Selected Partner Products",
    "Appliances / Other Partner Products"
  ],
  requiredDocuments: [
    "PAN Card of Business / Applicant",
    "GST Registration Certificate",
    "Aadhaar Card of Owner",
    "Store Ownership / Rent Agreement",
    "Bank Statement (Last 6 Months)",
    "Shop Front Photograph"
  ]
};

export const initialSampleApplications: FranchiseApplication[] = [
  {
    id: "US-FR-842109",
    createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 86400000).toISOString(),
    status: "Site Visit",
    termsAgreed: true,
    assignedSalesperson: "Rajesh Kumar (Jaipur Zone)",
    internalNotes: "Prime location in Tonk Road electrical market. Strong local network, 12 years in business.",
    applicant: {
      fullName: "Manoj Sharma",
      mobileNumber: "9829012345",
      whatsAppNumber: "9829012345",
      email: "manoj.sharma@sharmaelectric.in",
      dateOfBirth: "1982-05-14",
      residentialAddress: "B-42, Malviya Nagar",
      city: "Jaipur",
      state: "Rajasthan",
      pinCode: "302017",
      mobileVerified: true
    },
    business: {
      businessName: "Sharma Electricals & Inverters",
      businessType: "Electrical Store",
      yearsInBusiness: "12 Years",
      annualTurnoverRange: "₹50 Lakhs - ₹1 Crore",
      gstAvailable: true,
      gstNumber: "08AABCU9603R1ZM",
      panAvailable: true,
      panNumber: "AABCU9603R",
      existingDealerships: "Havells, Luminous, Microtek",
      numberOfEmployees: "6 Staff",
      customerBaseEstimate: "350+ monthly repeat clients"
    },
    store: {
      storeAddress: "14-A, Tonk Road Main Market, Near Laxmi Mandir Cinema",
      storeAreaSqFt: 850,
      ownershipType: "Owned",
      frontageFt: 25,
      storageAreaSqFt: 400,
      parkingAvailable: true,
      numberOfFloors: 2,
      googleMapsUrl: "https://maps.google.com/?q=26.8854,75.8080",
      latitude: 26.8854,
      longitude: 75.8080,
      locationAddressTag: "Tonk Road, Jaipur, Rajasthan"
    },
    photos: {
      applicantPhoto: {
        id: "p1",
        title: "Applicant Photo",
        required: true,
        dataUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80",
        timestamp: "2026-08-10 11:30 AM",
        locationTag: "Jaipur, RJ"
      },
      frontElevation: {
        id: "p2",
        title: "Front Elevation",
        required: true,
        dataUrl: "https://images.unsplash.com/photo-1582037928769-181f2644ecb7?w=400&auto=format&fit=crop&q=80",
        timestamp: "2026-08-10 11:35 AM",
        locationTag: "Tonk Rd, Jaipur"
      },
      storeInterior: {
        id: "p3",
        title: "Store Interior",
        required: true,
        dataUrl: "https://images.unsplash.com/photo-1528698827591-e19ccd7bc23d?w=400&auto=format&fit=crop&q=80",
        timestamp: "2026-08-10 11:38 AM",
        locationTag: "Tonk Rd, Jaipur"
      }
    },
    investment: {
      investmentRange: "₹10–25 Lakhs",
      franchiseFeeReadiness: true,
      workingCapitalAvailable: "₹15 Lakhs",
      expectedMonthlyInvestment: "₹2 Lakhs",
      financingRequired: true,
      loanAssistanceRequested: true
    },
    potential: {
      monthlyCustomersServed: "250–500",
      sellsElectricalProducts: true,
      hasSalesStaff: true,
      hasInstallationTechnicians: true,
      hasDeliveryVehicle: true,
      hasSolarExperience: true
    },
    territory: {
      preferredCity: "Jaipur",
      district: "Jaipur Urban",
      pinCode: "302017",
      preferredTerritoryArea: "Malviya Nagar & Sanganer Zone",
      nearbyTowns: "Chaksu, Phagi",
      existingUniteFranchiseKnown: false
    },
    salesAssessment: {
      leadSource: "Direct Shop Visit",
      salespersonName: "Rajesh Kumar",
      territoryName: "Jaipur Zone",
      siteVisitDate: "2026-08-10",
      locationQualityScore: 19,
      businessQualityScore: 18,
      investmentCapabilityScore: 18,
      customerNetworkScore: 14,
      infrastructureScore: 9,
      solarPotentialScore: 14,
      competitionDetails: "2 small local non-branded installers nearby.",
      recommendedFranchiseLevel: "Standard Partner",
      salespersonRemarks: "Top candidate for Jaipur urban center. Ready to sign agreement next week.",
      totalScore: 92
    }
  },
  {
    id: "US-FR-719302",
    createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 86400000).toISOString(),
    status: "Under Evaluation",
    termsAgreed: true,
    assignedSalesperson: "Amit Verma (Lucknow Zone)",
    internalNotes: "Strong applicant in Hazratganj area, expanding into solar pump & rooftop.",
    applicant: {
      fullName: "Sanjay Gupta",
      mobileNumber: "9415019876",
      whatsAppNumber: "9415019876",
      email: "sanjay@guptahardware.com",
      dateOfBirth: "1978-11-22",
      residentialAddress: "12/A Park Road",
      city: "Lucknow",
      state: "Uttar Pradesh",
      pinCode: "226001",
      mobileVerified: true
    },
    business: {
      businessName: "Gupta Hardware & Energy Solutions",
      businessType: "Inverter Dealer",
      yearsInBusiness: "18 Years",
      annualTurnoverRange: "₹1 Crore+",
      gstAvailable: true,
      gstNumber: "09AAGFG8841F1ZK",
      panAvailable: true,
      panNumber: "AAGFG8841F",
      existingDealerships: "Exide, Su-Kam, Godrej",
      numberOfEmployees: "10 Staff",
      customerBaseEstimate: "600+ monthly clients"
    },
    store: {
      storeAddress: "Shop No 4, Commercial Complex, Hazratganj",
      storeAreaSqFt: 1200,
      ownershipType: "Owned",
      frontageFt: 32,
      storageAreaSqFt: 600,
      parkingAvailable: true,
      numberOfFloors: 2,
      latitude: 26.8467,
      longitude: 80.9462,
      locationAddressTag: "Hazratganj, Lucknow, UP"
    },
    photos: {
      frontElevation: {
        id: "p2",
        title: "Front Elevation",
        required: true,
        dataUrl: "https://images.unsplash.com/photo-1577495508048-b635879837f1?w=400&auto=format&fit=crop&q=80",
        timestamp: "2026-08-08 03:20 PM",
        locationTag: "Lucknow, UP"
      }
    },
    investment: {
      investmentRange: "₹25–50 Lakhs",
      franchiseFeeReadiness: true,
      workingCapitalAvailable: "₹30 Lakhs",
      expectedMonthlyInvestment: "₹5 Lakhs",
      financingRequired: false,
      loanAssistanceRequested: false
    },
    potential: {
      monthlyCustomersServed: "500+",
      sellsElectricalProducts: true,
      hasSalesStaff: true,
      hasInstallationTechnicians: true,
      hasDeliveryVehicle: true,
      hasSolarExperience: true
    },
    territory: {
      preferredCity: "Lucknow",
      district: "Lucknow",
      pinCode: "226001",
      preferredTerritoryArea: "Central Lucknow & Barabanki Road",
      nearbyTowns: "Sitapur, Unnao",
      existingUniteFranchiseKnown: false
    },
    salesAssessment: {
      leadSource: "Exhibition Lead",
      salespersonName: "Amit Verma",
      territoryName: "Lucknow Zone",
      siteVisitDate: "2026-08-08",
      locationQualityScore: 20,
      businessQualityScore: 19,
      investmentCapabilityScore: 20,
      customerNetworkScore: 15,
      infrastructureScore: 10,
      solarPotentialScore: 14,
      competitionDetails: "1 local battery shop offering solar.",
      recommendedFranchiseLevel: "Master Franchise",
      salespersonRemarks: "High volume opportunity. Recommend fast approval.",
      totalScore: 98
    }
  },
  {
    id: "US-FR-610482",
    createdAt: new Date(Date.now() - 7 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 3 * 86400000).toISOString(),
    status: "Approved",
    termsAgreed: true,
    assignedSalesperson: "Siddharth Patel (Surat Zone)",
    internalNotes: "Approval issued by Zonal Head. Payment token expected tomorrow.",
    applicant: {
      fullName: "Ketan Patel",
      mobileNumber: "9898011223",
      whatsAppNumber: "9898011223",
      email: "ketan@patelpower.in",
      dateOfBirth: "1985-08-09",
      residentialAddress: "502, Green Avenue, Adajan",
      city: "Surat",
      state: "Gujarat",
      pinCode: "395009",
      mobileVerified: true
    },
    business: {
      businessName: "Patel Power Solutions",
      businessType: "Building Material Dealer",
      yearsInBusiness: "9 Years",
      annualTurnoverRange: "₹50 Lakhs - ₹1 Crore",
      gstAvailable: true,
      gstNumber: "24AAECP1122Q1ZH",
      panAvailable: true,
      panNumber: "AAECP1122Q",
      existingDealerships: "Polycab, Astral, Anchor",
      numberOfEmployees: "5 Staff",
      customerBaseEstimate: "200 monthly clients"
    },
    store: {
      storeAddress: "G-11, Silicon Shoppers, Udhna Main Road",
      storeAreaSqFt: 650,
      ownershipType: "Rented",
      frontageFt: 20,
      storageAreaSqFt: 300,
      parkingAvailable: true,
      numberOfFloors: 1,
      latitude: 21.1702,
      longitude: 72.8311,
      locationAddressTag: "Surat, Gujarat"
    },
    photos: {},
    investment: {
      investmentRange: "₹10–25 Lakhs",
      franchiseFeeReadiness: true,
      workingCapitalAvailable: "₹10 Lakhs",
      expectedMonthlyInvestment: "₹1.5 Lakhs",
      financingRequired: true,
      loanAssistanceRequested: true
    },
    potential: {
      monthlyCustomersServed: "100–250",
      sellsElectricalProducts: true,
      hasSalesStaff: true,
      hasInstallationTechnicians: false,
      hasDeliveryVehicle: true,
      hasSolarExperience: false
    },
    territory: {
      preferredCity: "Surat",
      district: "Surat Urban",
      pinCode: "395009",
      preferredTerritoryArea: "Adajan - Rander Belt",
      nearbyTowns: "Olpad, Kamrej",
      existingUniteFranchiseKnown: false
    },
    salesAssessment: {
      leadSource: "Direct Inquiry",
      salespersonName: "Siddharth Patel",
      territoryName: "Surat Zone",
      siteVisitDate: "2026-08-05",
      locationQualityScore: 17,
      businessQualityScore: 16,
      investmentCapabilityScore: 17,
      customerNetworkScore: 13,
      infrastructureScore: 8,
      solarPotentialScore: 13,
      competitionDetails: "Moderate solar adoption in area.",
      recommendedFranchiseLevel: "Standard Partner",
      salespersonRemarks: "Approved by Zonal Lead. High motivation.",
      totalScore: 84
    }
  }
];

export const initialFollowUps: FollowUpItem[] = [
  {
    id: "f-1",
    applicationId: "US-FR-842109",
    applicantName: "Manoj Sharma",
    businessName: "Sharma Electricals & Inverters",
    type: "Store Visit",
    scheduledDate: new Date(Date.now() + 86400000).toISOString().split("T")[0],
    scheduledTime: "11:30 AM",
    salesperson: "Rajesh Kumar",
    notes: "Review store signboard measurements and finalize franchise agreement draft.",
    completed: false
  },
  {
    id: "f-2",
    applicationId: "US-FR-719302",
    applicantName: "Sanjay Gupta",
    businessName: "Gupta Hardware & Energy Solutions",
    type: "Agreement Discussion",
    scheduledDate: new Date(Date.now() + 2 * 86400000).toISOString().split("T")[0],
    scheduledTime: "03:00 PM",
    salesperson: "Amit Verma",
    notes: "Present Master Franchise commercial terms and territory map.",
    completed: false
  },
  {
    id: "f-3",
    applicationId: "US-FR-610482",
    applicantName: "Ketan Patel",
    businessName: "Patel Power Solutions",
    type: "Payment Follow-up",
    scheduledDate: new Date().toISOString().split("T")[0],
    scheduledTime: "04:30 PM",
    salesperson: "Siddharth Patel",
    notes: "Collect token deposit payment via NEFT/Cheque for franchise allocation.",
    completed: false
  }
];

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
    monthlyRevenuePotential: "₹25–35 Lakhs"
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
    monthlyRevenuePotential: "₹30–45 Lakhs"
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
    monthlyRevenuePotential: "₹18–28 Lakhs"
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
    monthlyRevenuePotential: "₹22–32 Lakhs"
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
    monthlyRevenuePotential: "₹15–25 Lakhs"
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
    monthlyRevenuePotential: "₹35–50 Lakhs"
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
    monthlyRevenuePotential: "₹20–30 Lakhs"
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
    monthlyRevenuePotential: "₹25–40 Lakhs"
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
    monthlyRevenuePotential: "₹30–45 Lakhs"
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
    monthlyRevenuePotential: "₹18–28 Lakhs"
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
    monthlyRevenuePotential: "₹25–38 Lakhs"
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
    monthlyRevenuePotential: "₹40–60 Lakhs"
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
    monthlyRevenuePotential: "₹18–26 Lakhs"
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
    monthlyRevenuePotential: "₹25–35 Lakhs"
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
    monthlyRevenuePotential: "₹20–30 Lakhs"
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
    monthlyRevenuePotential: "₹30–50 Lakhs"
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
    monthlyRevenuePotential: "₹18–25 Lakhs"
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
    monthlyRevenuePotential: "₹45–70 Lakhs"
  }
];
