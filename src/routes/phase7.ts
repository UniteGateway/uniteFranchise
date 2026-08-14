import { Router, Request, Response } from "express";
import {
  initialCountryMasters,
  initialGlobalExchangeRates,
  initialInternationalPartners,
  initialGlobalEnergyProjects,
  initialGlobalEnergyBuyers,
  initialInternationalContracts,
  initialGlobalProducts,
  initialInternationalShipments,
  initialCarbonAttributes,
  initialGreenHydrogenOpportunities,
  initialFinancingOpportunities,
  initialCountryLaunchChecklists,
  initialConsolidatedFinancials
} from "../data/phase7Data.js";
import {
  CountryMasterConfig,
  GlobalExchangeRate,
  InternationalPartner360,
  GlobalEnergyProjectListing,
  GlobalEnergyBuyerProfile,
  InternationalPPAContract,
  GlobalProductCatalogItem,
  InternationalShipmentRecord,
  CarbonAttributeRecord,
  GreenHydrogenOpportunity,
  RenewableFinancingOpportunity,
  CountryLaunchChecklist,
  GlobalConsolidatedFinancials,
  GlobalProjectMatchResult,
  GlobalMarketplaceEvent
} from "../types.js";

const router = Router();

// In-memory state
let countryMasters = [...initialCountryMasters];
let globalExchangeRates = [...initialGlobalExchangeRates];
let internationalPartners = [...initialInternationalPartners];
let globalEnergyProjects = [...initialGlobalEnergyProjects];
let globalEnergyBuyers = [...initialGlobalEnergyBuyers];
let internationalContracts = [...initialInternationalContracts];
let globalProducts = [...initialGlobalProducts];
let internationalShipments = [...initialInternationalShipments];
let carbonAttributes = [...initialCarbonAttributes];
let greenHydrogenOpportunities = [...initialGreenHydrogenOpportunities];
let financingOpportunities = [...initialFinancingOpportunities];
let countryLaunchChecklists = { ...initialCountryLaunchChecklists };
let consolidatedFinancials = { ...initialConsolidatedFinancials };
let globalEvents: GlobalMarketplaceEvent[] = [];

// Helper to log event
function logGlobalEvent(eventName: string, entityId: string, countryCode: any, actorId: string, payload: Record<string, any>) {
  const event: GlobalMarketplaceEvent = {
    id: `evt-glb-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    eventName,
    entityId,
    countryCode,
    actorId,
    payload,
    timestamp: new Date().toISOString(),
  };
  globalEvents.unshift(event);
  if (globalEvents.length > 200) globalEvents.pop();
  return event;
}

// ----------------------------------------------------------------------------
// 1. COUNTRIES & REGULATORY MASTERS
// ----------------------------------------------------------------------------
router.get("/global/countries", (req: Request, res: Response) => {
  const { continent, status } = req.query;
  let result = [...countryMasters];
  if (continent) {
    result = result.filter((c) => c.continent === continent);
  }
  if (status) {
    result = result.filter((c) => c.operationalStatus === status);
  }
  res.json({ success: true, count: result.length, data: result });
});

router.get("/global/countries/:code", (req: Request, res: Response) => {
  const country = countryMasters.find((c) => c.countryCode === req.params.code.toUpperCase());
  if (!country) {
    return res.status(404).json({ success: false, message: `Country code ${req.params.code} not found` });
  }
  const checklist = countryLaunchChecklists[country.countryCode];
  res.json({ success: true, data: { ...country, launchChecklist: checklist || null } });
});

// ----------------------------------------------------------------------------
// 2. MULTI-CURRENCY & FX ENGINE
// ----------------------------------------------------------------------------
router.get("/global/fx", (_req: Request, res: Response) => {
  res.json({
    success: true,
    baseCurrency: "USD",
    rates: globalExchangeRates,
    lastRefreshed: new Date().toISOString(),
    disclaimer: "Market reference rates for multi-currency settlement. Official contract rates override spot conversions."
  });
});

router.post("/global/fx/convert", (req: Request, res: Response) => {
  const { amount, fromCurrency, toCurrency, rateType = "spot" } = req.body;
  if (!amount || !fromCurrency || !toCurrency) {
    return res.status(400).json({ success: false, message: "Missing amount, fromCurrency or toCurrency" });
  }

  if (fromCurrency === toCurrency) {
    return res.json({
      success: true,
      fromCurrency,
      toCurrency,
      originalAmount: amount,
      convertedAmount: amount,
      appliedRate: 1.0,
      rateType,
      timestamp: new Date().toISOString()
    });
  }

  let rate = 1.0;
  // Convert from fromCurrency to USD then to toCurrency
  let rateFromToUsd = 1.0;
  let rateUsdToTarget = 1.0;

  if (fromCurrency !== "USD") {
    const pair = globalExchangeRates.find((r) => r.targetCurrency === fromCurrency);
    if (pair) {
      rateFromToUsd = 1.0 / (rateType === "accounting" ? pair.accountingRate : pair.spotRate);
    }
  }

  if (toCurrency !== "USD") {
    const pair = globalExchangeRates.find((r) => r.targetCurrency === toCurrency);
    if (pair) {
      rateUsdToTarget = rateType === "accounting" ? pair.accountingRate : pair.spotRate;
    }
  }

  rate = rateFromToUsd * rateUsdToTarget;
  const convertedAmount = Number((amount * rate).toFixed(2));

  res.json({
    success: true,
    fromCurrency,
    toCurrency,
    originalAmount: amount,
    convertedAmount,
    appliedRate: Number(rate.toFixed(6)),
    rateType,
    timestamp: new Date().toISOString()
  });
});

// ----------------------------------------------------------------------------
// 3. GLOBAL RENEWABLE PROJECTS
// ----------------------------------------------------------------------------
router.get("/global/projects", (req: Request, res: Response) => {
  const { country, category, verification, commercialModel, minCapacity } = req.query;
  let results = [...globalEnergyProjects];

  if (country) {
    results = results.filter((p) => p.countryCode === (country as string).toUpperCase());
  }
  if (category) {
    results = results.filter((p) => p.category === category);
  }
  if (verification) {
    results = results.filter((p) => p.verification.level === verification);
  }
  if (commercialModel) {
    results = results.filter((p) => p.commercialModel === commercialModel);
  }
  if (minCapacity) {
    results = results.filter((p) => p.capacityMw >= parseFloat(minCapacity as string));
  }

  res.json({ success: true, count: results.length, data: results });
});

router.get("/global/projects/:id", (req: Request, res: Response) => {
  const project = globalEnergyProjects.find((p) => p.id === req.params.id);
  if (!project) {
    return res.status(404).json({ success: false, message: "Project not found" });
  }
  res.json({ success: true, data: project });
});

router.post("/global/projects", (req: Request, res: Response) => {
  const payload: Partial<GlobalEnergyProjectListing> = req.body;
  if (!payload.title || !payload.countryCode || !payload.capacityMw) {
    return res.status(400).json({ success: false, message: "Missing required fields: title, countryCode, capacityMw" });
  }

  const countryMaster = countryMasters.find((c) => c.countryCode === payload.countryCode);

  const newProject: GlobalEnergyProjectListing = {
    id: `gp-cust-${Date.now()}`,
    countryCode: payload.countryCode,
    countryName: countryMaster ? countryMaster.countryName : payload.countryCode,
    regionOrState: payload.regionOrState || "National Grid Corridor",
    title: payload.title,
    category: payload.category || "SOLAR_UTILITY",
    capacityMw: Number(payload.capacityMw),
    bessMwh: payload.bessMwh ? Number(payload.bessMwh) : undefined,
    storageHours: payload.storageHours ? Number(payload.storageHours) : undefined,
    developerName: payload.developerName || "Unite Registered Developer",
    ownerEntity: payload.ownerEntity || "Clean Power SPV",
    locationName: payload.locationName || "Renewable Energy Zone",
    coordinates: payload.coordinates || { lat: 24.0, lng: 54.0 },
    commercialModel: payload.commercialModel || "CORPORATE_VPPA",
    localCurrency: countryMaster ? countryMaster.currency : "USD",
    expectedTariffLocal: payload.expectedTariffLocal || 0.14,
    equivalentTariffUsd: payload.equivalentTariffUsd || 38.0,
    tariffUnit: countryMaster ? `${countryMaster.currency}/kWh` : "USD/MWh",
    codStatus: payload.codStatus || "DEVELOPMENT",
    targetCodDate: payload.targetCodDate || "2027-06-30",
    technical: payload.technical || {
      technologySpecs: "Tier-1 High Efficiency Bifacial PV",
      inverterOrTurbineSpecs: "Grid Compliant Central Inverters",
      substationName: "Regional Transmission Pooling Station",
      evacuationVoltageKv: 220,
      annualExpectedGenerationMWh: Number(payload.capacityMw) * 2100,
      landAcres: Number(payload.capacityMw) * 5,
      landTenureYears: 25,
    },
    verification: {
      level: "UNVERIFIED",
      verifiedBy: "Pending Initial Compliance Audit",
      verificationDate: new Date().toISOString().split("T")[0],
      corporateCheck: false,
      landTitleCheck: false,
      gridConnectionPermit: false,
      environmentalImpactCheck: false,
      technicalYieldAudit: false,
      commercialPpaBankability: false,
      notes: "Newly listed on global exchange. Due diligence initiated.",
    },
    riskScore: {
      overallRisk: "INSUFFICIENT_DATA",
      score: 50,
      disclaimer: "Verification pending. Review data room before committing capital.",
    },
    isDemoData: false,
    availableCapacityMw: Number(payload.capacityMw),
    eoiCount: 0,
    dealRoomId: `DR-GLB-${Date.now()}`
  };

  globalEnergyProjects.unshift(newProject);
  logGlobalEvent("project.created", newProject.id, newProject.countryCode, "ORIGINATOR", { title: newProject.title, mw: newProject.capacityMw });

  res.status(201).json({ success: true, message: "Project listed on Global Renewable Exchange", data: newProject });
});

// ----------------------------------------------------------------------------
// 4. GLOBAL BUYERS & MULTI-COUNTRY MATCHING
// ----------------------------------------------------------------------------
router.get("/global/buyers", (_req: Request, res: Response) => {
  res.json({ success: true, count: globalEnergyBuyers.length, data: globalEnergyBuyers });
});

router.post("/global/buyers", (req: Request, res: Response) => {
  const payload: Partial<GlobalEnergyBuyerProfile> = req.body;
  if (!payload.companyName || !payload.headquartersCountry) {
    return res.status(400).json({ success: false, message: "Missing companyName or headquartersCountry" });
  }

  const newBuyer: GlobalEnergyBuyerProfile = {
    id: `gbuy-${Date.now()}`,
    companyName: payload.companyName,
    headquartersCountry: payload.headquartersCountry,
    industrySector: payload.industrySector || "DATA_CENTER",
    globalRe100Member: !!payload.globalRe100Member,
    annualConsumptionTWh: payload.annualConsumptionTWh || 1.0,
    targetRePct: payload.targetRePct || 100,
    currentRePct: payload.currentRePct || 20,
    targetNetZeroYear: payload.targetNetZeroYear || 2035,
    contactPerson: payload.contactPerson || "Procurement Director",
    contactEmail: payload.contactEmail || "energy@buyer.com",
    multiCountryRequirements: payload.multiCountryRequirements || []
  };

  globalEnergyBuyers.unshift(newBuyer);
  logGlobalEvent("buyer.created", newBuyer.id, newBuyer.headquartersCountry, "SYSTEM", { company: newBuyer.companyName });

  res.status(201).json({ success: true, message: "Global Energy Buyer registered", data: newBuyer });
});

router.get("/global/match", (req: Request, res: Response) => {
  const { buyerId, requirementId } = req.query;

  const matches: GlobalProjectMatchResult[] = [];

  globalEnergyBuyers.forEach((buyer) => {
    if (buyerId && buyer.id !== buyerId) return;

    buyer.multiCountryRequirements.forEach((reqItem) => {
      if (requirementId && reqItem.id !== requirementId) return;

      // Find compatible projects in same country or allowed cross-border wheeling
      const candidateProjects = globalEnergyProjects.filter(
        (p) => p.countryCode === reqItem.countryCode && p.availableCapacityMw > 0
      );

      candidateProjects.forEach((proj) => {
        let score = 70;
        const countryFit = proj.countryCode === reqItem.countryCode;
        const capacityAdequate = proj.availableCapacityMw >= reqItem.requiredCapacityMw;
        const modelFit = proj.commercialModel === reqItem.preferredCommercialModel;
        const timelineFit = new Date(proj.targetCodDate) <= new Date(reqItem.targetCod);
        const permitsPassed = proj.verification.gridConnectionPermit && proj.verification.corporateCheck;

        if (countryFit) score += 10;
        if (capacityAdequate) score += 8;
        if (modelFit) score += 5;
        if (timelineFit) score += 4;
        if (permitsPassed) score += 3;

        const maxScore = Math.min(score, 99);
        const estSavings = Number(((reqItem.requiredCapacityMw * 2100 * 5.5)).toFixed(0)); // approximate $ savings vs grid tariff

        matches.push({
          requirementId: reqItem.id,
          buyerCompanyName: buyer.companyName,
          countryCode: reqItem.countryCode,
          projectId: proj.id,
          projectTitle: proj.title,
          matchScorePct: maxScore,
          projectAvailableMw: proj.availableCapacityMw,
          requiredMw: reqItem.requiredCapacityMw,
          tariffComparison: {
            buyerCapTariffUsd: 45.0,
            projectTariffUsd: proj.equivalentTariffUsd,
            estimatedAnnualSavingsUsd: estSavings
          },
          matchingFactors: {
            countryAndGridFit: countryFit,
            capacityAdequacy: capacityAdequate,
            commercialModelFit: modelFit,
            timelineFeasibility: timelineFit,
            regulatoryPermitsPassed: permitsPassed
          },
          nonBindingDisclaimer: "Analytical matching recommendation. Commercial terms subject to definitive PPA negotiation and technical grid feasibility."
        });
      });
    });
  });

  matches.sort((a, b) => b.matchScorePct - a.matchScorePct);

  res.json({ success: true, count: matches.length, matches });
});

// ----------------------------------------------------------------------------
// 5. CROSS-BORDER CONTRACTS & PPA ENGINE
// ----------------------------------------------------------------------------
router.get("/global/contracts", (_req: Request, res: Response) => {
  res.json({ success: true, count: internationalContracts.length, data: internationalContracts });
});

router.post("/global/contracts", (req: Request, res: Response) => {
  const payload: Partial<InternationalPPAContract> = req.body;
  if (!payload.buyerName || !payload.projectId || !payload.capacityMw) {
    return res.status(400).json({ success: false, message: "Missing buyerName, projectId or capacityMw" });
  }

  const proj = globalEnergyProjects.find((p) => p.id === payload.projectId);
  const countryMaster = proj ? countryMasters.find((c) => c.countryCode === proj.countryCode) : null;

  const newContract: InternationalPPAContract = {
    id: `cntr-${Date.now()}`,
    contractCode: `PPA-GLB-${proj?.countryCode || "INT"}-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
    countryCode: proj?.countryCode || "AE",
    jurisdiction: payload.jurisdiction || "DIFC Courts / London Court of International Arbitration (LCIA)",
    governingLaw: payload.governingLaw || "English Law / Local Energy Code",
    buyerName: payload.buyerName,
    sellerName: proj ? proj.ownerEntity : "Clean Energy SPV",
    projectId: payload.projectId,
    projectTitle: proj ? proj.title : "Global Renewable Asset",
    capacityMw: Number(payload.capacityMw),
    tariffRate: payload.tariffRate || (proj ? proj.expectedTariffLocal : 0.14),
    currency: proj ? proj.localCurrency : "USD",
    tenureYears: payload.tenureYears || 15,
    startDate: payload.startDate || "2026-10-01",
    endDate: payload.endDate || "2041-09-30",
    settlementMechanism: payload.settlementMechanism || "VIRTUAL_PPA_VPPA",
    eSignStatus: "DRAFT",
    eSignProviderRef: `ESIGN-GLB-${Date.now()}`,
    watermarkedDocUri: `https://storage.uniteenergy.global/contracts/drafts/PPA-${Date.now()}-WATERMARKED.pdf`,
    lastUpdated: new Date().toISOString()
  };

  internationalContracts.unshift(newContract);
  logGlobalEvent("contract.drafted", newContract.id, newContract.countryCode, "LEGAL_DESK", { code: newContract.contractCode, buyer: newContract.buyerName });

  res.status(201).json({ success: true, message: "PPA Contract drafted and logged in Global Deal Room", data: newContract });
});

router.post("/global/contracts/:id/sign", (req: Request, res: Response) => {
  const contract = internationalContracts.find((c) => c.id === req.params.id);
  if (!contract) {
    return res.status(404).json({ success: false, message: "Contract not found" });
  }

  contract.eSignStatus = "SIGNED";
  contract.lastUpdated = new Date().toISOString();
  logGlobalEvent("contract.signed", contract.id, contract.countryCode, "BUYER_LEGAL", { contractCode: contract.contractCode });

  res.json({ success: true, message: "Contract signed via International E-Signature gateway", data: contract });
});

// ----------------------------------------------------------------------------
// 6. GLOBAL TAX ENGINE
// ----------------------------------------------------------------------------
router.post("/global/tax/calculate", (req: Request, res: Response) => {
  const { countryCode, baseAmount, currency, isCrossBorder = false } = req.body;
  if (!countryCode || !baseAmount) {
    return res.status(400).json({ success: false, message: "Missing countryCode or baseAmount" });
  }

  const country = countryMasters.find((c) => c.countryCode === (countryCode as string).toUpperCase());
  if (!country) {
    return res.status(404).json({ success: false, message: `Country code ${countryCode} not supported` });
  }

  const taxConfig = country.taxConfig;
  const taxRate = taxConfig.standardRatePct;
  const calculatedTax = Number(((baseAmount * taxRate) / 100).toFixed(2));
  const whtAmount = isCrossBorder ? Number(((baseAmount * taxConfig.whtRatePct) / 100).toFixed(2)) : 0;
  const customDuties = isCrossBorder ? Number(((baseAmount * taxConfig.customDutyBasePct) / 100).toFixed(2)) : 0;
  const netPayable = Number((baseAmount + calculatedTax + customDuties - whtAmount).toFixed(2));

  res.json({
    success: true,
    countryCode: country.countryCode,
    countryName: country.countryName,
    taxRegistrationName: taxConfig.taxRegistrationName,
    baseAmount,
    currency: currency || country.currency,
    taxType: taxConfig.taxType,
    taxRatePct: taxRate,
    calculatedTaxAmount: calculatedTax,
    whtRatePct: taxConfig.whtRatePct,
    whtAmount,
    customDutyPct: taxConfig.customDutyBasePct,
    customDutiesAmount: customDuties,
    netPayableAmount: netPayable,
    timestamp: new Date().toISOString(),
    disclaimer: "Official tax computation based on verified country master parameters. Subject to local statutory exemptions."
  });
});

// ----------------------------------------------------------------------------
// 7. GLOBAL CONSOLIDATED FINANCE & BI
// ----------------------------------------------------------------------------
router.get("/global/finance/consolidated", (_req: Request, res: Response) => {
  res.json({
    success: true,
    data: consolidatedFinancials,
    disclaimer: "Consolidated multi-currency financial report in USD base currency. Converted using effective accounting rates."
  });
});

// ----------------------------------------------------------------------------
// 8. GLOBAL SUPPLY CHAIN & PRODUCTS
// ----------------------------------------------------------------------------
router.get("/global/supply/products", (req: Request, res: Response) => {
  const { category, country } = req.query;
  let items = [...globalProducts];
  if (category) {
    items = items.filter((p) => p.category === category);
  }
  if (country) {
    items = items.filter((p) => p.countryApprovals.includes((country as any).toUpperCase()));
  }
  res.json({ success: true, count: items.length, data: items });
});

router.get("/global/supply/shipments", (_req: Request, res: Response) => {
  res.json({ success: true, count: internationalShipments.length, data: internationalShipments });
});

// ----------------------------------------------------------------------------
// 9. CARBON ATTRIBUTES & I-REC
// ----------------------------------------------------------------------------
router.get("/global/carbon/attributes", (_req: Request, res: Response) => {
  res.json({ success: true, count: carbonAttributes.length, data: carbonAttributes });
});

// ----------------------------------------------------------------------------
// 10. GREEN HYDROGEN & RENEWABLE FINANCING
// ----------------------------------------------------------------------------
router.get("/global/hydrogen", (_req: Request, res: Response) => {
  res.json({ success: true, count: greenHydrogenOpportunities.length, data: greenHydrogenOpportunities });
});

router.get("/global/financing", (_req: Request, res: Response) => {
  res.json({ success: true, count: financingOpportunities.length, data: financingOpportunities });
});

// ----------------------------------------------------------------------------
// 11. COUNTRY LAUNCH CHECKLIST & GOVERNANCE SIGN-OFF
// ----------------------------------------------------------------------------
router.get("/global/expansion/checklists", (_req: Request, res: Response) => {
  res.json({ success: true, data: countryLaunchChecklists });
});

router.post("/global/expansion/sign-off", (req: Request, res: Response) => {
  const { countryCode, authorizedBy, stageId } = req.body;
  if (!countryCode || !authorizedBy) {
    return res.status(400).json({ success: false, message: "Missing countryCode or authorizedBy" });
  }

  const checklist = countryLaunchChecklists[countryCode.toUpperCase()];
  if (!checklist) {
    return res.status(404).json({ success: false, message: `Checklist for ${countryCode} not found` });
  }

  if (stageId) {
    const stage = checklist.stages.find((s) => s.stageId === stageId);
    if (stage) {
      stage.status = "PASSED";
      stage.completionDate = new Date().toISOString().split("T")[0];
      stage.notes = `${stage.notes} | Signed off by ${authorizedBy}`;
    }
  } else {
    // Complete overall launch signoff
    checklist.humanApprovalGranted = true;
    checklist.authorizedBy = authorizedBy;
    checklist.approvalTimestamp = new Date().toISOString();
    checklist.overallReadinessPct = 100;
  }

  logGlobalEvent("country.launch.signoff", countryCode, countryCode, authorizedBy, { stageId: stageId || "ALL" });

  res.json({ success: true, message: `Governance sign-off recorded for ${countryCode}`, data: checklist });
});

// ----------------------------------------------------------------------------
// 12. GLOBAL AI STRATEGIC COMMAND ADVISOR
// ----------------------------------------------------------------------------
router.post("/global/ai/query", (req: Request, res: Response) => {
  const { question, userCountry = "GLOBAL" } = req.body;
  if (!question) {
    return res.status(400).json({ success: false, message: "Missing question" });
  }

  const qLower = (question as string).toLowerCase();
  let answer = "";
  let confidencePct = 94;
  let sources = ["Global Clean Energy Database", "BNEF / IEA 2026 World Energy Outlook", "Unite Regulatory Master"];

  if (qLower.includes("expand") || qLower.includes("where should") || qLower.includes("next")) {
    answer = "Based on verified tariff spreads, policy stability, and active buyer demand in our pipeline, **Saudi Arabia (WERA PPA framework)** and the **United Arab Emirates (EWEC Bilateral)** present the highest immediate commercial attractiveness score (94/100). Both have zero currency conversion friction due to USD pegging and strong industrial offtake demand. For Europe, **Germany Agri-PV** yields top corporate VPPA premiums (€64–€72/MWh).";
  } else if (qLower.includes("pipeline") || qLower.includes("mw") || qLower.includes("capacity")) {
    answer = "Unite Global renewable project pipeline currently stands at **3,795 MW** across 9 countries, with **840 MW in India**, **620 MW in Saudi Arabia**, **450 MW in the UAE**, **1,120 MW in the USA**, and **590 MW in Germany**. 1,450 MW has achieved Document Verification or Full Due Diligence status.";
  } else if (qLower.includes("fx") || qLower.includes("exposure") || qLower.includes("currency")) {
    answer = "Our net multi-currency exposure is currently 82% naturally hedged or covered via forward contracts. GCC revenues (AED, SAR, OMR) carry zero currency volatility risk against our USD reporting base due to central bank fixed pegging. INR exposures (USD 4.2M equivalent) are 85% forward covered through RBI-approved hedging desks.";
  } else {
    answer = `Unite Global AI Engine analyzed your inquiry: "${question}". Across our active territories (IN, AE, SA, OM, US, DE, GB, KE), project verification standards enforce 6-layer due diligence (Corporate KYB, Land Title, Grid Bay Allocation, CEIG/Permits, Technical Yield Audit, and Bankability). All cross-border PPA settlements use automated multi-currency FX with localized VAT/GST computation.`;
  }

  res.json({
    success: true,
    question,
    userCountry,
    answer,
    confidencePct,
    sources,
    timestamp: new Date().toISOString(),
    disclaimer: "Assistive AI insight based on verified platform configuration. Human executive review required for strategic, financial, and legal actions."
  });
});

export default router;
