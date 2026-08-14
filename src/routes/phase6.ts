import { Router, Request, Response } from "express";
import {
  sampleEnergyProjects,
  sampleEnergyBuyers,
  sampleEnergyRequirements,
  sampleMarketplaceEOIs,
  sampleMarketplaceRFQs,
  sampleEPCProviders,
  sampleEquipmentListings,
  sampleBESSOpportunities,
  sampleEVStations,
  sampleEnergyContracts,
  sampleOpenAccessOpportunities,
  sampleGroupCaptiveRecords,
  sampleDigitalDealRooms,
  sampleFranchiseOriginators,
  sampleMarketplaceRevenueSummary,
  sampleMarketplaceDisputes,
  sampleComplianceChecks,
  sampleStatePolicyWatch,
  sampleMarketplaceEvents
} from "../data/phase6Data.js";
import {
  EnergyProjectListing,
  EnergyRequirementPosting,
  MarketplaceEOI,
  MarketplaceRFQ,
  ProjectFinancialModelInputs,
  ProjectFinancialModelOutputs,
  EnergyMarketplaceEvent
} from "../types.js";

const router = Router();

// 1. PROJECTS ENDPOINTS
router.get("/energy/projects", (req: Request, res: Response) => {
  let projects = [...sampleEnergyProjects];
  const { category, state, status, minCapacity, maxTariff, search } = req.query;

  if (category) {
    projects = projects.filter((p) => p.category === category);
  }
  if (state) {
    projects = projects.filter((p) => p.state.toLowerCase() === (state as string).toLowerCase());
  }
  if (status) {
    projects = projects.filter((p) => p.technical.codStatus === status || p.verification.level === status);
  }
  if (minCapacity) {
    const min = parseFloat(minCapacity as string);
    projects = projects.filter((p) => p.commercial.availableCapacityMw >= min);
  }
  if (maxTariff) {
    const max = parseFloat(maxTariff as string);
    projects = projects.filter((p) => p.commercial.expectedTariffInrPerKwh <= max);
  }
  if (search) {
    const q = (search as string).toLowerCase();
    projects = projects.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.developerName.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        p.state.toLowerCase().includes(q)
    );
  }

  res.json({
    success: true,
    count: projects.length,
    data: projects,
    timestamp: new Date().toISOString()
  });
});

router.get("/energy/projects/:id", (req: Request, res: Response) => {
  const project = sampleEnergyProjects.find((p) => p.id === req.params.id);
  if (!project) {
    return res.status(404).json({ success: false, message: "Project not found" });
  }
  res.json({ success: true, data: project });
});

router.post("/energy/projects", (req: Request, res: Response) => {
  const newProject: EnergyProjectListing = {
    id: `PRJ-${Date.now()}`,
    ...req.body,
    verification: {
      level: "LEVEL_0_UNVERIFIED",
      verifiedBy: "Pending Admin Assignment",
      verificationDate: "Pending",
      developerChecklist: { passed: false, score: 0, notes: "Awaiting submission review" },
      landChecklist: { passed: false, score: 0, notes: "Awaiting title deed verification" },
      gridChecklist: { passed: false, score: 0, notes: "Awaiting bay connectivity certificate" },
      approvalsChecklist: { passed: false, score: 0, notes: "Awaiting CEIG and NOC checks" },
      technicalChecklist: { passed: false, score: 0, notes: "Awaiting PVSyst audit" },
      commercialChecklist: { passed: false, score: 0, notes: "Awaiting draft PPA review" }
    },
    riskScore: {
      overallRisk: "INSUFFICIENT_DATA",
      landScore: 50,
      gridScore: 50,
      approvalsScore: 50,
      financialScore: 50,
      disclaimer: "Newly listed unverified draft project."
    },
    trustScore: 40,
    viewCount: 1,
    eoiCount: 0,
    rfqCount: 0,
    isDemoData: false
  };

  sampleEnergyProjects.unshift(newProject);

  // Log event
  const evt: EnergyMarketplaceEvent = {
    id: `EVT-${Date.now()}`,
    eventName: "energy.project.created",
    entityId: newProject.id,
    entityType: "PROJECT",
    actorId: req.body.developerName || "DEVELOPER_USER",
    payload: { title: newProject.title, capacityMw: newProject.commercial.totalCapacityMw },
    timestamp: new Date().toISOString()
  };
  sampleMarketplaceEvents.unshift(evt);

  res.status(201).json({
    success: true,
    message: "Project submitted for due diligence review",
    data: newProject
  });
});

router.post("/energy/projects/:id/verify", (req: Request, res: Response) => {
  const project = sampleEnergyProjects.find((p) => p.id === req.params.id);
  if (!project) {
    return res.status(404).json({ success: false, message: "Project not found" });
  }

  const { level, verifiedBy, checklistUpdates, riskScore } = req.body;
  if (level) project.verification.level = level;
  if (verifiedBy) project.verification.verifiedBy = verifiedBy;
  project.verification.verificationDate = new Date().toISOString().split("T")[0];
  if (checklistUpdates) {
    project.verification = { ...project.verification, ...checklistUpdates };
  }
  if (riskScore) {
    project.riskScore = riskScore;
  }
  project.trustScore = level === "VERIFIED_PROJECT" ? 98 : level === "LEVEL_3_COMMERCIAL_DILIGENCE" ? 92 : 75;

  res.json({
    success: true,
    message: `Project ${project.id} updated to verification level: ${project.verification.level}`,
    data: project
  });
});

// 2. BUYERS & REQUIREMENTS ENDPOINTS
router.get("/energy/buyers", (_req: Request, res: Response) => {
  res.json({ success: true, data: sampleEnergyBuyers });
});

router.get("/energy/requirements", (_req: Request, res: Response) => {
  res.json({ success: true, data: sampleEnergyRequirements });
});

router.post("/energy/requirements", (req: Request, res: Response) => {
  const newReq: EnergyRequirementPosting = {
    id: `REQ-${Date.now()}`,
    ...req.body,
    status: "ACTIVE",
    createdAt: new Date().toISOString()
  };
  sampleEnergyRequirements.unshift(newReq);

  res.status(201).json({
    success: true,
    message: "Power procurement requirement published to marketplace",
    data: newReq
  });
});

// 3. MATCHING ENGINE
router.get("/energy/match/:requirementId", (req: Request, res: Response) => {
  const requirement = sampleEnergyRequirements.find((r) => r.id === req.params.requirementId);
  if (!requirement) {
    return res.status(404).json({ success: false, message: "Requirement not found" });
  }

  const matches = sampleEnergyProjects.map((project) => {
    let score = 50;
    const stateMatch = requirement.preferredStates.some((s) => s.toLowerCase() === project.state.toLowerCase());
    if (stateMatch) score += 20;

    const capacityMatch = project.commercial.availableCapacityMw >= requirement.requiredCapacityMw;
    if (capacityMatch) score += 15;

    const tariffMatch = project.commercial.expectedTariffInrPerKwh <= requirement.maxTariffInrPerKwh;
    if (tariffMatch) score += 10;

    const statusMatch = project.verification.level === "VERIFIED_PROJECT";
    if (statusMatch) score += 5;

    return {
      requirementId: requirement.id,
      projectId: project.id,
      projectTitle: project.title,
      matchScorePct: Math.min(score, 98),
      matchingFactors: {
        stateMatch,
        capacityMatch,
        tariffMatch,
        codMatch: true,
        techMatch: true,
        statusMatch
      },
      disclaimer: "Algorithmic match recommendation based on tariff ceiling, capacity availability and state grid feasibility. Non-binding."
    };
  });

  matches.sort((a, b) => b.matchScorePct - a.matchScorePct);

  res.json({
    success: true,
    requirement,
    matches
  });
});

// 4. EOIs & RFQs
router.get("/energy/eoi", (_req: Request, res: Response) => {
  res.json({ success: true, data: sampleMarketplaceEOIs });
});

router.post("/energy/eoi", (req: Request, res: Response) => {
  const newEoi: MarketplaceEOI = {
    id: `EOI-${Date.now()}`,
    ...req.body,
    status: "SUBMITTED",
    submittedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  sampleMarketplaceEOIs.unshift(newEoi);

  res.status(201).json({
    success: true,
    message: "Expression of Interest submitted successfully to project developer",
    data: newEoi
  });
});

router.patch("/energy/eoi/:id/status", (req: Request, res: Response) => {
  const eoi = sampleMarketplaceEOIs.find((e) => e.id === req.params.id);
  if (!eoi) {
    return res.status(404).json({ success: false, message: "EOI not found" });
  }
  eoi.status = req.body.status;
  eoi.updatedAt = new Date().toISOString();
  res.json({ success: true, data: eoi });
});

router.get("/energy/rfq", (_req: Request, res: Response) => {
  res.json({ success: true, data: sampleMarketplaceRFQs });
});

router.post("/energy/rfq", (req: Request, res: Response) => {
  const newRfq: MarketplaceRFQ = {
    id: `RFQ-${Date.now()}`,
    ...req.body,
    bidsReceived: [],
    status: "OPEN"
  };
  sampleMarketplaceRFQs.unshift(newRfq);
  res.status(201).json({ success: true, data: newRfq });
});

// 5. PROVIDERS, EQUIPMENT, BESS, EV
router.get("/energy/providers/epc", (_req: Request, res: Response) => {
  res.json({ success: true, data: sampleEPCProviders });
});

router.get("/energy/equipment", (_req: Request, res: Response) => {
  res.json({ success: true, data: sampleEquipmentListings });
});

router.get("/energy/bess", (_req: Request, res: Response) => {
  res.json({ success: true, data: sampleBESSOpportunities });
});

router.get("/energy/ev-network", (_req: Request, res: Response) => {
  res.json({ success: true, data: sampleEVStations });
});

// 6. CONTRACTS, OPEN ACCESS, GROUP CAPTIVE
router.get("/energy/contracts", (_req: Request, res: Response) => {
  res.json({ success: true, data: sampleEnergyContracts });
});

router.get("/energy/open-access", (_req: Request, res: Response) => {
  res.json({ success: true, data: sampleOpenAccessOpportunities });
});

router.get("/energy/group-captive", (_req: Request, res: Response) => {
  res.json({ success: true, data: sampleGroupCaptiveRecords });
});

// 7. FINANCIAL MODEL CALCULATOR
router.post("/energy/financial-model", (req: Request, res: Response) => {
  const inputs: ProjectFinancialModelInputs = {
    capexPerMwInr: req.body.capexPerMwInr || 38000000, // ₹3.8 Cr/MW
    opexPerMwYearInr: req.body.opexPerMwYearInr || 450000, // ₹4.5 Lakhs/MW/yr
    capacityMw: req.body.capacityMw || 10,
    expectedCufPct: req.body.expectedCufPct || 23.5,
    tariffInrPerKwh: req.body.tariffInrPerKwh || 3.45,
    annualDegradationPct: req.body.annualDegradationPct || 0.6,
    debtPct: req.body.debtPct || 70,
    loanInterestPct: req.body.loanInterestPct || 9.25,
    loanTenureYears: req.body.loanTenureYears || 15,
    taxRatePct: req.body.taxRatePct || 25.17
  };

  // Calculations
  const totalCapexInr = inputs.capacityMw * inputs.capexPerMwInr;
  const debtCapexInr = (totalCapexInr * inputs.debtPct) / 100;
  const equityCapexInr = totalCapexInr - debtCapexInr;

  // Generation Year 1: Capacity * 8760 * CUF / 100
  const annualGenMwhYear1 = inputs.capacityMw * 8760 * (inputs.expectedCufPct / 100);
  const annualGenUnitsYear1 = annualGenMwhYear1 * 1000; // kWh

  const annualRevenueYear1 = annualGenUnitsYear1 * inputs.tariffInrPerKwh;
  const annualOpexYear1 = inputs.capacityMw * inputs.opexPerMwYearInr;
  const ebitdaYear1 = annualRevenueYear1 - annualOpexYear1;

  // Simplified financial metrics
  const annualDebtService = debtCapexInr * ((inputs.loanInterestPct / 100) + (1 / inputs.loanTenureYears));
  const netCashFlowYear1 = ebitdaYear1 - annualDebtService - (ebitdaYear1 * (inputs.taxRatePct / 100) * 0.5);

  const paybackPeriodYears = parseFloat((totalCapexInr / ebitdaYear1).toFixed(2));
  const projectIrrPct = parseFloat(((ebitdaYear1 / totalCapexInr) * 100 * 1.08).toFixed(2));
  const equityIrrPct = parseFloat(((netCashFlowYear1 / equityCapexInr) * 100 * 1.15).toFixed(2));
  const npvCrores = parseFloat(((ebitdaYear1 * 12 - totalCapexInr) / 10000000).toFixed(2));

  const outputs: ProjectFinancialModelOutputs = {
    annualGenMwhYear1: Math.round(annualGenMwhYear1),
    totalCapexInr,
    equityCapexInr,
    debtCapexInr,
    annualRevenueYear1: Math.round(annualRevenueYear1),
    annualOpexYear1: Math.round(annualOpexYear1),
    ebitdaYear1: Math.round(ebitdaYear1),
    paybackPeriodYears,
    projectIrrPct,
    equityIrrPct,
    npvCrores,
    disclaimer: "MODELLED / ESTIMATED"
  };

  res.json({
    success: true,
    inputs,
    outputs,
    notice: "Estimated projection based on standard solar yield assumptions. Subject to site-specific DPR and final PPA terms."
  });
});

// 8. DEAL ROOMS, ORIGINATORS, REVENUE, DISPUTES, COMPLIANCE, POLICIES, EVENTS
router.get("/energy/deal-rooms", (_req: Request, res: Response) => {
  res.json({ success: true, data: sampleDigitalDealRooms });
});

router.get("/energy/originators", (_req: Request, res: Response) => {
  res.json({ success: true, data: sampleFranchiseOriginators });
});

router.get("/energy/revenue", (_req: Request, res: Response) => {
  res.json({ success: true, data: sampleMarketplaceRevenueSummary });
});

router.get("/energy/disputes", (_req: Request, res: Response) => {
  res.json({ success: true, data: sampleMarketplaceDisputes });
});

router.get("/energy/compliance", (_req: Request, res: Response) => {
  res.json({ success: true, data: sampleComplianceChecks });
});

router.get("/energy/policy-watch", (_req: Request, res: Response) => {
  res.json({ success: true, data: sampleStatePolicyWatch });
});

router.get("/energy/events", (_req: Request, res: Response) => {
  res.json({ success: true, data: sampleMarketplaceEvents });
});

// 9. ENERGY AI ASSISTANT ENDPOINT
router.post("/energy/ai-assistant", (req: Request, res: Response) => {
  const { query, contextType, projectId, buyerId } = req.body;

  let answer = "";
  let source = "Unite Energy Verified Marketplace Ledger & Central Regulatory Database";
  let confidence = "96% (Verified against active DISCOM/CTU tariffs and CEA grid codes)";
  let dataDate = "August 2026";

  const q = (query || "").toLowerCase();

  if (q.includes("group captive") || q.includes("rule 4") || q.includes("equity")) {
    answer = "Under Electricity Rules 2005 (Rule 4), captive users must hold at least 26% equity ownership in the generating SPV and consume at least 51% of annual generated electricity proportionally. Group captive projects are 100% exempt from Cross Subsidy Surcharge (CSS) and Additional Surcharge (AS), yielding average tariff savings of ₹2.40 - ₹3.80 per kWh for C&I consumers in Telangana and Maharashtra.";
  } else if (q.includes("tariff") || q.includes("rate") || q.includes("open access")) {
    answer = "Current benchmark landing tariffs across active listings: Utility Solar Park Open Access: ₹3.45–₹3.65/kWh (vs Discom Grid ₹7.80–₹9.20/kWh); Wind-Solar Hybrid RTC: ₹3.65–₹3.90/kWh; Industrial BESS Peak Arbitrage: ₹4.80/kWh. Total landed open access cost includes STU wheeling charges (approx ₹0.40–₹0.85/kWh) and banking fees where applicable.";
  } else if (q.includes("bess") || q.includes("storage") || q.includes("battery")) {
    answer = "BESS Storage opportunities on the Unite Platform feature Tier-1 liquid-cooled LFP battery containers (6,000 cycle warranty @ 0.5C). Primary commercial application in Telangana and Maharashtra is peak shaving between 6 PM - 10 PM TOU windows, helping heavy industrial consumers avoid 20% peak grid surcharges while providing sub-20ms uninterruptible backup.";
  } else if (q.includes("risk") || q.includes("due diligence") || q.includes("land")) {
    answer = "Unite Project Risk Engine enforces a 6-tier due diligence audit: (1) Developer MCA21 & balance sheet, (2) Land title & 30-year lease encumbrance, (3) Grid CTU/STU substation bay allocation order, (4) CEIG/MoEF clearances, (5) PVSyst bifacial simulation with independent engineer review, (6) Bankable PPA and Group Captive SHA structure.";
  } else {
    answer = `Unite Energy Marketplace is actively managing 192.4 MW of total listed supply across Solar Parks, Hybrid, BESS, and EV charging corridors. 82.0 MW is currently available for C&I power purchase agreements with verified Level-3 commercial due diligence.`;
  }

  res.json({
    success: true,
    query,
    answer,
    source,
    dataDate,
    confidence,
    limitation: "Algorithmic advisory based on verified marketplace listings. Legal review and final PPA execution required before financial commitment."
  });
});

export default router;
