import {
  EnergyProjectListing,
  EnergyBuyerProfile,
  EnergyRequirementPosting,
  MarketplaceEOI,
  MarketplaceRFQ,
  EPCProviderProfile,
  EquipmentSupplierListing,
  BESSOpportunity,
  EVChargingStation,
  EnergyContractRecord,
  OpenAccessOpportunity,
  GroupCaptiveRecord,
  DigitalDealRoom,
  FranchiseOriginatorRecord,
  MarketplaceRevenueSummary,
  MarketplaceDisputeRecord,
  MarketplaceComplianceCheck,
  StateEnergyPolicyWatch,
  EnergyMarketplaceEvent
} from "../types.js";

// 1. SAMPLE VERIFIED & LISTED ENERGY PROJECTS
export const sampleEnergyProjects: EnergyProjectListing[] = [
  {
    id: "PRJ-SOL-100-AP",
    title: "100 MW Rayalaseema Mega Ultra Solar Park",
    category: "SOLAR_PARK",
    developerName: "Unite CleanTech Energy Infra Ltd",
    ownerName: "Rayalaseema Solar SPV 1",
    location: "Anantapur Industrial Solar Zone",
    state: "Andhra Pradesh",
    district: "Anantapur",
    latitude: 14.6819,
    longitude: 77.6006,
    technical: {
      dcCapacityMw: 120.0,
      acCapacityMw: 100.0,
      moduleTech: "TopCon Bifacial N-Type 585Wp (Waaree/Adani)",
      inverterTech: "Sungrow Central 3.125 MVA Inverter Stations",
      gridConnectivity: "220 kV PGCIL Inter-State Transmission Substation",
      evacuationSubstationKv: 220,
      codStatus: "OPERATIONAL",
      landAreaAcres: 480,
      landStatus: "Government Industrial Solar Park Leased 30 Years",
      interconnectionStatus: "Fully Charged & Operational with Bay Allocation",
      expectedAnnualGenMwh: 182000
    },
    commercial: {
      totalCapacityMw: 100.0,
      availableCapacityMw: 35.0,
      minOfftakeMw: 2.0,
      expectedTariffInrPerKwh: 3.45,
      ppaModel: "GROUP_CAPTIVE",
      contractPeriodYears: 25,
      targetCodDate: "2025-11-15",
      buyerEligibilityRequirements: "C&I High-Tension HT-1/HT-2 Consumers with >1 MVA Contract Demand in Southern/Western Grid"
    },
    documents: [
      {
        id: "DOC-DPR-01",
        title: "Detailed Project Report & Solar Irradiation PVSyst",
        docType: "DPR",
        fileUrl: "/docs/dpr_rayalaseema_100mw.pdf",
        verifiedStatus: "VERIFIED",
        verifiedBy: "Unite Energy Technical Cell - Er. V. Sharma",
        date: "2026-01-10",
        hash: "sha256-a9b8c7e1f40283",
        isConfidential: true
      },
      {
        id: "DOC-GRID-02",
        title: "CTU Interconnection Feasibility & Bay Allocation Order",
        docType: "GRID_CONNECTIVITY",
        fileUrl: "/docs/ctu_bay_allocation_220kv.pdf",
        verifiedStatus: "VERIFIED",
        verifiedBy: "APTRANSCO Liaison Cell",
        date: "2025-12-04",
        hash: "sha256-ff718274ac0981",
        isConfidential: false
      },
      {
        id: "DOC-LAND-03",
        title: "APEDA Solar Park Lease Deed & Possession Certificate",
        docType: "LAND_DOCUMENTS",
        fileUrl: "/docs/land_possession_anantapur.pdf",
        verifiedStatus: "VERIFIED",
        verifiedBy: "District Revenue Officer & Legal Counsel",
        date: "2025-10-18",
        hash: "sha256-88ab7766c12345",
        isConfidential: true
      }
    ],
    verification: {
      level: "VERIFIED_PROJECT",
      verifiedBy: "Dr. K. Ramanathan (Chief Due Diligence Officer)",
      verificationDate: "2026-02-15",
      developerChecklist: { passed: true, score: 96, notes: "Audited financial track record with 450MW+ operating assets." },
      landChecklist: { passed: true, score: 100, notes: "Clear title, single boundary wall, encumbrance free." },
      gridChecklist: { passed: true, score: 98, notes: "220kV dedicated bay with SCADA telemetry integrated." },
      approvalsChecklist: { passed: true, score: 95, notes: "CEIG inspection completed, Consent to Operate granted." },
      technicalChecklist: { passed: true, score: 94, notes: "Bifacial tracker design with 23.4% CUF tested in PVSyst." },
      commercialChecklist: { passed: true, score: 92, notes: "Group captive 26% equity structure pre-validated by counsel." }
    },
    riskScore: {
      overallRisk: "LOW",
      landScore: 98,
      gridScore: 97,
      approvalsScore: 95,
      financialScore: 92,
      disclaimer: "Algorithmic risk evaluation based on verified government clearances and grid synchronization records."
    },
    trustScore: 98,
    viewCount: 1420,
    eoiCount: 18,
    rfqCount: 6,
    isDemoData: false
  },
  {
    id: "PRJ-HYB-50-GJ",
    title: "50 MW Wind-Solar Hybrid Kutch Grid Feed",
    category: "WIND_SOLAR_HYBRID",
    developerName: "Kutch Renewable Assets SPV",
    ownerName: "Western Wind-Sun Infra Pvt Ltd",
    location: "Khavda Renewable Energy Zone",
    state: "Gujarat",
    district: "Kutch",
    latitude: 23.8500,
    longitude: 69.7500,
    technical: {
      dcCapacityMw: 65.0,
      acCapacityMw: 50.0,
      moduleTech: "Mono PERC 550Wp Solar + Suzlon 3.0MW Wind Turbines",
      inverterTech: "ABB Utility Grade Converter Systems",
      gridConnectivity: "400/220 kV GETCO Substation Interconnection",
      evacuationSubstationKv: 400,
      codStatus: "UNDER_CONSTRUCTION",
      landAreaAcres: 320,
      landStatus: "Government Allotted Waste Land 35 Years Lease",
      interconnectionStatus: "Grid connectivity approval received from GETCO",
      expectedAnnualGenMwh: 148000
    },
    commercial: {
      totalCapacityMw: 50.0,
      availableCapacityMw: 25.0,
      minOfftakeMw: 5.0,
      expectedTariffInrPerKwh: 3.65,
      ppaModel: "PPA_THIRD_PARTY",
      contractPeriodYears: 20,
      targetCodDate: "2026-12-30",
      buyerEligibilityRequirements: "Industrial heavy manufacturing & automotive clusters in Gujarat/Maharashtra requiring RTC round-the-clock green power"
    },
    documents: [
      {
        id: "DOC-HYB-01",
        title: "GETCO Grid Evacuation Agreement & Load Flow Studies",
        docType: "GRID_CONNECTIVITY",
        fileUrl: "/docs/getco_grid_evacuation.pdf",
        verifiedStatus: "VERIFIED",
        verifiedBy: "State Transmission Authority",
        date: "2026-01-20",
        hash: "sha256-55aa44bb33cc22",
        isConfidential: false
      }
    ],
    verification: {
      level: "LEVEL_3_COMMERCIAL_DILIGENCE",
      verifiedBy: "Er. Ramesh Kulkarni (Head Technical DD)",
      verificationDate: "2026-03-01",
      developerChecklist: { passed: true, score: 92, notes: "Joint venture with tier-1 wind OEM." },
      landChecklist: { passed: true, score: 90, notes: "Land lease deed signed with revenue stamp." },
      gridChecklist: { passed: true, score: 95, notes: "GETCO substation bay construction 60% complete." },
      approvalsChecklist: { passed: true, score: 88, notes: "Forest & civil aviation NOCs granted." },
      technicalChecklist: { passed: true, score: 90, notes: "Blended hybrid CUF 42% modeled." },
      commercialChecklist: { passed: true, score: 89, notes: "Third-party PPA draft under legal review." }
    },
    riskScore: {
      overallRisk: "LOW",
      landScore: 92,
      gridScore: 94,
      approvalsScore: 90,
      financialScore: 88,
      disclaimer: "Under construction with COD target Q4 2026. High wind/solar co-location yield."
    },
    trustScore: 93,
    viewCount: 980,
    eoiCount: 12,
    rfqCount: 4,
    isDemoData: false
  },
  {
    id: "PRJ-BESS-20-TS",
    title: "20 MW / 40 MWh Hyderabad Industrial BESS Storage Hub",
    category: "BESS_STORAGE",
    developerName: "Unite Grid Storage Technologies",
    ownerName: "Hyderabad Green Storage Infra",
    location: "Pashamylaram Industrial Estate",
    state: "Telangana",
    district: "Sangareddy",
    latitude: 17.5234,
    longitude: 78.1920,
    technical: {
      dcCapacityMw: 25.0,
      acCapacityMw: 20.0,
      moduleTech: "CATL Lithium Iron Phosphate (LFP) Liquid-Cooled Enclosures",
      inverterTech: "Tesla / Kehua Bi-directional PCS Inverters",
      gridConnectivity: "33 kV Dedicated Feeder from 132/33 kV TSIIC Substation",
      evacuationSubstationKv: 33,
      codStatus: "OPERATIONAL",
      landAreaAcres: 12,
      landStatus: "TSIIC Industrial Freehold Land",
      interconnectionStatus: "Energized & providing peak shaving services",
      expectedAnnualGenMwh: 28000
    },
    commercial: {
      totalCapacityMw: 20.0,
      availableCapacityMw: 8.0,
      minOfftakeMw: 1.0,
      expectedTariffInrPerKwh: 4.80,
      ppaModel: "RESCO",
      contractPeriodYears: 12,
      targetCodDate: "2025-08-10",
      buyerEligibilityRequirements: "Pharmaceutical, semiconductor, and data center plants requiring zero millisecond backup and TOU peak tariff arbitrage"
    },
    documents: [
      {
        id: "DOC-BESS-01",
        title: "Fire Safety NFPA 855 & CEIG Battery Storage Clearance",
        docType: "APPROVALS",
        fileUrl: "/docs/bess_fire_safety_ceig.pdf",
        verifiedStatus: "VERIFIED",
        verifiedBy: "State Disaster Management & CEIG",
        date: "2025-07-28",
        hash: "sha256-3399bb11ee77aa",
        isConfidential: false
      }
    ],
    verification: {
      level: "VERIFIED_PROJECT",
      verifiedBy: "Dr. K. Ramanathan",
      verificationDate: "2025-09-01",
      developerChecklist: { passed: true, score: 98, notes: "Top tier LFP system with 6000 cycle warranty." },
      landChecklist: { passed: true, score: 100, notes: "Industrial zone freehold." },
      gridChecklist: { passed: true, score: 97, notes: "Dual dedicated 33kV express feeders." },
      approvalsChecklist: { passed: true, score: 96, notes: "All industrial & fire NOCs validated." },
      technicalChecklist: { passed: true, score: 99, notes: "91% round trip efficiency (RTE) logged." },
      commercialChecklist: { passed: true, score: 94, notes: "Active contracts with 3 pharma majors." }
    },
    riskScore: {
      overallRisk: "LOW",
      landScore: 100,
      gridScore: 98,
      approvalsScore: 97,
      financialScore: 94,
      disclaimer: "Fully operational battery energy storage system with real-time SCADA telemetry."
    },
    trustScore: 97,
    viewCount: 1650,
    eoiCount: 22,
    rfqCount: 9,
    isDemoData: false
  },
  {
    id: "PRJ-EV-HUB-MH",
    title: "Pune-Mumbai Expressway Fast Charging Fleet Hub (2.4 MW)",
    category: "EV_CHARGING",
    developerName: "Unite EV FastGrid Networks",
    ownerName: "Expressway EV Corridors Ltd",
    location: "Urse Toll Plaza Corridor",
    state: "Maharashtra",
    district: "Pune",
    latitude: 18.7200,
    longitude: 73.6800,
    technical: {
      dcCapacityMw: 3.0,
      acCapacityMw: 2.4,
      moduleTech: "360 kW Dual Gun CCS2 Liquid-Cooled Ultra-Fast Chargers + 500 kW Rooftop Solar Canopy",
      inverterTech: "Delta / ABB Megawatt EV Rectifier Units",
      gridConnectivity: "22 kV Dedicated Express Feeder from MSEDCL",
      evacuationSubstationKv: 22,
      codStatus: "OPERATIONAL",
      landAreaAcres: 3.5,
      landStatus: "MSRDC Highway Commercial Concession 15 Years",
      interconnectionStatus: "Fully synchronized with live OCPP 2.0.1 Central CMS",
      expectedAnnualGenMwh: 12500
    },
    commercial: {
      totalCapacityMw: 2.4,
      availableCapacityMw: 1.0,
      minOfftakeMw: 0.2,
      expectedTariffInrPerKwh: 14.50,
      ppaModel: "CAPEX_SALE",
      contractPeriodYears: 10,
      targetCodDate: "2025-10-01",
      buyerEligibilityRequirements: "Commercial logistics fleets, bus operators, intercity cab aggregators, and private EV charging networks"
    },
    documents: [
      {
        id: "DOC-EV-01",
        title: "MSRDC Concession Agreement & DISCOM Load Sanction",
        docType: "APPROVALS",
        fileUrl: "/docs/msrdc_concession_pune.pdf",
        verifiedStatus: "VERIFIED",
        verifiedBy: "Maharashtra State Road Development Corp",
        date: "2025-08-15",
        hash: "sha256-66442299887711",
        isConfidential: false
      }
    ],
    verification: {
      level: "VERIFIED_PROJECT",
      verifiedBy: "Er. S. Deshmukh",
      verificationDate: "2025-10-12",
      developerChecklist: { passed: true, score: 94, notes: "OCPP 2.0.1 cloud integrated with fast payment gateway." },
      landChecklist: { passed: true, score: 96, notes: "Prime expressway frontage with dedicated parking bays." },
      gridChecklist: { passed: true, score: 95, notes: "Dedicated 22kV transformer with auto-switchover DG." },
      approvalsChecklist: { passed: true, score: 92, notes: "MSEDCL industrial EV tariff applied." },
      technicalChecklist: { passed: true, score: 95, notes: "Liquid cooled dispensers supporting 800V vehicles." },
      commercialChecklist: { passed: true, score: 93, notes: "Fleet off-take contracts signed with 2 logistics firms." }
    },
    riskScore: {
      overallRisk: "LOW",
      landScore: 96,
      gridScore: 95,
      approvalsScore: 94,
      financialScore: 92,
      disclaimer: "Prime highway charging hub generating verified daily recurring commercial revenue."
    },
    trustScore: 95,
    viewCount: 1120,
    eoiCount: 14,
    rfqCount: 7,
    isDemoData: false
  },
  {
    id: "PRJ-SOL-OPEN-KA",
    title: "40 MW Open Access Solar Power Park Bellary",
    category: "OPEN_ACCESS_SOLAR",
    developerName: "Karnataka SunGrid Utilities",
    ownerName: "Bellary Solar Energy Park SPV",
    location: "Kudligi Solar Cluster",
    state: "Karnataka",
    district: "Bellary",
    latitude: 14.9000,
    longitude: 76.3800,
    technical: {
      dcCapacityMw: 48.0,
      acCapacityMw: 40.0,
      moduleTech: "Bifacial Mono PERC 540Wp with Single-Axis Trackers",
      inverterTech: "SMA Solar Central Station 2500-EV",
      gridConnectivity: "110 kV KPTCL Substation Line",
      evacuationSubstationKv: 110,
      codStatus: "DEVELOPMENT",
      landAreaAcres: 190,
      landStatus: "Private Aggregated Agricultural Converted Land",
      interconnectionStatus: "Stage-1 Connectivity in-principle approval granted",
      expectedAnnualGenMwh: 76000
    },
    commercial: {
      totalCapacityMw: 40.0,
      availableCapacityMw: 40.0,
      minOfftakeMw: 2.0,
      expectedTariffInrPerKwh: 3.55,
      ppaModel: "PPA_THIRD_PARTY",
      contractPeriodYears: 25,
      targetCodDate: "2027-03-31",
      buyerEligibilityRequirements: "Bangalore and Mysore IT parks, textile mills, cement plants with BESCOM/HESCOM connected high-tension load"
    },
    documents: [
      {
        id: "DOC-KA-01",
        title: "KPTCL In-Principle Connectivity Feasibility Approval",
        docType: "GRID_CONNECTIVITY",
        fileUrl: "/docs/kptcl_inprinciple_bellary.pdf",
        verifiedStatus: "VERIFIED",
        verifiedBy: "KPTCL Planning Division",
        date: "2026-02-02",
        hash: "sha256-44771122883399",
        isConfidential: false
      }
    ],
    verification: {
      level: "LEVEL_2_TECHNICAL_DOCS",
      verifiedBy: "Er. V. Sharma",
      verificationDate: "2026-02-28",
      developerChecklist: { passed: true, score: 88, notes: "Land acquisition 85% completed." },
      landChecklist: { passed: true, score: 85, notes: "Section 109 conversion orders in final stages." },
      gridChecklist: { passed: true, score: 89, notes: "Stage 1 approved, Stage 2 line survey underway." },
      approvalsChecklist: { passed: true, score: 82, notes: "Gram Panchayat NOC received." },
      technicalChecklist: { passed: true, score: 90, notes: "High solar DNI zone with tracker advantage." },
      commercialChecklist: { passed: true, score: 84, notes: "Indicative PPA draft prepared for C&I offtakers." }
    },
    riskScore: {
      overallRisk: "MEDIUM",
      landScore: 84,
      gridScore: 88,
      approvalsScore: 80,
      financialScore: 82,
      disclaimer: "Development stage project. Land conversion and Stage-2 grid bay works progressing on schedule."
    },
    trustScore: 87,
    viewCount: 740,
    eoiCount: 8,
    rfqCount: 2,
    isDemoData: false
  }
];

// 2. SAMPLE ENERGY BUYERS (C&I, INDUSTRIAL, SMES)
export const sampleEnergyBuyers: EnergyBuyerProfile[] = [
  {
    id: "BUYER-HYD-PHARMA",
    companyName: "Dr. Apex BioPharma Industries Ltd",
    industryType: "Pharmaceutical & Life Sciences",
    state: "Telangana",
    district: "Sangareddy",
    city: "Hyderabad",
    annualEnergyConsumptionMwh: 45000,
    contractDemandKva: 8000,
    currentGridTariffInr: 8.20,
    targetRenewablePercentage: 80,
    preferredProjectLocations: ["Telangana", "Andhra Pradesh", "Karnataka"],
    requiredCapacityMw: 15.0,
    preferredPpaTenureYears: 20,
    commercialPreference: "GROUP_CAPTIVE",
    isVerified: true
  },
  {
    id: "BUYER-PUNE-AUTO",
    companyName: "Precision Auto Engineering Corp",
    industryType: "Automotive Component Manufacturing",
    state: "Maharashtra",
    district: "Pune",
    city: "Chakan",
    annualEnergyConsumptionMwh: 28000,
    contractDemandKva: 5000,
    currentGridTariffInr: 9.10,
    targetRenewablePercentage: 100,
    preferredProjectLocations: ["Maharashtra", "Gujarat"],
    requiredCapacityMw: 10.0,
    preferredPpaTenureYears: 15,
    commercialPreference: "PPA_THIRD_PARTY",
    isVerified: true
  },
  {
    id: "BUYER-BLR-TECH",
    companyName: "Nova Data Centers India Pvt Ltd",
    industryType: "Cloud Data Centers & IT",
    state: "Karnataka",
    district: "Bangalore Urban",
    city: "Whitefield, Bangalore",
    annualEnergyConsumptionMwh: 120000,
    contractDemandKva: 25000,
    currentGridTariffInr: 7.90,
    targetRenewablePercentage: 100,
    preferredProjectLocations: ["Karnataka", "Andhra Pradesh", "Tamil Nadu"],
    requiredCapacityMw: 40.0,
    preferredPpaTenureYears: 25,
    commercialPreference: "GROUP_CAPTIVE",
    isVerified: true
  },
  {
    id: "BUYER-AHM-TEXTILE",
    companyName: "Gujarat Heritage Spinners Ltd",
    industryType: "Textiles & Cotton Mills",
    state: "Gujarat",
    district: "Ahmedabad",
    city: "Sanand",
    annualEnergyConsumptionMwh: 18000,
    contractDemandKva: 3200,
    currentGridTariffInr: 7.60,
    targetRenewablePercentage: 70,
    preferredProjectLocations: ["Gujarat", "Rajasthan"],
    requiredCapacityMw: 6.0,
    preferredPpaTenureYears: 12,
    commercialPreference: "RESCO",
    isVerified: true
  }
];

// 3. SAMPLE ENERGY REQUIREMENT POSTINGS (REQUEST POWER)
export const sampleEnergyRequirements: EnergyRequirementPosting[] = [
  {
    id: "REQ-2026-001",
    buyerId: "BUYER-HYD-PHARMA",
    buyerCompanyName: "Dr. Apex BioPharma Industries Ltd",
    requiredCapacityMw: 15.0,
    energyCategory: "GROUP_CAPTIVE",
    preferredStates: ["Telangana", "Andhra Pradesh"],
    ppaTenureYears: 20,
    maxTariffInrPerKwh: 3.80,
    targetCod: "2026-09-01",
    buyerIndustry: "Pharmaceutical Manufacturing",
    status: "ACTIVE",
    createdAt: "2026-02-10T11:00:00Z"
  },
  {
    id: "REQ-2026-002",
    buyerId: "BUYER-PUNE-AUTO",
    buyerCompanyName: "Precision Auto Engineering Corp",
    requiredCapacityMw: 10.0,
    energyCategory: "WIND_SOLAR_HYBRID",
    preferredStates: ["Maharashtra", "Gujarat"],
    ppaTenureYears: 15,
    maxTariffInrPerKwh: 3.90,
    targetCod: "2026-12-01",
    buyerIndustry: "Automotive Manufacturing",
    status: "MATCHED",
    createdAt: "2026-02-18T14:30:00Z"
  },
  {
    id: "REQ-2026-003",
    buyerId: "BUYER-BLR-TECH",
    buyerCompanyName: "Nova Data Centers India Pvt Ltd",
    requiredCapacityMw: 40.0,
    energyCategory: "SOLAR_PARK",
    preferredStates: ["Andhra Pradesh", "Karnataka"],
    ppaTenureYears: 25,
    maxTariffInrPerKwh: 3.50,
    targetCod: "2026-06-30",
    buyerIndustry: "Cloud Data Center",
    status: "IN_NEGOTIATION",
    createdAt: "2026-01-15T09:15:00Z"
  }
];

// 4. SAMPLE EXPRESSIONS OF INTEREST (EOI)
export const sampleMarketplaceEOIs: MarketplaceEOI[] = [
  {
    id: "EOI-2026-8801",
    projectId: "PRJ-SOL-100-AP",
    projectTitle: "100 MW Rayalaseema Mega Ultra Solar Park",
    buyerId: "BUYER-HYD-PHARMA",
    buyerCompanyName: "Dr. Apex BioPharma Industries Ltd",
    contactPerson: "Rajesh Varma (VP Operations)",
    contactPhone: "+91 98490 11223",
    contactEmail: "rvarma@apexbiopharma.com",
    requestedCapacityMw: 15.0,
    proposedTariffInrPerKwh: 3.40,
    expectedTenureYears: 20,
    targetOfftakeDate: "2026-08-01",
    specialRequirements: "Requires Group Captive 26% equity structure with APTRANSCO to TG DISCOM inter-state drawal settlement.",
    status: "SHORTLISTED",
    submittedAt: "2026-02-12T10:30:00Z",
    updatedAt: "2026-02-20T16:00:00Z"
  },
  {
    id: "EOI-2026-8802",
    projectId: "PRJ-HYB-50-GJ",
    projectTitle: "50 MW Wind-Solar Hybrid Kutch Grid Feed",
    buyerId: "BUYER-PUNE-AUTO",
    buyerCompanyName: "Precision Auto Engineering Corp",
    contactPerson: "Siddharth Patil (Head Plant Infrastructure)",
    contactPhone: "+91 98220 44556",
    contactEmail: "s.patil@precisionauto.in",
    requestedCapacityMw: 10.0,
    proposedTariffInrPerKwh: 3.65,
    expectedTenureYears: 15,
    targetOfftakeDate: "2026-12-01",
    specialRequirements: "Round-the-clock blend to meet 85% plant load during night shift automotive pressing operations.",
    status: "NEGOTIATION",
    submittedAt: "2026-02-22T14:10:00Z",
    updatedAt: "2026-03-02T11:45:00Z"
  },
  {
    id: "EOI-2026-8803",
    projectId: "PRJ-BESS-20-TS",
    projectTitle: "20 MW / 40 MWh Hyderabad Industrial BESS Storage Hub",
    buyerId: "BUYER-HYD-PHARMA",
    buyerCompanyName: "Dr. Apex BioPharma Industries Ltd",
    contactPerson: "Rajesh Varma (VP Operations)",
    contactPhone: "+91 98490 11223",
    contactEmail: "rvarma@apexbiopharma.com",
    requestedCapacityMw: 4.0,
    proposedTariffInrPerKwh: 4.75,
    expectedTenureYears: 10,
    targetOfftakeDate: "2026-05-01",
    specialRequirements: "Dedicated 4 MWh capacity reservation during 6 PM - 10 PM peak tariff slot to eliminate ₹12/unit grid surcharge.",
    status: "SHORTLISTED",
    submittedAt: "2026-02-15T08:20:00Z",
    updatedAt: "2026-02-28T09:30:00Z"
  }
];

// 5. SAMPLE RFQs (REQUEST FOR QUOTATION)
export const sampleMarketplaceRFQs: MarketplaceRFQ[] = [
  {
    id: "RFQ-2026-401",
    title: "Turnkey EPC Bid for 12 MW Rooftop Solar on 4 Warehouse Logistics Parks",
    category: "SOLAR_EPC",
    buyerId: "BUYER-BLR-TECH",
    buyerName: "Nova Industrial Logistics Park Corp",
    scopeDescription: "Complete Engineering, Procurement, Construction, Net Metering Liaison & 5-Year O&M for 12 MW across Bangalore and Hosur distribution centers.",
    targetCapacityMw: 12.0,
    locationState: "Karnataka",
    technicalSpecs: "Tier-1 580Wp Mono Bifacial, IP66 String Inverters, HDG Walkways, Lifeline Fall Protection",
    commercialBudgetInr: 480000000,
    submissionDeadline: "2026-04-15",
    bidsReceived: [
      {
        providerId: "EPC-01",
        providerName: "Unite Solar Engineering Projects Div",
        bidAmountInr: 444000000,
        timelineMonths: 4,
        proposalDocUrl: "/proposals/unite_epc_12mw.pdf",
        submittedAt: "2026-03-01T15:00:00Z",
        status: "SHORTLISTED"
      },
      {
        providerId: "EPC-02",
        providerName: "Sterling Renewables Infra Pvt Ltd",
        bidAmountInr: 468000000,
        timelineMonths: 5,
        proposalDocUrl: "/proposals/sterling_epc_12mw.pdf",
        submittedAt: "2026-03-03T11:00:00Z",
        status: "SUBMITTED"
      }
    ],
    status: "OPEN"
  },
  {
    id: "RFQ-2026-402",
    title: "Procurement of 50 MWh Utility BESS Battery Modules (LFP)",
    category: "BESS",
    buyerId: "BUYER-PUNE-AUTO",
    buyerName: "Maharashtra Renewable Energy Grid SPV",
    scopeDescription: "Supply of 50 MWh Tier-1 containerized Liquid-Cooled LFP Battery Systems with 10-year 6000-cycle warranty and UL9540A certification.",
    targetCapacityMw: 25.0,
    locationState: "Maharashtra",
    technicalSpecs: "CATL/BYD cells, C-Rate 0.5C/1C, BMS with Modbus/DNP3 integration, Aerosol fire suppression",
    commercialBudgetInr: 850000000,
    submissionDeadline: "2026-04-30",
    bidsReceived: [],
    status: "OPEN"
  }
];

// 6. SAMPLE APPROVED EPC PROVIDERS
export const sampleEPCProviders: EPCProviderProfile[] = [
  {
    id: "EPC-UNITE-NATIONAL",
    companyName: "Unite Solar Mega EPC Division",
    statesServed: ["Telangana", "Andhra Pradesh", "Maharashtra", "Karnataka", "Gujarat", "Rajasthan"],
    totalMwInstalled: 184.5,
    certifications: ["ISO 9001:2015", "MNRE Channel Partner Tier-1", "CEIG Class-A Electrical Contractor"],
    experienceYears: 11,
    completedProjectsCount: 142,
    specializedTech: ["Utility Scale Ground Mount", "Industrial Rooftops", "Carports", "Microgrids with BESS"],
    rating: 4.92,
    verifiedStatus: "VERIFIED",
    sampleProjects: ["50 MW Kurnool Solar Park", "15 MW Hyderabad Airport Cargo Rooftop", "8 MW Chakan Auto Plant"]
  },
  {
    id: "EPC-SOLARIS-INFRA",
    companyName: "Solaris Industrial EPC Infra Ltd",
    statesServed: ["Maharashtra", "Gujarat", "Madhya Pradesh"],
    totalMwInstalled: 95.0,
    certifications: ["ISO 14001", "CEA Approved Grid Contractor"],
    experienceYears: 8,
    completedProjectsCount: 68,
    specializedTech: ["Open Access MW Solar", "High-Tension Substation 66kV/132kV"],
    rating: 4.80,
    verifiedStatus: "VERIFIED",
    sampleProjects: ["25 MW Solapur Open Access", "12 MW Sanand Industrial Cluster"]
  }
];

// 7. SAMPLE EQUIPMENT SUPPLIER MARKETPLACE
export const sampleEquipmentListings: EquipmentSupplierListing[] = [
  {
    id: "EQ-MOD-WAAREE-585",
    category: "MODULES",
    manufacturer: "Waaree Energies Ltd",
    distributorName: "Unite Solar National Fulfillment Central",
    sku: "WR-TOPCON-585-BIFI",
    specs: "585Wp N-Type TopCon Bifacial Dual Glass Module, 22.65% Efficiency, 30 Year Power Warranty",
    pricePerUnitInr: 10822,
    unit: "Piece (₹18.50/Wp)",
    warrantyYears: 30,
    stockAvailability: 45000,
    leadTimeWeeks: 1,
    warehouseLocation: "Hyderabad National Central Hub & Bhiwandi Depot",
    verifiedTier: "TIER_1"
  },
  {
    id: "EQ-INV-SUNGROW-3300",
    category: "INVERTERS",
    manufacturer: "Sungrow Power Supply",
    distributorName: "Unite Solar Direct Logistics",
    sku: "SG3300HV-MVA-CT",
    specs: "3.3 MVA 1500V DC Turnkey Containerized Central Inverter with Integrated Transformer & RMU",
    pricePerUnitInr: 7850000,
    unit: "Unit Station",
    warrantyYears: 10,
    stockAvailability: 8,
    leadTimeWeeks: 3,
    warehouseLocation: "Ahmedabad Western Logistics Hub",
    verifiedTier: "TIER_1"
  },
  {
    id: "EQ-BESS-CATL-2MWH",
    category: "BESS",
    manufacturer: "CATL Energy Storage",
    distributorName: "Unite CleanTech Energy Imports",
    sku: "CATL-ENER-ONE-2.0",
    specs: "2.064 MWh Liquid-Cooled Outdoor BESS Container, LFP Chemistry, 1500V, UL9540A Verified",
    pricePerUnitInr: 34500000,
    unit: "Containerized System",
    warrantyYears: 10,
    stockAvailability: 4,
    leadTimeWeeks: 4,
    warehouseLocation: "Mumbai Port Free Trade Warehousing Zone",
    verifiedTier: "TIER_1"
  },
  {
    id: "EQ-EV-DELTA-360",
    category: "EV_CHARGERS",
    manufacturer: "Delta Electronics",
    distributorName: "Unite EV FastGrid Supplies",
    sku: "UFC-360KW-CCS2",
    specs: "360 kW DC Ultra-Fast EV Dispenser, Dual CCS2 Guns, Liquid-Cooled Cables, OCPP 2.0.1 Ready",
    pricePerUnitInr: 2850000,
    unit: "Charger Dispenser",
    warrantyYears: 5,
    stockAvailability: 15,
    leadTimeWeeks: 2,
    warehouseLocation: "Bangalore Technology Logistics Hub",
    verifiedTier: "TIER_1"
  }
];

// 8. SAMPLE BESS OPPORTUNITIES
export const sampleBESSOpportunities: BESSOpportunity[] = [
  {
    id: "BESS-TS-01",
    title: "10 MW / 20 MWh Hyderabad Pharma Peak Shaving Project",
    capacityMw: 10.0,
    capacityMwh: 20.0,
    batteryTech: "Lithium Iron Phosphate (LFP) Liquid-Cooled",
    durationHours: 2.0,
    locationState: "Telangana",
    application: "PEAK_SHAVING",
    projectStatus: "OPERATIONAL",
    commercialModel: "RESCO (Storage as a Service)",
    estimatedCapexInr: 380000000,
    targetCod: "2025-08-01"
  },
  {
    id: "BESS-GJ-02",
    title: "25 MW / 100 MWh Khavda Wind-Solar Grid Integration BESS",
    capacityMw: 25.0,
    capacityMwh: 100.0,
    batteryTech: "LFP 4-Hour Storage with Frequency Regulation",
    durationHours: 4.0,
    locationState: "Gujarat",
    application: "RENEWABLE_INTEGRATION",
    projectStatus: "DEVELOPMENT",
    commercialModel: "CAPEX / Hybrid PPA",
    estimatedCapexInr: 1650000000,
    targetCod: "2027-01-31"
  }
];

// 9. SAMPLE EV CHARGING STATIONS
export const sampleEVStations: EVChargingStation[] = [
  {
    id: "EV-STN-01",
    stationName: "Unite FastGrid Station - Shamshabad Airport Junction",
    location: "National Highway 44, Shamshabad",
    state: "Telangana",
    chargerTypes: ["Dual 180kW CCS2 DC Fast", "60kW CCS2 DC", "22kW Type-2 AC"],
    totalPowerKw: 420,
    liveAvailability: "AVAILABLE",
    operatorName: "Unite EV Mobility Corp",
    franchisePartnerId: "FRAN-TS-HYD-001",
    usageKwhMonthly: 48500,
    revenueMonthlyInr: 727500,
    protocolSupport: "OCPP 2.0.1, Autocharge, UPI Dynamic QR"
  },
  {
    id: "EV-STN-02",
    stationName: "Unite FastGrid Station - Chakan Industrial Auto Plaza",
    location: "Chakan Phase 2 MIDC, Pune",
    state: "Maharashtra",
    chargerTypes: ["Dual 240kW CCS2 Liquid-Cooled Heavy Commercial", "Dual 60kW CCS2"],
    totalPowerKw: 600,
    liveAvailability: "OCCUPIED",
    operatorName: "Unite EV Mobility Corp",
    franchisePartnerId: "FRAN-MH-PUN-001",
    usageKwhMonthly: 72000,
    revenueMonthlyInr: 1044000,
    protocolSupport: "OCPP 2.0.1, Fleet RFID, ISO 15118 Plug & Charge"
  }
];

// 10. SAMPLE ENERGY CONTRACTS & PPAs
export const sampleEnergyContracts: EnergyContractRecord[] = [
  {
    id: "CTR-2026-091",
    contractNumber: "UNITE-PPA-2026-AP-091",
    buyerName: "Dr. Apex BioPharma Industries Ltd",
    sellerName: "Rayalaseema Solar SPV 1 (Unite Infra)",
    projectId: "PRJ-SOL-100-AP",
    projectTitle: "100 MW Rayalaseema Mega Ultra Solar Park",
    contractedCapacityMw: 15.0,
    tariffPerKwhInr: 3.45,
    tenureYears: 25,
    ppaType: "GROUP_CAPTIVE",
    billingCycle: "Monthly Actual Generation Metering",
    startDate: "2026-04-01",
    endDate: "2051-03-31",
    status: "ACTIVE",
    executedDocumentUrl: "/contracts/executed_ppa_apex_biopharma.pdf",
    isIndicativeOnly: false
  },
  {
    id: "CTR-2026-092",
    contractNumber: "UNITE-PPA-2026-MH-092",
    buyerName: "Precision Auto Engineering Corp",
    sellerName: "Western Wind-Sun Infra Pvt Ltd",
    projectId: "PRJ-HYB-50-GJ",
    projectTitle: "50 MW Wind-Solar Hybrid Kutch Grid Feed",
    contractedCapacityMw: 10.0,
    tariffPerKwhInr: 3.65,
    tenureYears: 15,
    ppaType: "PPA_THIRD_PARTY",
    billingCycle: "Monthly Net Settlement with ISTS Wheeling",
    startDate: "2026-12-01",
    endDate: "2041-11-30",
    status: "LEGAL_REVIEW",
    executedDocumentUrl: "/contracts/draft_hybrid_ppa_precision.pdf",
    isIndicativeOnly: true
  }
];

// 11. SAMPLE OPEN ACCESS OPPORTUNITIES
export const sampleOpenAccessOpportunities: OpenAccessOpportunity[] = [
  {
    id: "OA-2026-001",
    buyerName: "Dr. Apex BioPharma Industries Ltd",
    state: "Telangana",
    drawalSubstation: "132/33 kV Pashamylaram Substation",
    contractDemandKva: 8000,
    consumptionUnitsMonthly: 3750000,
    currentTariff: 8.20,
    openAccessType: "GROUP_CAPTIVE",
    stage: "CONTRACT",
    crossSubsidySurchargeInr: 0.0, // Exempt in Group Captive
    bankingProvision: "Allowed up to 100% within billing cycle as per TG ERC",
    eligibilityNotes: "Fully eligible under Electricity Rules 2005 26% equity and 51% offtake rule. Saves ₹1.82 Cr per month in power bills."
  },
  {
    id: "OA-2026-002",
    buyerName: "Precision Auto Engineering Corp",
    state: "Maharashtra",
    drawalSubstation: "220/33 kV Chakan MIDC Substation",
    contractDemandKva: 5000,
    consumptionUnitsMonthly: 2300000,
    currentTariff: 9.10,
    openAccessType: "THIRD_PARTY",
    stage: "COMMERCIAL_ANALYSIS",
    crossSubsidySurchargeInr: 1.42,
    bankingProvision: "Annual banking with 8% energy haircut per MERC orders",
    eligibilityNotes: "Inter-State open access from Gujarat hybrid generator. Landed tariff ₹5.32/kWh vs MSEDCL ₹9.10/kWh."
  }
];

// 12. SAMPLE GROUP CAPTIVE RECORDS
export const sampleGroupCaptiveRecords: GroupCaptiveRecord[] = [
  {
    id: "GC-AP-SPV-01",
    projectTitle: "100 MW Rayalaseema Mega Ultra Solar Park",
    specialPurposeVehicleName: "Rayalaseema Solar SPV 1 Private Limited",
    state: "Andhra Pradesh",
    totalEquityRequiredInr: 1200000000, // 30% of 400 Cr Capex
    captiveConsumerEquityPct: 26.5,
    captiveOfftakePct: 53.0,
    participatingBuyers: [
      {
        buyerName: "Dr. Apex BioPharma Industries Ltd",
        equityContributionInr: 180000000,
        equityPct: 15.0,
        offtakeCapacityMw: 15.0,
        offtakePct: 30.0
      },
      {
        buyerName: "Nova Data Centers India Pvt Ltd",
        equityContributionInr: 138000000,
        equityPct: 11.5,
        offtakeCapacityMw: 11.5,
        offtakePct: 23.0
      }
    ],
    complianceStatus: "RULE_4_COMPLIANT_VERIFIED"
  }
];

// 13. SAMPLE DIGITAL DEAL ROOMS
export const sampleDigitalDealRooms: DigitalDealRoom[] = [
  {
    id: "ROOM-PRJ-100-AP",
    dealTitle: "Deal Room: 100 MW Rayalaseema Solar Park (Dr. Apex BioPharma EOI)",
    projectId: "PRJ-SOL-100-AP",
    partiesInvolved: [
      "Unite Energy Platform Admin (Dr. K. Ramanathan)",
      "Developer: Rayalaseema Solar SPV 1 (Mr. S. Rao)",
      "Buyer: Dr. Apex BioPharma (Mr. Rajesh Varma)",
      "Originator: Unite Franchise Partner (K. Sudhakar - Hyderabad East)"
    ],
    confidentialityLevel: "CONFIDENTIAL_NDA",
    folders: [
      {
        folderName: "01 Technical & Solar Resource",
        documents: [
          {
            id: "DOC-DR-01",
            title: "PVSyst Bifacial Simulation Report 2026",
            category: "TECHNICAL",
            version: "v2.1 Final",
            sizeMb: 14.2,
            downloadPermitted: true,
            watermarked: true,
            uploadedDate: "2026-02-14"
          },
          {
            id: "DOC-DR-02",
            title: "Geotechnical & Soil Resistivity Analysis",
            category: "TECHNICAL",
            version: "v1.0",
            sizeMb: 8.5,
            downloadPermitted: true,
            watermarked: true,
            uploadedDate: "2026-01-20"
          }
        ]
      },
      {
        folderName: "02 Grid & Evacuation Orders",
        documents: [
          {
            id: "DOC-DR-03",
            title: "220kV Dedicated Bay Charging Certificate",
            category: "APPROVALS",
            version: "v1.0 Signed",
            sizeMb: 5.1,
            downloadPermitted: true,
            watermarked: true,
            uploadedDate: "2026-02-01"
          }
        ]
      },
      {
        folderName: "03 Commercial & Legal PPA",
        documents: [
          {
            id: "DOC-DR-04",
            title: "Executed Group Captive Shareholders Agreement (SHA)",
            category: "CONTRACTS",
            version: "v3.0 Executed",
            sizeMb: 12.8,
            downloadPermitted: false,
            watermarked: true,
            uploadedDate: "2026-02-28"
          }
        ]
      }
    ],
    auditLog: [
      { user: "Rajesh Varma (Buyer)", action: "VIEW_DOCUMENT", timestamp: "2026-03-04T10:15:00Z", ip: "182.72.112.4" },
      { user: "Dr. K. Ramanathan (Admin)", action: "GRANT_PERMISSION", timestamp: "2026-02-28T16:00:00Z", ip: "115.110.88.9" },
      { user: "K. Sudhakar (Franchise)", action: "ENTER_DEAL_ROOM", timestamp: "2026-03-02T14:22:00Z", ip: "49.207.210.12" }
    ]
  }
];

// 14. SAMPLE FRANCHISE ORIGINATOR COMMISSIONS
export const sampleFranchiseOriginators: FranchiseOriginatorRecord[] = [
  {
    id: "ORIG-TS-01",
    franchiseId: "FRAN-TS-HYD-001",
    franchiseName: "Unite Solar Hyderabad East Prime Hub",
    partnerName: "K. Sudhakar Reddy",
    leadCompanyName: "Dr. Apex BioPharma Industries Ltd",
    opportunityType: "15 MW Group Captive Solar PPA",
    capacityMw: 15.0,
    dealStatus: "CONTRACT_SIGNED",
    contractValueInr: 621000000, // 15MW over 25 Years (~ ₹24.8 Cr/yr * NPV)
    originatorCommissionPct: 0.75, // 0.75% of first year energy value
    calculatedCommissionInr: 585000,
    payoutStatus: "PAID"
  },
  {
    id: "ORIG-MH-02",
    franchiseId: "FRAN-MH-PUN-001",
    franchiseName: "Unite Solar Pune Chakan Industrial Center",
    partnerName: "Manoj Deshmukh",
    leadCompanyName: "Precision Auto Engineering Corp",
    opportunityType: "10 MW Hybrid Wind-Solar PPA",
    capacityMw: 10.0,
    dealStatus: "NEGOTIATION",
    contractValueInr: 438000000,
    originatorCommissionPct: 0.75,
    calculatedCommissionInr: 395000,
    payoutStatus: "PENDING"
  },
  {
    id: "ORIG-TS-03",
    franchiseId: "FRAN-TS-HYD-002",
    franchiseName: "Unite Solar Madhapur Cyber Hub",
    partnerName: "Venkatesh Rao",
    leadCompanyName: "Nova Data Centers India Pvt Ltd",
    opportunityType: "40 MW Ultra Solar Park EOI",
    capacityMw: 40.0,
    dealStatus: "SHORTLISTED",
    contractValueInr: 1600000000,
    originatorCommissionPct: 0.75,
    calculatedCommissionInr: 1450000,
    payoutStatus: "PENDING"
  }
];

// 15. SAMPLE MARKETPLACE REVENUE SUMMARY
export const sampleMarketplaceRevenueSummary: MarketplaceRevenueSummary = {
  listingFeeRevenueInr: 4250000, // From project developer listings
  subscriptionRevenueInr: 6800000, // Data room, premium search, analytics
  successFeeRevenueInr: 18500000, // 1% transaction success fee upon PPA closing
  epcLeadFeeRevenueInr: 8900000, // From RFQs awarded to EPCs
  omMarketplaceFeeInr: 3400000, // Annual O&M marketplace platform charge
  platformCommissionTotalInr: 41850000,
  underlyingEnergyGMVInr: 2840000000, // Total energy value transacted on platform (₹284 Cr)
  franchiseOriginatorPayoutsInr: 2430000
};

// 16. SAMPLE DISPUTES
export const sampleMarketplaceDisputes: MarketplaceDisputeRecord[] = [
  {
    id: "DISP-2026-01",
    disputeCode: "DSP-OA-TS-001",
    buyerName: "Zenith Packaging Industries",
    sellerName: "Deccan Solar Power SPV",
    projectId: "PRJ-SOL-OPEN-KA",
    issueCategory: "Interconnection Delay / COD Slip",
    description: "Generator promised COD on Jan 2026, but bay charging slipped to April 2026 due to KPTCL line shutdown.",
    evidenceDocs: ["/docs/dispute_notice_zenith.pdf", "/docs/kptcl_shutdown_letter.pdf"],
    status: "MEDIATION",
    filedAt: "2026-02-05T12:00:00Z",
    resolutionNotes: "Unite Mediation Cell brokered 3-month interim power arrangement with alternate operational asset in Bellary."
  }
];

// 17. SAMPLE COMPLIANCE CHECKS
export const sampleComplianceChecks: MarketplaceComplianceCheck[] = [
  {
    id: "CMP-01",
    domain: "COMPANY_KYB",
    title: "Corporate Identity & UBO Shareholding Verification",
    status: "PASSED",
    lastAudited: "2026-02-28",
    notes: "MCA21 API real-time verification of directors, GSTIN active status, PAN validation for all 5 verified developers."
  },
  {
    id: "CMP-02",
    domain: "PROJECT_LAND_GRID",
    title: "Land Title & Grid Substation Bay Allocation Authenticity",
    status: "PASSED",
    lastAudited: "2026-03-01",
    notes: "100% projects marked VERIFIED have validated state revenue records and CTU/STU bay allocation letters."
  },
  {
    id: "CMP-03",
    domain: "ENERGY_REGULATIONS",
    title: "Group Captive Rule 4 (26% Equity / 51% Offtake) Mathematical Audit",
    status: "PASSED",
    lastAudited: "2026-03-02",
    notes: "Automated equity shareholding ratio vs consumption proportion calculator ensures zero regulatory clawback."
  },
  {
    id: "CMP-04",
    domain: "PAYMENT_COMPLIANCE",
    title: "Escrow Banking & Non-Custodial Transaction Routing",
    status: "PASSED",
    lastAudited: "2026-02-25",
    notes: "Unite Energy operates as technology matchmaking and verification platform. Escrow accounts held directly by RBI-licensed banks."
  }
];

// 18. SAMPLE STATE POLICY WATCH
export const sampleStatePolicyWatch: StateEnergyPolicyWatch[] = [
  {
    id: "POL-TG-2026",
    state: "Telangana",
    regulationName: "TG ERC Open Access & Renewable Energy Tariff Order 2026",
    policySummary: "Zero transmission loss charges for intra-state solar injection up to 2027. Group captive 100% CSS exemption upheld.",
    openAccessChargesInr: 1.15,
    groupCaptiveRules: "26% Equity in SPV, 51% Aggregate captive generation drawal per financial year.",
    effectiveDate: "2026-01-01",
    status: "ACTIVE_RULE"
  },
  {
    id: "POL-MH-2026",
    state: "Maharashtra",
    regulationName: "MERC Renewable Energy Open Access (Second Amendment) Regulations",
    policySummary: "Green Energy Open Access threshold lowered to 100 kW for all commercial and industrial consumers.",
    openAccessChargesInr: 1.84,
    groupCaptiveRules: "Strict quarterly verification of proportional voting equity and consumption parity.",
    effectiveDate: "2025-11-01",
    status: "ACTIVE_RULE"
  },
  {
    id: "POL-GJ-2026",
    state: "Gujarat",
    regulationName: "Gujarat Renewable Energy Policy 2023-2028 (Hybrid Incentives)",
    policySummary: "No limit on installed capacity for wind-solar hybrid projects set up for captive use and third-party sale.",
    openAccessChargesInr: 1.20,
    groupCaptiveRules: "Banking allowed with 1.50 INR/kWh settlement for unutilized surplus.",
    effectiveDate: "2024-04-01",
    status: "ACTIVE_RULE"
  }
];

// 19. SAMPLE MARKETPLACE EVENTS
export const sampleMarketplaceEvents: EnergyMarketplaceEvent[] = [
  {
    id: "EVT-2026-01",
    eventName: "energy.project.verified",
    entityId: "PRJ-SOL-100-AP",
    entityType: "PROJECT",
    actorId: "USER-ADMIN-01",
    payload: { level: "VERIFIED_PROJECT", verifiedBy: "Dr. K. Ramanathan", capacityMw: 100 },
    timestamp: "2026-02-15T10:00:00Z"
  },
  {
    id: "EVT-2026-02",
    eventName: "energy.eoi.submitted",
    entityId: "EOI-2026-8801",
    entityType: "EOI",
    actorId: "BUYER-HYD-PHARMA",
    payload: { buyer: "Dr. Apex BioPharma", requestedMw: 15.0, proposedTariff: 3.40 },
    timestamp: "2026-02-12T10:30:00Z"
  },
  {
    id: "EVT-2026-03",
    eventName: "energy.match.created",
    entityId: "MATCH-2026-90",
    entityType: "MATCH",
    actorId: "SYSTEM_AI_ENGINE",
    payload: { requirementId: "REQ-2026-001", projectId: "PRJ-SOL-100-AP", matchScore: 96 },
    timestamp: "2026-02-12T10:31:00Z"
  },
  {
    id: "EVT-2026-04",
    eventName: "energy.contract.signed",
    entityId: "CTR-2026-091",
    entityType: "CONTRACT",
    actorId: "USER-LEGAL-01",
    payload: { contractNumber: "UNITE-PPA-2026-AP-091", capacityMw: 15.0, status: "ACTIVE" },
    timestamp: "2026-02-28T16:00:00Z"
  }
];
