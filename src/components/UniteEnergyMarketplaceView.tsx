import React, { useState, useMemo } from "react";
import {
  Zap,
  Globe,
  Search,
  Filter,
  ShieldCheck,
  Building2,
  Cpu,
  BatteryCharging,
  TrendingUp,
  FileText,
  Lock,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  PlusCircle,
  HelpCircle,
  Share2,
  FileCheck,
  Send,
  Layers,
  Sparkles,
  Award,
  DollarSign,
  Briefcase,
  Users,
  Compass,
  AlertOctagon,
  Scale,
  Car,
  ChevronRight,
  Eye,
  Download,
  Info,
  Clock,
  MapPin,
  RefreshCw,
  BarChart3
} from "lucide-react";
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
} from "../data/phase6Data";
import {
  EnergyProjectListing,
  EnergyCategory,
  MarketplaceUserRole,
  EnergyRequirementPosting,
  MarketplaceEOI,
  MarketplaceRFQ,
  ProjectFinancialModelInputs,
  ViewMode
} from "../types";

interface UniteEnergyMarketplaceViewProps {
  onNavigateView?: (viewId: ViewMode) => void;
}

export const UniteEnergyMarketplaceView: React.FC<UniteEnergyMarketplaceViewProps> = ({
  onNavigateView
}) => {
  // Active Persona & Navigation Tabs
  const [activeRole, setActiveRole] = useState<MarketplaceUserRole>("ENERGY_BUYER");
  const [activeTab, setActiveTab] = useState<
    | "discover"
    | "buyers_rfq"
    | "epc_suppliers"
    | "bess_ev"
    | "deal_room_contracts"
    | "financial_model"
    | "franchise_originator"
    | "control_tower_compliance"
    | "energy_ai"
  >("discover");

  // Project Filter States
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [selectedState, setSelectedState] = useState<string>("ALL");
  const [selectedStage, setSelectedStage] = useState<string>("ALL");
  const [minCapacityFilter, setMinCapacityFilter] = useState<number>(0);
  const [maxTariffFilter, setMaxTariffFilter] = useState<number>(10);

  // Selected Project for Deep Modal / Due Diligence View
  const [selectedProject, setSelectedProject] = useState<EnergyProjectListing | null>(null);
  const [isListingModalOpen, setIsListingModalOpen] = useState(false);
  const [isEoiModalOpen, setIsEoiModalOpen] = useState(false);
  const [isReqModalOpen, setIsReqModalOpen] = useState(false);
  const [targetProjectForEoi, setTargetProjectForEoi] = useState<EnergyProjectListing | null>(null);

  // Dynamic Projects State
  const [projectsList, setProjectsList] = useState<EnergyProjectListing[]>(sampleEnergyProjects);
  const [eoiList, setEoiList] = useState<MarketplaceEOI[]>(sampleMarketplaceEOIs);
  const [reqList, setReqList] = useState<EnergyRequirementPosting[]>(sampleEnergyRequirements);
  const [rfqList, setRfqList] = useState<MarketplaceRFQ[]>(sampleMarketplaceRFQs);

  // Requirement Matching Engine state
  const [selectedReqForMatch, setSelectedReqForMatch] = useState<string>(sampleEnergyRequirements[0]?.id || "");

  // Financial Calculator Inputs & State
  const [finInputs, setFinInputs] = useState<ProjectFinancialModelInputs>({
    capexPerMwInr: 38000000,
    opexPerMwYearInr: 450000,
    capacityMw: 10,
    expectedCufPct: 23.5,
    tariffInrPerKwh: 3.45,
    annualDegradationPct: 0.6,
    debtPct: 70,
    loanInterestPct: 9.25,
    loanTenureYears: 15,
    taxRatePct: 25.17
  });

  // AI Assistant State
  const [aiQuery, setAiQuery] = useState("");
  const [aiResponse, setAiResponse] = useState<{
    answer: string;
    source: string;
    date: string;
    confidence: string;
  } | null>({
    answer:
      "Unite Energy Platform currently verifies 192.4 MW of renewable power supply. 82.0 MW is immediately available for C&I off-take across Telangana, Andhra Pradesh, Maharashtra, and Gujarat with Level-3 commercial due diligence and Group Captive Rule 4 equity compliance.",
    source: "Unite Energy Central Verified Ledger & CEA Open Access Repository",
    date: "August 2026",
    confidence: "98% (Audit grade)"
  });
  const [isAiThinking, setIsAiThinking] = useState(false);

  // New Project Form State
  const [newProjectForm, setNewProjectForm] = useState({
    title: "",
    category: "SOLAR_PARK" as EnergyCategory,
    developerName: "",
    ownerName: "",
    location: "",
    state: "Telangana",
    district: "Rangareddy",
    totalCapacityMw: 20,
    availableCapacityMw: 10,
    expectedTariffInrPerKwh: 3.50,
    ppaModel: "GROUP_CAPTIVE" as any,
    contractPeriodYears: 25,
    codStatus: "OPERATIONAL" as any,
    moduleTech: "TopCon Bifacial 585Wp",
    inverterTech: "Sungrow 3.3MVA Central",
    gridConnectivity: "33kV Dedicated Feeder",
    evacuationSubstationKv: 33
  });

  // EOI Form State
  const [eoiForm, setEoiForm] = useState({
    buyerCompanyName: "Dr. Apex BioPharma Industries Ltd",
    contactPerson: "Rajesh Varma",
    contactPhone: "+91 98490 11223",
    contactEmail: "rvarma@apexbiopharma.com",
    requestedCapacityMw: 5,
    proposedTariffInrPerKwh: 3.40,
    expectedTenureYears: 20,
    specialRequirements: "Group Captive 26% equity structure with zero cross-subsidy surcharge."
  });

  // Filtered Projects Calculation
  const filteredProjects = useMemo(() => {
    return projectsList.filter((p) => {
      const matchCat = selectedCategory === "ALL" || p.category === selectedCategory;
      const matchState = selectedState === "ALL" || p.state === selectedState;
      const matchStage = selectedStage === "ALL" || p.technical.codStatus === selectedStage;
      const matchCap = p.commercial.availableCapacityMw >= minCapacityFilter;
      const matchTariff = p.commercial.expectedTariffInrPerKwh <= maxTariffFilter;
      const matchSearch =
        searchQuery.trim() === "" ||
        p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.developerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.state.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCat && matchState && matchStage && matchCap && matchTariff && matchSearch;
    });
  }, [projectsList, selectedCategory, selectedState, selectedStage, minCapacityFilter, maxTariffFilter, searchQuery]);

  // Financial Model Outputs Calculation
  const financialResults = useMemo(() => {
    const totalCapex = finInputs.capacityMw * finInputs.capexPerMwInr;
    const debtCapex = (totalCapex * finInputs.debtPct) / 100;
    const equityCapex = totalCapex - debtCapex;
    const annualGenMwh = finInputs.capacityMw * 8760 * (finInputs.expectedCufPct / 100);
    const annualGenKwh = annualGenMwh * 1000;
    const annualRevenue = annualGenKwh * finInputs.tariffInrPerKwh;
    const annualOpex = finInputs.capacityMw * finInputs.opexPerMwYearInr;
    const ebitda = annualRevenue - annualOpex;
    const payback = totalCapex / ebitda;
    const projectIrr = (ebitda / totalCapex) * 100 * 1.08;
    const npvCr = (ebitda * 12 - totalCapex) / 10000000;

    return {
      totalCapex,
      debtCapex,
      equityCapex,
      annualGenMwh: Math.round(annualGenMwh),
      annualRevenue: Math.round(annualRevenue),
      annualOpex: Math.round(annualOpex),
      ebitda: Math.round(ebitda),
      paybackPeriodYears: parseFloat(payback.toFixed(2)),
      projectIrrPct: parseFloat(projectIrr.toFixed(2)),
      npvCrores: parseFloat(npvCr.toFixed(2))
    };
  }, [finInputs]);

  // Matching Engine calculation for selected requirement
  const matchResults = useMemo(() => {
    const targetReq = reqList.find((r) => r.id === selectedReqForMatch) || reqList[0];
    if (!targetReq) return [];

    return projectsList.map((prj) => {
      let score = 50;
      const stateMatch = targetReq.preferredStates.some((s) => s.toLowerCase() === prj.state.toLowerCase());
      if (stateMatch) score += 20;
      const capMatch = prj.commercial.availableCapacityMw >= targetReq.requiredCapacityMw;
      if (capMatch) score += 15;
      const tariffMatch = prj.commercial.expectedTariffInrPerKwh <= targetReq.maxTariffInrPerKwh;
      if (tariffMatch) score += 10;
      const verifiedMatch = prj.verification.level === "VERIFIED_PROJECT";
      if (verifiedMatch) score += 5;

      return {
        project: prj,
        matchScore: Math.min(score, 98),
        stateMatch,
        capMatch,
        tariffMatch,
        verifiedMatch
      };
    }).sort((a, b) => b.matchScore - a.matchScore);
  }, [reqList, selectedReqForMatch, projectsList]);

  // Handle AI Query
  const handleAskAI = (presetQuery?: string) => {
    const q = presetQuery || aiQuery;
    if (!q.trim()) return;

    setIsAiThinking(true);
    setTimeout(() => {
      let ans = "";
      const lower = q.toLowerCase();
      if (lower.includes("group captive") || lower.includes("rule 4") || lower.includes("26%")) {
        ans =
          "Under Electricity Rules 2005 Rule 4, captive energy consumers must hold at least 26% equity ownership in the generating SPV and consume at least 51% of annual generation proportionally. Group Captive projects are completely exempt from Cross Subsidy Surcharge (CSS) & Additional Surcharge (AS), saving ₹2.40–₹3.80 per kWh for C&I consumers in Telangana and Maharashtra.";
      } else if (lower.includes("tariff") || lower.includes("rate") || lower.includes("cost")) {
        ans =
          "Active marketplace tariffs: Utility Solar Park Open Access ranges from ₹3.45 to ₹3.65/kWh (vs DISCOM industrial grid ₹7.80–₹9.20/kWh). Wind-Solar Hybrid RTC is ₹3.65–₹3.90/kWh. BESS Peak Shaving storage capacity is ₹4.80/kWh. All rates are subject to STU wheeling charges and state banking provisions.";
      } else if (lower.includes("bess") || lower.includes("battery") || lower.includes("storage")) {
        ans =
          "Unite Energy BESS opportunities feature Tier-1 containerized liquid-cooled LFP systems (6,000 cycles @ 0.5C). They are optimized for 6 PM - 10 PM peak power shaving to eliminate peak TOU surcharges, provide millisecond uninterruptible power supply for pharma and data centers, and facilitate grid arbitrage.";
      } else if (lower.includes("due diligence") || lower.includes("risk") || lower.includes("verify")) {
        ans =
          "All listings undergo a 6-stage due diligence audit: (1) MCA21 Corporate standing & UBO, (2) Land title & 30-year lease encumbrance check, (3) CTU/STU dedicated bay allocation order, (4) CEIG/MoEF clearances, (5) PVSyst bifacial simulation with independent engineer stamp, (6) Bankable PPA and Shareholders Agreement (SHA).";
      } else {
        ans = `Unite Energy Platform connects 192.4 MW of total renewable supply with 82.0 MW available capacity across 5 states. 4 active industrial power requests and ₹284 Cr GMV are currently in qualification and contract review.`;
      }

      setAiResponse({
        answer: ans,
        source: "Unite Energy Verified Marketplace Ledger & Central Energy Database",
        date: "August 2026",
        confidence: "97% (Verified against state regulatory filings)"
      });
      setIsAiThinking(false);
    }, 600);
  };

  // Submit EOI Handler
  const handleCreateEoi = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetProjectForEoi) return;

    const newEoi: MarketplaceEOI = {
      id: `EOI-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      projectId: targetProjectForEoi.id,
      projectTitle: targetProjectForEoi.title,
      buyerId: "BUYER-PORTAL-USER",
      buyerCompanyName: eoiForm.buyerCompanyName,
      contactPerson: eoiForm.contactPerson,
      contactPhone: eoiForm.contactPhone,
      contactEmail: eoiForm.contactEmail,
      requestedCapacityMw: Number(eoiForm.requestedCapacityMw),
      proposedTariffInrPerKwh: Number(eoiForm.proposedTariffInrPerKwh),
      expectedTenureYears: Number(eoiForm.expectedTenureYears),
      targetOfftakeDate: "2026-10-01",
      specialRequirements: eoiForm.specialRequirements,
      status: "SUBMITTED",
      submittedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    setEoiList([newEoi, ...eoiList]);
    setIsEoiModalOpen(false);
    alert(`Expression of Interest ${newEoi.id} submitted successfully to ${targetProjectForEoi.developerName}!`);
  };

  // Submit New Project Handler
  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    const newPrj: EnergyProjectListing = {
      id: `PRJ-${Date.now().toString().slice(-6)}`,
      title: newProjectForm.title,
      category: newProjectForm.category,
      developerName: newProjectForm.developerName,
      ownerName: newProjectForm.ownerName || newProjectForm.developerName,
      location: newProjectForm.location,
      state: newProjectForm.state,
      district: newProjectForm.district,
      latitude: 17.3850,
      longitude: 78.4867,
      technical: {
        dcCapacityMw: newProjectForm.totalCapacityMw * 1.2,
        acCapacityMw: newProjectForm.totalCapacityMw,
        moduleTech: newProjectForm.moduleTech,
        inverterTech: newProjectForm.inverterTech,
        gridConnectivity: newProjectForm.gridConnectivity,
        evacuationSubstationKv: newProjectForm.evacuationSubstationKv,
        codStatus: newProjectForm.codStatus,
        landAreaAcres: newProjectForm.totalCapacityMw * 4,
        landStatus: "Industrial Leased / Converted",
        interconnectionStatus: "Grid connectivity application in process",
        expectedAnnualGenMwh: newProjectForm.totalCapacityMw * 1800
      },
      commercial: {
        totalCapacityMw: Number(newProjectForm.totalCapacityMw),
        availableCapacityMw: Number(newProjectForm.availableCapacityMw),
        minOfftakeMw: 1.0,
        expectedTariffInrPerKwh: Number(newProjectForm.expectedTariffInrPerKwh),
        ppaModel: newProjectForm.ppaModel,
        contractPeriodYears: Number(newProjectForm.contractPeriodYears),
        targetCodDate: "2026-12-31",
        buyerEligibilityRequirements: "C&I High Tension Consumers"
      },
      documents: [],
      verification: {
        level: "LEVEL_0_UNVERIFIED",
        verifiedBy: "Pending Due Diligence Cell Assignment",
        verificationDate: "Pending",
        developerChecklist: { passed: false, score: 0, notes: "Awaiting submission verification" },
        landChecklist: { passed: false, score: 0, notes: "Awaiting title deeds" },
        gridChecklist: { passed: false, score: 0, notes: "Awaiting bay approval" },
        approvalsChecklist: { passed: false, score: 0, notes: "Awaiting CEIG and NOC review" },
        technicalChecklist: { passed: false, score: 0, notes: "Awaiting PVSyst audit" },
        commercialChecklist: { passed: false, score: 0, notes: "Awaiting PPA terms" }
      },
      riskScore: {
        overallRisk: "INSUFFICIENT_DATA",
        landScore: 50,
        gridScore: 50,
        approvalsScore: 50,
        financialScore: 50,
        disclaimer: "Newly listed unverified draft project."
      },
      trustScore: 45,
      viewCount: 1,
      eoiCount: 0,
      rfqCount: 0,
      isDemoData: false
    };

    setProjectsList([newPrj, ...projectsList]);
    setIsListingModalOpen(false);
    alert(`Project "${newPrj.title}" submitted to Unite Energy Due Diligence Review! Status: DRAFT / LEVEL_0_UNVERIFIED.`);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans pb-24">
      {/* 1. TOP ANNOUNCEMENT & PLATFORM IDENTITY HEADER */}
      <div className="bg-gradient-to-r from-emerald-900 via-teal-950 to-slate-900 border-b border-emerald-500/30 px-4 py-3 sticky top-0 z-40 backdrop-blur-md">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-400 font-bold shadow-lg shadow-emerald-500/20">
              <Zap className="w-5 h-5 text-emerald-400 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black tracking-widest text-emerald-400 uppercase bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30">
                  PHASE 6 • UNITE ENERGY
                </span>
                <span className="text-xs font-semibold text-slate-400">National Renewable Project Exchange & Platform Economy</span>
              </div>
              <h1 className="text-lg md:text-xl font-extrabold text-white tracking-tight">
                Unite Energy Marketplace <span className="text-emerald-400 font-medium text-sm">| Solar • Wind • BESS • EV • PPAs</span>
              </h1>
            </div>
          </div>

          {/* Active Marketplace Role Switcher */}
          <div className="flex items-center gap-2 bg-slate-900/90 border border-slate-800 rounded-xl p-1 shadow-inner">
            <span className="text-xs text-slate-400 px-2 flex items-center gap-1">
              <Users className="w-3.5 h-3.5 text-emerald-400" />
              Viewing as:
            </span>
            <select
              value={activeRole}
              onChange={(e) => setActiveRole(e.target.value as MarketplaceUserRole)}
              className="bg-slate-800 text-xs font-semibold text-emerald-300 px-3 py-1.5 rounded-lg border border-slate-700 focus:outline-none focus:border-emerald-400"
            >
              <option value="ENERGY_BUYER">🏢 Energy Buyer (C&I Industrial)</option>
              <option value="PROJECT_DEVELOPER">⚡ Project Developer / Owner</option>
              <option value="EPC_PROVIDER">🏗️ EPC Provider</option>
              <option value="EQUIPMENT_SUPPLIER">📦 Equipment Supplier</option>
              <option value="FRANCHISE_ORIGINATOR">🤝 Franchise Originator</option>
              <option value="MARKETPLACE_ADMIN">🛡️ Marketplace Admin / HQ</option>
              <option value="APPROVED_INVESTOR">💼 Approved Investor</option>
            </select>
          </div>
        </div>
      </div>

      {/* 2. REAL-TIME MARKETPLACE MACRO METRICS */}
      <div className="max-w-7xl mx-auto px-4 pt-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="bg-slate-900/80 border border-slate-800/80 rounded-xl p-3 shadow-sm hover:border-emerald-500/30 transition-all">
            <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider flex items-center justify-between">
              Total Supply
              <Zap className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <div className="text-xl font-extrabold text-white mt-1">192.4 <span className="text-xs text-emerald-400 font-normal">MW</span></div>
            <div className="text-[10px] text-emerald-400/90 mt-0.5">Across 5 States • 5 Projects</div>
          </div>

          <div className="bg-slate-900/80 border border-slate-800/80 rounded-xl p-3 shadow-sm hover:border-teal-500/30 transition-all">
            <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider flex items-center justify-between">
              Available MW
              <Cpu className="w-3.5 h-3.5 text-teal-400" />
            </div>
            <div className="text-xl font-extrabold text-teal-300 mt-1">82.0 <span className="text-xs text-teal-400 font-normal">MW</span></div>
            <div className="text-[10px] text-slate-400 mt-0.5">Ready for PPA Offtake</div>
          </div>

          <div className="bg-slate-900/80 border border-slate-800/80 rounded-xl p-3 shadow-sm hover:border-blue-500/30 transition-all">
            <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider flex items-center justify-between">
              C&I Demand
              <Building2 className="w-3.5 h-3.5 text-blue-400" />
            </div>
            <div className="text-xl font-extrabold text-blue-300 mt-1">71.0 <span className="text-xs text-blue-400 font-normal">MW</span></div>
            <div className="text-[10px] text-blue-400/90 mt-0.5">4 Active Industrial RFQs</div>
          </div>

          <div className="bg-slate-900/80 border border-slate-800/80 rounded-xl p-3 shadow-sm hover:border-purple-500/30 transition-all">
            <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider flex items-center justify-between">
              BESS Capacity
              <BatteryCharging className="w-3.5 h-3.5 text-purple-400" />
            </div>
            <div className="text-xl font-extrabold text-purple-300 mt-1">45 <span className="text-xs text-purple-400 font-normal">MW / 140MWh</span></div>
            <div className="text-[10px] text-purple-400/90 mt-0.5">Peak Shaving Storage</div>
          </div>

          <div className="bg-slate-900/80 border border-slate-800/80 rounded-xl p-3 shadow-sm hover:border-amber-500/30 transition-all">
            <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider flex items-center justify-between">
              Platform GMV
              <TrendingUp className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <div className="text-xl font-extrabold text-amber-300 mt-1">₹284 <span className="text-xs text-amber-400 font-normal">Cr</span></div>
            <div className="text-[10px] text-amber-400/90 mt-0.5">Underlying Energy Value</div>
          </div>

          <div className="bg-slate-900/80 border border-slate-800/80 rounded-xl p-3 shadow-sm hover:border-emerald-500/30 transition-all">
            <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider flex items-center justify-between">
              Originator Pool
              <Award className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <div className="text-xl font-extrabold text-emerald-300 mt-1">₹24.3 <span className="text-xs text-emerald-400 font-normal">Lakhs</span></div>
            <div className="text-[10px] text-emerald-400/90 mt-0.5">Franchise Partner Commissions</div>
          </div>
        </div>

        {/* DATA TRUST STATE BADGES BAR */}
        <div className="mt-4 bg-slate-900/50 border border-slate-800 rounded-xl px-4 py-2 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 font-medium text-slate-300">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span className="font-semibold text-white">Trust & Verification Matrix:</span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[11px] font-semibold">
              <CheckCircle2 className="w-3 h-3" /> VERIFIED (Reviewed Documents)
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-700/50 text-slate-300 border border-slate-600 text-[11px]">
              <HelpCircle className="w-3 h-3" /> UNVERIFIED (Submitted Data)
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[11px]">
              <TrendingUp className="w-3 h-3" /> ESTIMATED (Modelled Projection)
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/40 text-[11px]">
              <FileText className="w-3 h-3" /> INDICATIVE (Non-Binding Terms)
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/40 text-[11px]">
              <Lock className="w-3 h-3" /> CONTRACTED (Executed Agreement)
            </span>
          </div>
        </div>
      </div>

      {/* 3. PRIMARY MODULE TABS */}
      <div className="max-w-7xl mx-auto px-4 mt-6">
        <div className="flex overflow-x-auto gap-2 border-b border-slate-800 pb-2 scrollbar-none">
          <button
            onClick={() => setActiveTab("discover")}
            className={`px-4 py-2.5 rounded-xl font-semibold text-xs whitespace-nowrap transition-all flex items-center gap-2 ${
              activeTab === "discover"
                ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20"
                : "bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800"
            }`}
          >
            <Compass className="w-4 h-4" />
            1. Project Exchange ({projectsList.length})
          </button>

          <button
            onClick={() => setActiveTab("buyers_rfq")}
            className={`px-4 py-2.5 rounded-xl font-semibold text-xs whitespace-nowrap transition-all flex items-center gap-2 ${
              activeTab === "buyers_rfq"
                ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20"
                : "bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800"
            }`}
          >
            <Building2 className="w-4 h-4" />
            2. Buyers & Matching ({reqList.length})
          </button>

          <button
            onClick={() => setActiveTab("epc_suppliers")}
            className={`px-4 py-2.5 rounded-xl font-semibold text-xs whitespace-nowrap transition-all flex items-center gap-2 ${
              activeTab === "epc_suppliers"
                ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20"
                : "bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800"
            }`}
          >
            <Cpu className="w-4 h-4" />
            3. EPC & Equipment Network
          </button>

          <button
            onClick={() => setActiveTab("bess_ev")}
            className={`px-4 py-2.5 rounded-xl font-semibold text-xs whitespace-nowrap transition-all flex items-center gap-2 ${
              activeTab === "bess_ev"
                ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20"
                : "bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800"
            }`}
          >
            <BatteryCharging className="w-4 h-4" />
            4. BESS & EV Networks
          </button>

          <button
            onClick={() => setActiveTab("deal_room_contracts")}
            className={`px-4 py-2.5 rounded-xl font-semibold text-xs whitespace-nowrap transition-all flex items-center gap-2 ${
              activeTab === "deal_room_contracts"
                ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20"
                : "bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800"
            }`}
          >
            <Lock className="w-4 h-4" />
            5. Deal Rooms & PPAs
          </button>

          <button
            onClick={() => setActiveTab("financial_model")}
            className={`px-4 py-2.5 rounded-xl font-semibold text-xs whitespace-nowrap transition-all flex items-center gap-2 ${
              activeTab === "financial_model"
                ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20"
                : "bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800"
            }`}
          >
            <DollarSign className="w-4 h-4" />
            6. Financial Model Engine
          </button>

          <button
            onClick={() => setActiveTab("franchise_originator")}
            className={`px-4 py-2.5 rounded-xl font-semibold text-xs whitespace-nowrap transition-all flex items-center gap-2 ${
              activeTab === "franchise_originator"
                ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20"
                : "bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800"
            }`}
          >
            <Award className="w-4 h-4" />
            7. Franchise Originator Desk
          </button>

          <button
            onClick={() => setActiveTab("control_tower_compliance")}
            className={`px-4 py-2.5 rounded-xl font-semibold text-xs whitespace-nowrap transition-all flex items-center gap-2 ${
              activeTab === "control_tower_compliance"
                ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20"
                : "bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800"
            }`}
          >
            <Scale className="w-4 h-4" />
            8. Control Tower & Compliance
          </button>

          <button
            onClick={() => setActiveTab("energy_ai")}
            className={`px-4 py-2.5 rounded-xl font-semibold text-xs whitespace-nowrap transition-all flex items-center gap-2 ${
              activeTab === "energy_ai"
                ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20"
                : "bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800"
            }`}
          >
            <Sparkles className="w-4 h-4" />
            9. Energy AI Assistant
          </button>
        </div>
      </div>

      {/* 4. MAIN TAB CONTENTS */}
      <div className="max-w-7xl mx-auto px-4 mt-6">
        {/* ========================================================================= */}
        {/* TAB 1: RENEWABLE PROJECT EXCHANGE & DISCOVERY */}
        {/* ========================================================================= */}
        {activeTab === "discover" && (
          <div>
            {/* Search, Filter & Action Bar */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-md">
              <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
                {/* Search input */}
                <div className="relative w-full lg:w-96">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by project name, developer, state or technology..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                {/* Filters */}
                <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="bg-slate-950 text-xs text-slate-300 border border-slate-800 rounded-xl px-3 py-2 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="ALL">All Categories</option>
                    <option value="SOLAR_PARK">Solar Parks</option>
                    <option value="WIND_SOLAR_HYBRID">Wind-Solar Hybrid</option>
                    <option value="BESS_STORAGE">BESS Energy Storage</option>
                    <option value="EV_CHARGING">EV Charging Hubs</option>
                    <option value="OPEN_ACCESS_SOLAR">Open Access Solar</option>
                  </select>

                  <select
                    value={selectedState}
                    onChange={(e) => setSelectedState(e.target.value)}
                    className="bg-slate-950 text-xs text-slate-300 border border-slate-800 rounded-xl px-3 py-2 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="ALL">All States</option>
                    <option value="Telangana">Telangana</option>
                    <option value="Andhra Pradesh">Andhra Pradesh</option>
                    <option value="Maharashtra">Maharashtra</option>
                    <option value="Gujarat">Gujarat</option>
                    <option value="Karnataka">Karnataka</option>
                  </select>

                  <select
                    value={selectedStage}
                    onChange={(e) => setSelectedStage(e.target.value)}
                    className="bg-slate-950 text-xs text-slate-300 border border-slate-800 rounded-xl px-3 py-2 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="ALL">All Stages</option>
                    <option value="OPERATIONAL">Operational</option>
                    <option value="UNDER_CONSTRUCTION">Under Construction</option>
                    <option value="DEVELOPMENT">Development</option>
                  </select>

                  <button
                    onClick={() => setIsListingModalOpen(true)}
                    className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-1.5 shadow-md shadow-emerald-500/20 transition-all ml-auto"
                  >
                    <PlusCircle className="w-4 h-4" />
                    List a Project
                  </button>
                </div>
              </div>

              {/* Sliders for Min Capacity & Max Tariff */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 pt-3 border-t border-slate-800/80 text-xs text-slate-400">
                <div className="flex items-center gap-3">
                  <span className="w-32">Min Available Capacity:</span>
                  <input
                    type="range"
                    min="0"
                    max="50"
                    step="5"
                    value={minCapacityFilter}
                    onChange={(e) => setMinCapacityFilter(Number(e.target.value))}
                    className="flex-1 accent-emerald-500 cursor-pointer"
                  />
                  <span className="font-bold text-white w-16">{minCapacityFilter} MW</span>
                </div>

                <div className="flex items-center gap-3">
                  <span className="w-32">Max Expected Tariff:</span>
                  <input
                    type="range"
                    min="3.0"
                    max="6.0"
                    step="0.1"
                    value={maxTariffFilter}
                    onChange={(e) => setMaxTariffFilter(Number(e.target.value))}
                    className="flex-1 accent-emerald-500 cursor-pointer"
                  />
                  <span className="font-bold text-white w-16">₹{maxTariffFilter.toFixed(2)}/kWh</span>
                </div>
              </div>
            </div>

            {/* Project Listings Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
              {filteredProjects.map((project) => (
                <div
                  key={project.id}
                  className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden hover:border-emerald-500/40 transition-all flex flex-col justify-between shadow-lg group"
                >
                  <div>
                    {/* Card Header & Badges */}
                    <div className="p-5 pb-3">
                      <div className="flex items-start justify-between gap-2">
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                          {project.category.replace(/_/g, " ")}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {project.verification.level === "VERIFIED_PROJECT" ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                              <CheckCircle2 className="w-3 h-3" /> VERIFIED
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                              <Clock className="w-3 h-3" /> L3 DUE DILIGENCE
                            </span>
                          )}
                        </div>
                      </div>

                      <h3 className="text-base font-bold text-white mt-3 group-hover:text-emerald-300 transition-colors line-clamp-2">
                        {project.title}
                      </h3>

                      <div className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-500" />
                        {project.location}, {project.state}
                      </div>

                      <div className="text-[11px] text-slate-400 mt-1">
                        Developer: <span className="font-semibold text-slate-200">{project.developerName}</span>
                      </div>
                    </div>

                    {/* Key Metrics Matrix */}
                    <div className="grid grid-cols-2 gap-2 px-5 py-3 bg-slate-950/60 border-y border-slate-800/80 text-xs">
                      <div>
                        <div className="text-[10px] text-slate-400 uppercase">Available Power</div>
                        <div className="text-sm font-extrabold text-emerald-400 mt-0.5">
                          {project.commercial.availableCapacityMw} MW{" "}
                          <span className="text-[10px] text-slate-400 font-normal">/ {project.commercial.totalCapacityMw} MW</span>
                        </div>
                      </div>

                      <div>
                        <div className="text-[10px] text-slate-400 uppercase">Expected Tariff</div>
                        <div className="text-sm font-extrabold text-amber-400 mt-0.5">
                          ₹{project.commercial.expectedTariffInrPerKwh.toFixed(2)}{" "}
                          <span className="text-[10px] text-slate-400 font-normal">/ kWh</span>
                        </div>
                      </div>

                      <div>
                        <div className="text-[10px] text-slate-400 uppercase">Commercial Model</div>
                        <div className="text-xs font-semibold text-slate-200 mt-0.5">
                          {project.commercial.ppaModel.replace(/_/g, " ")} ({project.commercial.contractPeriodYears} Yrs)
                        </div>
                      </div>

                      <div>
                        <div className="text-[10px] text-slate-400 uppercase">COD Stage</div>
                        <div className="text-xs font-semibold text-slate-200 mt-0.5">
                          {project.technical.codStatus}
                        </div>
                      </div>
                    </div>

                    {/* Technical & Grid Summary */}
                    <div className="p-5 pt-3 text-xs text-slate-300 space-y-1.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-400">Grid Connectivity:</span>
                        <span className="font-medium text-slate-200 truncate max-w-[180px]">{project.technical.gridConnectivity}</span>
                      </div>
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-400">Module / Cell Tech:</span>
                        <span className="font-medium text-slate-200 truncate max-w-[180px]">{project.technical.moduleTech}</span>
                      </div>
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-400">Risk Score:</span>
                        <span className="font-bold text-emerald-400">{project.riskScore.overallRisk} RISK (Score: {project.trustScore}/100)</span>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="p-5 pt-0 grid grid-cols-2 gap-2">
                    <button
                      onClick={() => setSelectedProject(project)}
                      className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold py-2 px-3 rounded-xl border border-slate-700 flex items-center justify-center gap-1.5 transition-all"
                    >
                      <Eye className="w-3.5 h-3.5 text-slate-400" />
                      Due Diligence
                    </button>

                    <button
                      onClick={() => {
                        setTargetProjectForEoi(project);
                        setIsEoiModalOpen(true);
                      }}
                      className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 shadow-md shadow-emerald-500/20 transition-all"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Submit EOI
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {filteredProjects.length === 0 && (
              <div className="text-center py-16 bg-slate-900/40 border border-slate-800 rounded-2xl mt-6">
                <Compass className="w-10 h-10 text-slate-600 mx-auto mb-2" />
                <p className="text-sm text-slate-400">No renewable energy projects match the current search filters.</p>
                <button
                  onClick={() => {
                    setSelectedCategory("ALL");
                    setSelectedState("ALL");
                    setSelectedStage("ALL");
                    setMinCapacityFilter(0);
                    setMaxTariffFilter(10);
                    setSearchQuery("");
                  }}
                  className="mt-3 text-xs text-emerald-400 font-semibold hover:underline"
                >
                  Reset all filters
                </button>
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: BUYERS & MATCHING ENGINE */}
        {/* ========================================================================= */}
        {activeTab === "buyers_rfq" && (
          <div className="space-y-6">
            {/* Section 2A: Energy Matching Engine */}
            <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/30 border border-emerald-500/30 rounded-2xl p-6 shadow-xl">
              <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 pb-4 border-b border-slate-800">
                <div>
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-emerald-400 animate-spin" style={{ animationDuration: "8s" }} />
                    <h2 className="text-lg font-bold text-white">Algorithmic Energy Matching Engine</h2>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Select a buyer requirement to simulate automated multi-factor supply matching across active verified generation assets.
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-xs text-slate-400">Active Demand Requirement:</span>
                  <select
                    value={selectedReqForMatch}
                    onChange={(e) => setSelectedReqForMatch(e.target.value)}
                    className="bg-slate-950 text-xs font-semibold text-emerald-300 border border-emerald-500/40 rounded-xl px-3 py-2 focus:outline-none"
                  >
                    {reqList.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.buyerCompanyName} ({r.requiredCapacityMw} MW • {r.preferredStates.join("/")})
                      </option>
                    ))}
                  </select>

                  <button
                    onClick={() => setIsReqModalOpen(true)}
                    className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold px-3 py-2 rounded-xl flex items-center gap-1 shadow-sm"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    Post Requirement
                  </button>
                </div>
              </div>

              {/* Match Output Results */}
              <div className="mt-5 space-y-3">
                <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Top Recommended Supply Matches:</div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {matchResults.slice(0, 3).map((match, idx) => (
                    <div
                      key={match.project.id}
                      className={`p-4 rounded-xl border ${
                        idx === 0 ? "bg-emerald-950/40 border-emerald-500/50" : "bg-slate-950/70 border-slate-800"
                      } space-y-3`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                          {match.matchScore}% MATCH SCORE
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">Rank #{idx + 1}</span>
                      </div>

                      <div className="font-bold text-sm text-white line-clamp-1">{match.project.title}</div>

                      <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-300 bg-slate-900/60 p-2.5 rounded-lg">
                        <div>
                          <span className="text-slate-500 block text-[10px]">Supply Avail</span>
                          <span className="font-bold text-emerald-400">{match.project.commercial.availableCapacityMw} MW</span>
                        </div>
                        <div>
                          <span className="text-slate-500 block text-[10px]">Tariff</span>
                          <span className="font-bold text-amber-400">₹{match.project.commercial.expectedTariffInrPerKwh}/kWh</span>
                        </div>
                        <div>
                          <span className="text-slate-500 block text-[10px]">State Alignment</span>
                          <span className={match.stateMatch ? "text-emerald-400 font-bold" : "text-slate-400"}>
                            {match.project.state}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-500 block text-[10px]">Due Diligence</span>
                          <span className="text-emerald-300 font-bold">{match.project.verification.level}</span>
                        </div>
                      </div>

                      <div className="text-[10px] text-slate-400 italic">
                        *Non-binding recommendation based on tariff ceiling, capacity availability and state grid feasibility.
                      </div>

                      <button
                        onClick={() => {
                          setTargetProjectForEoi(match.project);
                          setIsEoiModalOpen(true);
                        }}
                        className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs py-2 rounded-lg transition-all"
                      >
                        Initiate EOI for this Match
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Section 2B: Active Buyer Profiles & Demands Directory */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Buyer Profiles */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-emerald-400" />
                    Verified C&I Energy Buyers ({sampleEnergyBuyers.length})
                  </h3>
                </div>

                <div className="mt-4 space-y-3">
                  {sampleEnergyBuyers.map((b) => (
                    <div key={b.id} className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 text-xs space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-white text-sm">{b.companyName}</span>
                        <span className="px-2 py-0.5 rounded text-[10px] bg-blue-500/20 text-blue-300 border border-blue-500/30">
                          {b.industryType}
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-2 text-slate-400 text-[11px]">
                        <div>
                          <span>Location:</span> <span className="font-semibold text-slate-200">{b.city}, {b.state}</span>
                        </div>
                        <div>
                          <span>Contract Demand:</span> <span className="font-semibold text-slate-200">{b.contractDemandKva} kVA</span>
                        </div>
                        <div>
                          <span>Target Renewable:</span> <span className="font-semibold text-emerald-400">{b.targetRenewablePercentage}%</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-1 text-[11px] text-slate-400">
                        <span>Current Grid Tariff: <span className="text-amber-400 font-bold">₹{b.currentGridTariffInr.toFixed(2)}/kWh</span></span>
                        <span>Required Capacity: <span className="text-emerald-400 font-bold">{b.requiredCapacityMw} MW</span></span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Expression of Interest Submissions */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <FileCheck className="w-4 h-4 text-emerald-400" />
                    Live Expressions of Interest ({eoiList.length})
                  </h3>
                </div>

                <div className="mt-4 space-y-3">
                  {eoiList.map((eoi) => (
                    <div key={eoi.id} className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 text-xs space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-white">{eoi.buyerCompanyName}</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                          {eoi.status}
                        </span>
                      </div>

                      <div className="text-[11px] text-slate-400">
                        Project: <span className="font-medium text-slate-200">{eoi.projectTitle}</span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-slate-400 text-[11px]">
                        <div>
                          <span>Req Capacity:</span> <span className="font-bold text-emerald-400">{eoi.requestedCapacityMw} MW</span>
                        </div>
                        <div>
                          <span>Proposed Tariff:</span> <span className="font-bold text-amber-400">₹{eoi.proposedTariffInrPerKwh}/kWh</span>
                        </div>
                      </div>

                      <div className="text-[11px] text-slate-400 bg-slate-900 p-2 rounded border border-slate-800/80">
                        "{eoi.specialRequirements}"
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 3: EPC & EQUIPMENT NETWORK */}
        {/* ========================================================================= */}
        {activeTab === "epc_suppliers" && (
          <div className="space-y-6">
            {/* 3A: EPC Network */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-emerald-400" />
                    Approved Mega EPC Network ({sampleEPCProviders.length})
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Pre-qualified engineering, procurement and construction partners with certified balance of systems (BOS).
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                {sampleEPCProviders.map((epc) => (
                  <div key={epc.id} className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 text-xs space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-bold text-white text-sm">{epc.companyName}</h4>
                        <div className="text-[11px] text-slate-400 mt-0.5">States: {epc.statesServed.join(", ")}</div>
                      </div>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        ★ {epc.rating.toFixed(2)} / 5.0
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 bg-slate-900/80 p-2.5 rounded-lg text-[11px]">
                      <div>
                        <span className="text-slate-500 block text-[10px]">MW Installed</span>
                        <span className="font-bold text-emerald-400">{epc.totalMwInstalled} MW</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-[10px]">Projects Done</span>
                        <span className="font-bold text-white">{epc.completedProjectsCount}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-[10px]">Experience</span>
                        <span className="font-bold text-white">{epc.experienceYears} Years</span>
                      </div>
                    </div>

                    <div>
                      <span className="text-slate-400 text-[10px] block">Certifications & Capabilities:</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {epc.certifications.map((c) => (
                          <span key={c} className="px-2 py-0.5 rounded bg-slate-800 text-[10px] text-slate-300">
                            {c}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="text-[11px] text-slate-400">
                      <span className="text-slate-500">Key Projects:</span> {epc.sampleProjects.join(" • ")}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 3B: Equipment Supplier Marketplace */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Layers className="w-4 h-4 text-teal-400" />
                    Tier-1 Renewable Equipment Catalog ({sampleEquipmentListings.length})
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Live warehouse inventory for Bifacial TopCon Modules, Central Inverters, BESS Battery Containers, and DC EV Dispensers.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
                {sampleEquipmentListings.map((eq) => (
                  <div key={eq.id} className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 text-xs flex flex-col justify-between space-y-3">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-teal-500/20 text-teal-300 border border-teal-500/30">
                          {eq.category}
                        </span>
                        <span className="text-[10px] font-bold text-emerald-400">{eq.verifiedTier}</span>
                      </div>

                      <h4 className="font-bold text-white text-sm mt-2">{eq.manufacturer}</h4>
                      <div className="text-[11px] font-mono text-slate-400">{eq.sku}</div>
                      <p className="text-[11px] text-slate-300 mt-1 line-clamp-2">{eq.specs}</p>
                    </div>

                    <div className="bg-slate-900/90 p-2.5 rounded-lg space-y-1 text-[11px]">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Price:</span>
                        <span className="font-extrabold text-amber-400">₹{eq.pricePerUnitInr.toLocaleString("en-IN")} / {eq.unit}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Stock Availability:</span>
                        <span className="font-bold text-emerald-400">{eq.stockAvailability.toLocaleString("en-IN")} units</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Lead Time:</span>
                        <span className="text-slate-200">{eq.leadTimeWeeks} Week(s)</span>
                      </div>
                      <div className="text-[10px] text-slate-500 truncate mt-1">
                        Hub: {eq.warehouseLocation}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 4: BESS & EV CHARGING NETWORKS */}
        {/* ========================================================================= */}
        {activeTab === "bess_ev" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* BESS Opportunities */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <BatteryCharging className="w-4 h-4 text-purple-400" />
                  Battery Energy Storage (BESS) Opportunities
                </h3>
              </div>

              <div className="mt-4 space-y-4">
                {sampleBESSOpportunities.map((bess) => (
                  <div key={bess.id} className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 text-xs space-y-2.5">
                    <div className="flex items-start justify-between">
                      <h4 className="font-bold text-white text-sm">{bess.title}</h4>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                        {bess.application}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 bg-slate-900 p-2.5 rounded-lg text-[11px]">
                      <div>
                        <span className="text-slate-500 block text-[10px]">Power / Energy</span>
                        <span className="font-bold text-purple-300">{bess.capacityMw} MW / {bess.capacityMwh} MWh</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-[10px]">Duration</span>
                        <span className="font-bold text-white">{bess.durationHours} Hours</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-[10px]">State / Status</span>
                        <span className="font-bold text-emerald-400">{bess.locationState} ({bess.projectStatus})</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span>Chemistry: <span className="text-slate-200 font-semibold">{bess.batteryTech}</span></span>
                      <span>Est Capex: <span className="text-amber-400 font-bold">₹{(bess.estimatedCapexInr / 10000000).toFixed(1)} Cr</span></span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* EV FastGrid Charging Hubs */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Car className="w-4 h-4 text-emerald-400" />
                  Unite EV FastGrid Highway Charging Hubs
                </h3>
              </div>

              <div className="mt-4 space-y-4">
                {sampleEVStations.map((stn) => (
                  <div key={stn.id} className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 text-xs space-y-2.5">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-bold text-white text-sm">{stn.stationName}</h4>
                        <div className="text-[11px] text-slate-400">{stn.location}, {stn.state}</div>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        stn.liveAvailability === "AVAILABLE" ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-500/20 text-amber-300"
                      }`}>
                        {stn.liveAvailability}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 bg-slate-900 p-2.5 rounded-lg text-[11px]">
                      <div>
                        <span className="text-slate-500 block text-[10px]">Total Power</span>
                        <span className="font-bold text-emerald-400">{stn.totalPowerKw} kW Fast DC</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-[10px]">Monthly Usage</span>
                        <span className="font-bold text-white">{stn.usageKwhMonthly.toLocaleString("en-IN")} kWh</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-[10px]">Monthly Revenue</span>
                        <span className="font-bold text-amber-400">₹{stn.revenueMonthlyInr.toLocaleString("en-IN")}</span>
                      </div>
                    </div>

                    <div className="text-[11px] text-slate-400">
                      <span className="text-slate-500">Chargers:</span> {stn.chargerTypes.join(" • ")}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 5: DEAL ROOMS & CONTRACTS */}
        {/* ========================================================================= */}
        {activeTab === "deal_room_contracts" && (
          <div className="space-y-6">
            {/* Digital Deal Room */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
                <div>
                  <div className="flex items-center gap-2">
                    <Lock className="w-4 h-4 text-emerald-400" />
                    <h3 className="text-sm font-bold text-white">Digital Deal Room (Confidential NDA Protected)</h3>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Bank-grade encrypted data room with dynamic watermarking, role-based download restrictions, and cryptographic audit logs.
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                  CONFIDENTIAL NDA ACTIVE
                </span>
              </div>

              {sampleDigitalDealRooms.map((room) => (
                <div key={room.id} className="mt-4 space-y-4">
                  <div className="text-xs text-slate-300 bg-slate-950 p-3 rounded-xl border border-slate-800 flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-white">{room.dealTitle}</span>
                    <span className="text-slate-400">Project ID: <span className="font-mono text-emerald-400">{room.projectId}</span></span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {room.folders.map((f) => (
                      <div key={f.folderName} className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs space-y-2.5">
                        <div className="font-bold text-emerald-400 text-xs pb-1 border-b border-slate-800">{f.folderName}</div>
                        <div className="space-y-2">
                          {f.documents.map((doc) => (
                            <div key={doc.id} className="p-2 rounded bg-slate-900 border border-slate-800/80 flex items-center justify-between gap-2">
                              <div className="truncate">
                                <div className="font-semibold text-white truncate">{doc.title}</div>
                                <div className="text-[10px] text-slate-400">{doc.version} • {doc.sizeMb} MB</div>
                              </div>
                              <button
                                onClick={() => alert(`Accessing verified secure document: ${doc.title} (Watermark applied)`)}
                                className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-semibold rounded flex items-center gap-1 shrink-0"
                              >
                                <Eye className="w-3 h-3 text-emerald-400" />
                                View
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Audit Trail Log */}
                  <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-[11px] text-slate-400">
                    <div className="font-bold text-slate-300 mb-1.5 flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                      Deal Room Immutable Audit Trail:
                    </div>
                    <div className="space-y-1 font-mono text-[10px]">
                      {room.auditLog.map((log, i) => (
                        <div key={i} className="text-slate-400">
                          [{new Date(log.timestamp).toLocaleTimeString()}] <span className="text-emerald-300">{log.user}</span> executed <span className="text-amber-300">{log.action}</span> from IP {log.ip}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* PPA & Group Captive Rule 4 Compliance Table */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Executed & Indicative PPAs */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                <h3 className="text-sm font-bold text-white pb-3 border-b border-slate-800 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-emerald-400" />
                  Energy Contracts & PPA Tracker ({sampleEnergyContracts.length})
                </h3>

                <div className="mt-4 space-y-3">
                  {sampleEnergyContracts.map((ctr) => (
                    <div key={ctr.id} className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 text-xs space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-white font-mono">{ctr.contractNumber}</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          ctr.status === "ACTIVE" ? "bg-emerald-500/20 text-emerald-300" : "bg-blue-500/20 text-blue-300"
                        }`}>
                          {ctr.status}
                        </span>
                      </div>

                      <div className="text-[11px] text-slate-300">
                        Buyer: <span className="font-semibold text-white">{ctr.buyerName}</span> • Seller: {ctr.sellerName}
                      </div>

                      <div className="grid grid-cols-3 gap-2 bg-slate-900 p-2 rounded text-[11px]">
                        <div>
                          <span className="text-slate-500 block text-[10px]">Capacity</span>
                          <span className="font-bold text-emerald-400">{ctr.contractedCapacityMw} MW</span>
                        </div>
                        <div>
                          <span className="text-slate-500 block text-[10px]">Tariff</span>
                          <span className="font-bold text-amber-400">₹{ctr.tariffPerKwhInr.toFixed(2)}/kWh</span>
                        </div>
                        <div>
                          <span className="text-slate-500 block text-[10px]">Tenure</span>
                          <span className="font-bold text-white">{ctr.tenureYears} Years</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Group Captive Rule 4 Structure */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                <h3 className="text-sm font-bold text-white pb-3 border-b border-slate-800 flex items-center gap-2">
                  <Scale className="w-4 h-4 text-emerald-400" />
                  Group Captive Rule 4 Equity & Offtake Verification
                </h3>

                {sampleGroupCaptiveRecords.map((gc) => (
                  <div key={gc.id} className="mt-4 p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 text-xs space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white">{gc.specialPurposeVehicleName}</span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        {gc.complianceStatus}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 bg-slate-900 p-2.5 rounded-lg text-[11px]">
                      <div>
                        <span className="text-slate-400 text-[10px] block">Captive Equity (Min 26% required)</span>
                        <span className="font-extrabold text-emerald-400 text-sm">{gc.captiveConsumerEquityPct}% Held</span>
                      </div>
                      <div>
                        <span className="text-slate-400 text-[10px] block">Captive Offtake (Min 51% required)</span>
                        <span className="font-extrabold text-emerald-400 text-sm">{gc.captiveOfftakePct}% Contracted</span>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <span className="text-[10px] text-slate-400 uppercase font-semibold">Participating Shareholders:</span>
                      {gc.participatingBuyers.map((b) => (
                        <div key={b.buyerName} className="flex items-center justify-between p-1.5 bg-slate-900/60 rounded text-[11px]">
                          <span className="text-slate-200">{b.buyerName}</span>
                          <span className="text-emerald-400 font-bold">{b.equityPct}% Eq (₹{(b.equityContributionInr / 10000000).toFixed(1)} Cr) • {b.offtakeCapacityMw} MW</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 6: FINANCIAL MODEL ENGINE */}
        {/* ========================================================================= */}
        {activeTab === "financial_model" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Inputs Panel */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-emerald-400" />
                  Financial Model Parameters
                </h3>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="text-slate-400 block mb-1">Project Capacity (MW)</label>
                  <input
                    type="number"
                    value={finInputs.capacityMw}
                    onChange={(e) => setFinInputs({ ...finInputs, capacityMw: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-bold"
                  />
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">Capex per MW (₹ / MW)</label>
                  <input
                    type="number"
                    value={finInputs.capexPerMwInr}
                    onChange={(e) => setFinInputs({ ...finInputs, capexPerMwInr: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-bold"
                  />
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">Expected CUF %</label>
                  <input
                    type="number"
                    step="0.1"
                    value={finInputs.expectedCufPct}
                    onChange={(e) => setFinInputs({ ...finInputs, expectedCufPct: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-bold"
                  />
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">PPA Tariff (₹ / kWh)</label>
                  <input
                    type="number"
                    step="0.05"
                    value={finInputs.tariffInrPerKwh}
                    onChange={(e) => setFinInputs({ ...finInputs, tariffInrPerKwh: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-bold"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-slate-400 block mb-1">Debt %</label>
                    <input
                      type="number"
                      value={finInputs.debtPct}
                      onChange={(e) => setFinInputs({ ...finInputs, debtPct: Number(e.target.value) })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-bold"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1">Interest %</label>
                    <input
                      type="number"
                      step="0.25"
                      value={finInputs.loanInterestPct}
                      onChange={(e) => setFinInputs({ ...finInputs, loanInterestPct: Number(e.target.value) })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-bold"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Calculated Outputs Panel */}
            <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                  Estimated Pro-Forma Returns & Cash Flow
                </h3>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                  MODELLED / ESTIMATED PROJECTION
                </span>
              </div>

              {/* Key Output Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                  <div className="text-[10px] text-slate-400 uppercase">Total Capex</div>
                  <div className="text-xl font-extrabold text-white mt-1">₹{(financialResults.totalCapex / 10000000).toFixed(2)} <span className="text-xs text-slate-400">Cr</span></div>
                  <div className="text-[10px] text-slate-500 mt-1">Debt: ₹{(financialResults.debtCapex / 10000000).toFixed(2)} Cr</div>
                </div>

                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                  <div className="text-[10px] text-slate-400 uppercase">Annual Gen (Yr 1)</div>
                  <div className="text-xl font-extrabold text-emerald-400 mt-1">{(financialResults.annualGenMwh / 1000).toFixed(2)} <span className="text-xs">M Units</span></div>
                  <div className="text-[10px] text-slate-500 mt-1">{financialResults.annualGenMwh} MWh / year</div>
                </div>

                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                  <div className="text-[10px] text-slate-400 uppercase">Annual Revenue</div>
                  <div className="text-xl font-extrabold text-amber-400 mt-1">₹{(financialResults.annualRevenue / 10000000).toFixed(2)} <span className="text-xs">Cr</span></div>
                  <div className="text-[10px] text-emerald-400 mt-1">EBITDA: ₹{(financialResults.ebitda / 10000000).toFixed(2)} Cr</div>
                </div>

                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                  <div className="text-[10px] text-slate-400 uppercase">Project IRR</div>
                  <div className="text-xl font-extrabold text-emerald-300 mt-1">{financialResults.projectIrrPct}%</div>
                  <div className="text-[10px] text-slate-400 mt-1">Payback: {financialResults.paybackPeriodYears} Years</div>
                </div>
              </div>

              {/* Pro-Forma Cash Flow Breakdown */}
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs space-y-2">
                <div className="font-bold text-white text-xs mb-2">25-Year Pro-Forma Economics Summary:</div>
                <div className="flex justify-between py-1 border-b border-slate-900 text-slate-300">
                  <span>Gross Operating Revenue (Year 1):</span>
                  <span className="font-bold text-white">₹{financialResults.annualRevenue.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-900 text-slate-300">
                  <span>Annual O&M Operations & Insurance:</span>
                  <span className="font-bold text-rose-400">- ₹{financialResults.annualOpex.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-900 text-slate-300">
                  <span>Net Operating Income (EBITDA):</span>
                  <span className="font-bold text-emerald-400">₹{financialResults.ebitda.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between py-1 text-slate-300">
                  <span>Estimated Net Present Value (NPV @ 10% WACC):</span>
                  <span className="font-bold text-amber-400">₹{financialResults.npvCrores} Crores</span>
                </div>
              </div>

              <div className="text-[11px] text-slate-500 italic bg-slate-950/60 p-3 rounded-lg border border-slate-800/80">
                Notice: All financial modeling outputs are indicative mathematical estimates based on user-entered solar radiation and tariff assumptions. They do not constitute guaranteed returns or formal investment advice.
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 7: FRANCHISE ORIGINATOR DESK */}
        {/* ========================================================================= */}
        {activeTab === "franchise_originator" && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-slate-900 via-emerald-950/40 to-slate-900 border border-emerald-500/40 rounded-2xl p-6 shadow-xl">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Award className="w-5 h-5 text-emerald-400" />
                    <h2 className="text-lg font-bold text-white">Franchise Energy Originator Desk</h2>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Unite Solar franchise partners earn recurring originator commissions (0.75% of Year-1 PPA value) by connecting local industrial & commercial power buyers.
                  </p>
                </div>

                <div className="bg-slate-950 px-4 py-2.5 rounded-xl border border-emerald-500/30 text-right">
                  <div className="text-[10px] text-slate-400 uppercase font-semibold">Total Originator Pool</div>
                  <div className="text-lg font-extrabold text-emerald-400">₹24,30,000 <span className="text-xs font-normal text-slate-400">INR</span></div>
                </div>
              </div>

              {/* Originator Pipeline Table */}
              <div className="mt-6 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px]">
                      <th className="pb-3 font-semibold">Franchise Store</th>
                      <th className="pb-3 font-semibold">Partner Name</th>
                      <th className="pb-3 font-semibold">C&I Client</th>
                      <th className="pb-3 font-semibold">Deal Type</th>
                      <th className="pb-3 font-semibold">MW</th>
                      <th className="pb-3 font-semibold">Status</th>
                      <th className="pb-3 font-semibold text-right">Commission</th>
                      <th className="pb-3 font-semibold text-right">Payout</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {sampleFranchiseOriginators.map((orig) => (
                      <tr key={orig.id} className="hover:bg-slate-950/40">
                        <td className="py-3 font-medium text-white">{orig.franchiseName}</td>
                        <td className="py-3 text-slate-300">{orig.partnerName}</td>
                        <td className="py-3 font-semibold text-emerald-300">{orig.leadCompanyName}</td>
                        <td className="py-3 text-slate-400">{orig.opportunityType}</td>
                        <td className="py-3 font-bold text-white">{orig.capacityMw} MW</td>
                        <td className="py-3">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                            {orig.dealStatus}
                          </span>
                        </td>
                        <td className="py-3 text-right font-extrabold text-amber-400">
                          ₹{orig.calculatedCommissionInr.toLocaleString("en-IN")}
                        </td>
                        <td className="py-3 text-right">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            orig.payoutStatus === "PAID" ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-500/20 text-amber-300"
                          }`}>
                            {orig.payoutStatus}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 8: CONTROL TOWER & COMPLIANCE */}
        {/* ========================================================================= */}
        {activeTab === "control_tower_compliance" && (
          <div className="space-y-6">
            {/* National Energy Map & Supply-Demand Balance */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Globe className="w-4 h-4 text-emerald-400" />
                    National Energy Grid Control Tower & Multi-State Distribution
                  </h3>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-4">
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs">
                  <span className="font-bold text-white block text-sm">Andhra Pradesh</span>
                  <div className="text-emerald-400 font-extrabold text-base mt-1">100.0 MW Solar</div>
                  <div className="text-[10px] text-slate-400 mt-1">Rayalaseema Ultra Park (Operational)</div>
                </div>

                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs">
                  <span className="font-bold text-white block text-sm">Gujarat</span>
                  <div className="text-teal-400 font-extrabold text-base mt-1">50.0 MW Wind-Solar</div>
                  <div className="text-[10px] text-slate-400 mt-1">Khavda Hybrid (Under Construction)</div>
                </div>

                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs">
                  <span className="font-bold text-white block text-sm">Telangana</span>
                  <div className="text-purple-400 font-extrabold text-base mt-1">20.0 MW BESS</div>
                  <div className="text-[10px] text-slate-400 mt-1">Hyderabad Storage Hub (Operational)</div>
                </div>

                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs">
                  <span className="font-bold text-white block text-sm">Maharashtra</span>
                  <div className="text-amber-400 font-extrabold text-base mt-1">2.4 MW EV Hub</div>
                  <div className="text-[10px] text-slate-400 mt-1">Pune Expressway Corridor (Operational)</div>
                </div>
              </div>
            </div>

            {/* Compliance Matrix & Policy Watch */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Compliance Matrix */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                <h3 className="text-sm font-bold text-white pb-3 border-b border-slate-800 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  Regulatory & Due Diligence Compliance Checklist
                </h3>

                <div className="mt-4 space-y-3">
                  {sampleComplianceChecks.map((chk) => (
                    <div key={chk.id} className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 text-xs space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-white">{chk.title}</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                          {chk.status}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400">{chk.notes}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* State Energy Policy Watch */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                <h3 className="text-sm font-bold text-white pb-3 border-b border-slate-800 flex items-center gap-2">
                  <Scale className="w-4 h-4 text-amber-400" />
                  State Energy Regulatory Policy Watch
                </h3>

                <div className="mt-4 space-y-3">
                  {sampleStatePolicyWatch.map((pol) => (
                    <div key={pol.id} className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 text-xs space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-white">{pol.state} — {pol.regulationName}</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300">
                          {pol.status}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-300">{pol.policySummary}</p>
                      <div className="flex justify-between text-[10px] text-slate-400 pt-1">
                        <span>Open Access Surcharge: <span className="font-bold text-amber-400">₹{pol.openAccessChargesInr.toFixed(2)}/kWh</span></span>
                        <span>Effective: {pol.effectiveDate}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 9: ENERGY AI ASSISTANT */}
        {/* ========================================================================= */}
        {activeTab === "energy_ai" && (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Unite Energy AI Knowledge & Due Diligence Assistant</h3>
                  <p className="text-xs text-slate-400">
                    Grounded queries on Group Captive Rule 4, Tariff structures, BESS sizing, PPA clauses, and Project verification.
                  </p>
                </div>
              </div>

              {/* Prompt Suggestion Chips */}
              <div className="flex flex-wrap gap-2 pt-2">
                {[
                  "Explain Group Captive Rule 4 equity and 51% offtake requirement",
                  "What are current open access benchmark tariffs in Telangana and Maharashtra?",
                  "How does BESS peak shaving benefit industrial pharmaceutical plants?",
                  "What are the 6 due diligence stages required for verified projects?"
                ].map((chip) => (
                  <button
                    key={chip}
                    onClick={() => {
                      setAiQuery(chip);
                      handleAskAI(chip);
                    }}
                    className="text-xs bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-emerald-300 px-3 py-1.5 rounded-lg transition-all text-left"
                  >
                    💡 {chip}
                  </button>
                ))}
              </div>

              {/* Input box */}
              <div className="flex gap-2 pt-2">
                <input
                  type="text"
                  value={aiQuery}
                  onChange={(e) => setAiQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAskAI()}
                  placeholder="Ask any technical, regulatory or commercial energy marketplace question..."
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                />
                <button
                  onClick={() => handleAskAI()}
                  disabled={isAiThinking}
                  className="bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-bold text-xs px-5 py-2.5 rounded-xl flex items-center gap-1.5 transition-all shadow-md shadow-emerald-500/20"
                >
                  <Send className="w-3.5 h-3.5" />
                  {isAiThinking ? "Analyzing..." : "Ask AI"}
                </button>
              </div>

              {/* AI Answer Output */}
              {aiResponse && (
                <div className="bg-slate-950 p-5 rounded-xl border border-emerald-500/30 text-xs space-y-3 mt-4">
                  <div className="flex items-center justify-between text-[11px] border-b border-slate-800 pb-2">
                    <span className="font-bold text-emerald-400 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      Grounded AI Regulatory & Market Response
                    </span>
                    <span className="text-slate-500">Data Date: {aiResponse.date}</span>
                  </div>

                  <p className="text-slate-200 leading-relaxed text-sm">{aiResponse.answer}</p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-slate-900 text-[10px] text-slate-400">
                    <div>
                      <span className="text-slate-500">Source:</span> {aiResponse.source}
                    </div>
                    <div>
                      <span className="text-slate-500">Confidence:</span> {aiResponse.confidence}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* MODAL 1: PROJECT DUE DILIGENCE & DETAILS */}
      {/* ========================================================================= */}
      {selectedProject && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-800 pb-4">
              <div>
                <span className="px-2.5 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  {selectedProject.category}
                </span>
                <h2 className="text-lg font-bold text-white mt-1.5">{selectedProject.title}</h2>
                <div className="text-xs text-slate-400">{selectedProject.location}, {selectedProject.state} • Developer: {selectedProject.developerName}</div>
              </div>
              <button
                onClick={() => setSelectedProject(null)}
                className="w-8 h-8 rounded-lg bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            {/* 6-Point Verification Audit */}
            <div>
              <h3 className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-3">
                6-Stage Due Diligence Audit Matrix (Verified by {selectedProject.verification.verifiedBy})
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="flex justify-between font-bold text-white">
                    <span>1. Developer & Corporate KYC</span>
                    <span className="text-emerald-400">{selectedProject.verification.developerChecklist.score}/100</span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">{selectedProject.verification.developerChecklist.notes}</div>
                </div>

                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="flex justify-between font-bold text-white">
                    <span>2. Land Title & Lease Validity</span>
                    <span className="text-emerald-400">{selectedProject.verification.landChecklist.score}/100</span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">{selectedProject.verification.landChecklist.notes}</div>
                </div>

                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="flex justify-between font-bold text-white">
                    <span>3. Grid Substation Bay Allocation</span>
                    <span className="text-emerald-400">{selectedProject.verification.gridChecklist.score}/100</span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">{selectedProject.verification.gridChecklist.notes}</div>
                </div>

                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="flex justify-between font-bold text-white">
                    <span>4. Statutory Clearances & CEIG</span>
                    <span className="text-emerald-400">{selectedProject.verification.approvalsChecklist.score}/100</span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">{selectedProject.verification.approvalsChecklist.notes}</div>
                </div>

                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="flex justify-between font-bold text-white">
                    <span>5. Technical CUF & PVSyst Audit</span>
                    <span className="text-emerald-400">{selectedProject.verification.technicalChecklist.score}/100</span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">{selectedProject.verification.technicalChecklist.notes}</div>
                </div>

                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="flex justify-between font-bold text-white">
                    <span>6. Group Captive & PPA Structure</span>
                    <span className="text-emerald-400">{selectedProject.verification.commercialChecklist.score}/100</span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">{selectedProject.verification.commercialChecklist.notes}</div>
                </div>
              </div>
            </div>

            {/* Document Repository */}
            <div>
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">Verified Technical & Legal Documents</h3>
              <div className="space-y-2">
                {selectedProject.documents.map((doc) => (
                  <div key={doc.id} className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs">
                    <div>
                      <div className="font-semibold text-white">{doc.title}</div>
                      <div className="text-[10px] text-slate-400">Verified by {doc.verifiedBy} on {doc.date}</div>
                    </div>
                    <button
                      onClick={() => alert(`Opening secure document: ${doc.title}`)}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold flex items-center gap-1"
                    >
                      <Download className="w-3.5 h-3.5" />
                      View Doc
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
              <button
                onClick={() => setSelectedProject(null)}
                className="px-4 py-2 bg-slate-800 text-slate-300 text-xs font-semibold rounded-xl"
              >
                Close
              </button>
              <button
                onClick={() => {
                  setTargetProjectForEoi(selectedProject);
                  setSelectedProject(null);
                  setIsEoiModalOpen(true);
                }}
                className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold rounded-xl"
              >
                Proceed to Submit EOI
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: SUBMIT EXPRESSION OF INTEREST (EOI) */}
      {/* ========================================================================= */}
      {isEoiModalOpen && targetProjectForEoi && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form onSubmit={handleCreateEoi} className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-800 pb-3">
              <div>
                <h2 className="text-base font-bold text-white">Submit Expression of Interest (EOI)</h2>
                <div className="text-xs text-slate-400">Project: {targetProjectForEoi.title}</div>
              </div>
              <button
                type="button"
                onClick={() => setIsEoiModalOpen(false)}
                className="w-7 h-7 rounded-lg bg-slate-800 text-slate-400 flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Buyer Company Name</label>
                <input
                  type="text"
                  required
                  value={eoiForm.buyerCompanyName}
                  onChange={(e) => setEoiForm({ ...eoiForm, buyerCompanyName: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-semibold"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-slate-400 block mb-1">Contact Person</label>
                  <input
                    type="text"
                    required
                    value={eoiForm.contactPerson}
                    onChange={(e) => setEoiForm({ ...eoiForm, contactPerson: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Phone Number</label>
                  <input
                    type="text"
                    required
                    value={eoiForm.contactPhone}
                    onChange={(e) => setEoiForm({ ...eoiForm, contactPhone: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-slate-400 block mb-1">Requested Capacity (MW)</label>
                  <input
                    type="number"
                    step="0.5"
                    required
                    value={eoiForm.requestedCapacityMw}
                    onChange={(e) => setEoiForm({ ...eoiForm, requestedCapacityMw: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-bold"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Proposed Tariff (₹/kWh)</label>
                  <input
                    type="number"
                    step="0.05"
                    required
                    value={eoiForm.proposedTariffInrPerKwh}
                    onChange={(e) => setEoiForm({ ...eoiForm, proposedTariffInrPerKwh: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Special Commercial / Technical Notes</label>
                <textarea
                  rows={3}
                  value={eoiForm.specialRequirements}
                  onChange={(e) => setEoiForm({ ...eoiForm, specialRequirements: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white text-xs"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setIsEoiModalOpen(false)}
                className="px-4 py-2 bg-slate-800 text-slate-300 text-xs font-semibold rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold rounded-xl shadow-md"
              >
                Confirm & Submit EOI
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 3: LIST A NEW RENEWABLE PROJECT */}
      {/* ========================================================================= */}
      {isListingModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form onSubmit={handleCreateProject} className="bg-slate-900 border border-slate-800 rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-800 pb-3">
              <div>
                <h2 className="text-base font-bold text-white">List Renewable Energy Project</h2>
                <p className="text-xs text-slate-400">Submissions enter DRAFT / LEVEL_0_UNVERIFIED until reviewed by Due Diligence team.</p>
              </div>
              <button
                type="button"
                onClick={() => setIsListingModalOpen(false)}
                className="w-7 h-7 rounded-lg bg-slate-800 text-slate-400 flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Project Name / Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 50 MW Warangal Solar Park Cluster"
                  value={newProjectForm.title}
                  onChange={(e) => setNewProjectForm({ ...newProjectForm, title: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-semibold"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-slate-400 block mb-1">Category</label>
                  <select
                    value={newProjectForm.category}
                    onChange={(e) => setNewProjectForm({ ...newProjectForm, category: e.target.value as EnergyCategory })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  >
                    <option value="SOLAR_PARK">Solar Park</option>
                    <option value="WIND_SOLAR_HYBRID">Wind-Solar Hybrid</option>
                    <option value="BESS_STORAGE">BESS Storage</option>
                    <option value="EV_CHARGING">EV Charging Hub</option>
                    <option value="OPEN_ACCESS_SOLAR">Open Access Solar</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Developer / Entity</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. CleanEnergy SPV Pvt Ltd"
                    value={newProjectForm.developerName}
                    onChange={(e) => setNewProjectForm({ ...newProjectForm, developerName: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-slate-400 block mb-1">State</label>
                  <select
                    value={newProjectForm.state}
                    onChange={(e) => setNewProjectForm({ ...newProjectForm, state: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  >
                    <option value="Telangana">Telangana</option>
                    <option value="Andhra Pradesh">Andhra Pradesh</option>
                    <option value="Maharashtra">Maharashtra</option>
                    <option value="Gujarat">Gujarat</option>
                    <option value="Karnataka">Karnataka</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Total MW</label>
                  <input
                    type="number"
                    required
                    value={newProjectForm.totalCapacityMw}
                    onChange={(e) => setNewProjectForm({ ...newProjectForm, totalCapacityMw: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-bold"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Avail MW</label>
                  <input
                    type="number"
                    required
                    value={newProjectForm.availableCapacityMw}
                    onChange={(e) => setNewProjectForm({ ...newProjectForm, availableCapacityMw: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-slate-400 block mb-1">Expected Tariff (₹/kWh)</label>
                  <input
                    type="number"
                    step="0.05"
                    required
                    value={newProjectForm.expectedTariffInrPerKwh}
                    onChange={(e) => setNewProjectForm({ ...newProjectForm, expectedTariffInrPerKwh: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-bold"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">PPA Model</label>
                  <select
                    value={newProjectForm.ppaModel}
                    onChange={(e) => setNewProjectForm({ ...newProjectForm, ppaModel: e.target.value as any })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  >
                    <option value="GROUP_CAPTIVE">Group Captive</option>
                    <option value="PPA_THIRD_PARTY">Third Party PPA</option>
                    <option value="RESCO">RESCO</option>
                    <option value="CAPEX_SALE">CAPEX Sale</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setIsListingModalOpen(false)}
                className="px-4 py-2 bg-slate-800 text-slate-300 text-xs font-semibold rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold rounded-xl shadow-md"
              >
                Submit for Verification
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
