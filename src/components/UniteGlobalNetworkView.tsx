import React, { useState, useMemo } from "react";
import {
  Globe,
  Zap,
  Building2,
  ShieldCheck,
  TrendingUp,
  DollarSign,
  FileText,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  PlusCircle,
  Sparkles,
  Search,
  Filter,
  Layers,
  Award,
  Users,
  Compass,
  Scale,
  Download,
  Info,
  Clock,
  MapPin,
  RefreshCw,
  BarChart3,
  Sliders,
  ChevronRight,
  ExternalLink,
  Lock,
  FileCheck,
  Send,
  HelpCircle,
  Share2,
  Briefcase,
  Leaf,
  Droplets,
  Truck,
  Check,
  X
} from "lucide-react";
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
} from "../data/phase7Data";
import {
  CountryMasterConfig,
  GlobalCountryCode,
  GlobalEnergyProjectListing,
  GlobalEnergyBuyerProfile,
  InternationalPPAContract,
  GlobalProductCatalogItem,
  InternationalShipmentRecord,
  CarbonAttributeRecord,
  GreenHydrogenOpportunity,
  RenewableFinancingOpportunity,
  CountryLaunchChecklist,
  ViewMode
} from "../types";

interface UniteGlobalNetworkViewProps {
  onNavigateView: (view: ViewMode) => void;
}

export const UniteGlobalNetworkView: React.FC<UniteGlobalNetworkViewProps> = ({ onNavigateView }) => {
  // Navigation subtabs inside Phase 7
  const [activeTab, setActiveTab] = useState<
    | "overview"
    | "countries"
    | "projects"
    | "buyers_matching"
    | "contracts"
    | "tax_engine"
    | "finance_bi"
    | "supply_chain"
    | "hydrogen_carbon"
    | "expansion_playbook"
    | "ai_advisor"
  >("overview");

  // Multi-currency selected display currency
  const [selectedCurrency, setSelectedCurrency] = useState<string>("USD");

  // State collections
  const [countryMasters, setCountryMasters] = useState<CountryMasterConfig[]>(initialCountryMasters);
  const [projects, setProjects] = useState<GlobalEnergyProjectListing[]>(initialGlobalEnergyProjects);
  const [buyers, setBuyers] = useState<GlobalEnergyBuyerProfile[]>(initialGlobalEnergyBuyers);
  const [contracts, setContracts] = useState<InternationalPPAContract[]>(initialInternationalContracts);
  const [checklists, setChecklists] = useState<Record<string, CountryLaunchChecklist>>(initialCountryLaunchChecklists);

  // Selected Country for Master Modal / Drawer
  const [selectedCountryCode, setSelectedCountryCode] = useState<string | null>("AE");
  const [selectedProject, setSelectedProject] = useState<GlobalEnergyProjectListing | null>(null);
  const [selectedBuyer, setSelectedBuyer] = useState<GlobalEnergyBuyerProfile | null>(null);

  // Filters
  const [continentFilter, setContinentFilter] = useState<string>("ALL");
  const [countryFilter, setCountryFilter] = useState<string>("ALL");
  const [projectCategoryFilter, setProjectCategoryFilter] = useState<string>("ALL");
  const [projectStatusFilter, setProjectStatusFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Modals & UI States
  const [showAddProjectModal, setShowAddProjectModal] = useState<boolean>(false);
  const [showDraftPpaModal, setShowDraftPpaModal] = useState<boolean>(false);
  const [showSignOffModal, setShowSignOffModal] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Interactive Tax Calculator State
  const [taxCalcCountry, setTaxCalcCountry] = useState<string>("AE");
  const [taxCalcAmount, setTaxCalcAmount] = useState<number>(500000);
  const [taxCalcIsCrossBorder, setTaxCalcIsCrossBorder] = useState<boolean>(true);

  // AI Strategic Advisor state
  const [aiQuestion, setAiQuestion] = useState<string>("");
  const [aiChatHistory, setAiChatHistory] = useState<
    Array<{ sender: "user" | "ai"; message: string; timestamp: string; sources?: string[] }>
  >([
    {
      sender: "ai",
      message:
        "Welcome to the **Unite Global Strategic Energy Command**. I am your cross-border renewable intelligence advisor. How can I assist with international PPA structuring, multi-country tax compliance, GCC regulatory corridors, or I-REC carbon attribute monetization today?",
      timestamp: "Just now",
      sources: ["BNEF 2026 World Energy Outlook", "Unite Regulatory Master", "CERC & EWEC Tariffs"]
    }
  ]);
  const [isAiThinking, setIsAiThinking] = useState<boolean>(false);

  // Helper: Currency Converter Function
  const fxRates = initialGlobalExchangeRates;
  const convertAmount = (amountUsd: number, targetCurr: string = selectedCurrency): { formatted: string; val: number } => {
    if (targetCurr === "USD") {
      return {
        formatted: `${amountUsd >= 1000000 ? (amountUsd / 1000000).toFixed(2) + "M" : amountUsd.toLocaleString()}`,
        val: amountUsd
      };
    }
    const rateItem = fxRates.find((r) => r.targetCurrency === targetCurr);
    const rate = rateItem ? rateItem.spotRate : 1.0;
    const converted = amountUsd * rate;
    const country = countryMasters.find((c) => c.currency === targetCurr);
    const sym = country ? country.currencySymbol : targetCurr;
    return {
      formatted: `${sym} ${converted >= 1000000 ? (converted / 1000000).toFixed(2) + "M" : Math.round(converted).toLocaleString()}`,
      val: converted
    };
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Filtered Projects
  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      if (countryFilter !== "ALL" && p.countryCode !== countryFilter) return false;
      if (projectCategoryFilter !== "ALL" && p.category !== projectCategoryFilter) return false;
      if (projectStatusFilter !== "ALL" && p.codStatus !== projectStatusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = p.title.toLowerCase().includes(q);
        const matchCountry = p.countryName.toLowerCase().includes(q);
        const matchDev = p.developerName.toLowerCase().includes(q);
        if (!matchTitle && !matchCountry && !matchDev) return false;
      }
      return true;
    });
  }, [projects, countryFilter, projectCategoryFilter, projectStatusFilter, searchQuery]);

  // Active Selected Country Master
  const activeCountryMaster = useMemo(() => {
    return countryMasters.find((c) => c.countryCode === selectedCountryCode) || countryMasters[0];
  }, [countryMasters, selectedCountryCode]);

  // Handle Project Creation
  const handleCreateProject = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    const cCode = formData.get("countryCode") as GlobalCountryCode;
    const master = countryMasters.find((c) => c.countryCode === cCode);

    const newProj: GlobalEnergyProjectListing = {
      id: `gp-user-${Date.now()}`,
      countryCode: cCode,
      countryName: master ? master.countryName : (cCode as string),
      regionOrState: (formData.get("region") as string) || "National Grid Zone",
      title: (formData.get("title") as string) || "Utility Scale Solar Farm",
      category: (formData.get("category") as any) || "SOLAR_UTILITY",
      capacityMw: Number(formData.get("capacityMw")) || 50,
      developerName: (formData.get("developerName") as string) || "Unite Clean Energy SPV",
      ownerEntity: (formData.get("developerName") as string) || "Unite Clean Energy SPV",
      locationName: (formData.get("locationName") as string) || "Renewable Energy Corridor",
      coordinates: { lat: 24.5, lng: 54.4 },
      commercialModel: (formData.get("commercialModel") as any) || "CORPORATE_VPPA",
      localCurrency: master ? master.currency : "USD",
      expectedTariffLocal: Number(formData.get("expectedTariffLocal")) || 0.13,
      equivalentTariffUsd: Number(formData.get("equivalentTariffUsd")) || 36.5,
      tariffUnit: master ? `${master.currency}/kWh` : "USD/MWh",
      codStatus: "DEVELOPMENT",
      targetCodDate: "2027-03-31",
      technical: {
        technologySpecs: "Tier-1 High-Efficiency Bifacial Mono PERC / TopCon",
        inverterOrTurbineSpecs: "Central 1500V Smart Solar Inverters",
        substationName: "Regional Pooling Transmission Substation",
        evacuationVoltageKv: 220,
        annualExpectedGenerationMWh: (Number(formData.get("capacityMw")) || 50) * 2100,
        landAcres: (Number(formData.get("capacityMw")) || 50) * 4.5,
        landTenureYears: 25
      },
      verification: {
        level: "UNVERIFIED",
        verifiedBy: "Initial Submission Pending Audit",
        verificationDate: new Date().toISOString().split("T")[0],
        corporateCheck: true,
        landTitleCheck: false,
        gridConnectionPermit: false,
        environmentalImpactCheck: false,
        technicalYieldAudit: false,
        commercialPpaBankability: false,
        notes: "Uploaded to Unite Global Registry. Phase 1 KYB verified."
      },
      riskScore: {
        overallRisk: "MEDIUM",
        score: 68,
        disclaimer: "Verification pending full data room audit."
      },
      isDemoData: false,
      availableCapacityMw: Number(formData.get("capacityMw")) || 50,
      eoiCount: 0,
      dealRoomId: `DR-GLB-${Date.now()}`
    };

    setProjects((prev) => [newProj, ...prev]);
    setShowAddProjectModal(false);
    showToast(`Project "${newProj.title}" listed on Global Renewable Exchange!`);
  };

  // Handle PPA Contract Drafting
  const handleDraftPpa = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    const projId = formData.get("projectId") as string;
    const proj = projects.find((p) => p.id === projId);

    const newCntr: InternationalPPAContract = {
      id: `cntr-${Date.now()}`,
      contractCode: `PPA-GLB-${proj?.countryCode || "INT"}-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
      countryCode: proj?.countryCode || "AE",
      jurisdiction: (formData.get("jurisdiction") as string) || "DIFC Courts / London Court of International Arbitration (LCIA)",
      governingLaw: "English Law / Local Grid Energy Regulations",
      buyerName: (formData.get("buyerName") as string) || "Global Tech Hyperscaler",
      sellerName: proj ? proj.ownerEntity : "Unite Solar Assets SPV",
      projectId: projId,
      projectTitle: proj ? proj.title : "Clean Energy Asset",
      capacityMw: Number(formData.get("capacityMw")) || 25,
      tariffRate: proj ? proj.expectedTariffLocal : 0.13,
      currency: proj ? proj.localCurrency : "USD",
      tenureYears: Number(formData.get("tenureYears")) || 15,
      startDate: "2026-10-01",
      endDate: "2041-09-30",
      settlementMechanism: (formData.get("settlementMechanism") as any) || "VIRTUAL_PPA_VPPA",
      eSignStatus: "DRAFT",
      eSignProviderRef: `ESIGN-GLB-${Date.now()}`,
      watermarkedDocUri: `https://storage.uniteenergy.global/contracts/PPA-${Date.now()}-WATERMARKED.pdf`,
      lastUpdated: new Date().toISOString()
    };

    setContracts((prev) => [newCntr, ...prev]);
    setShowDraftPpaModal(false);
    showToast(`Contract ${newCntr.contractCode} created and sent to Legal Deal Room!`);
  };

  // Handle PPA Contract Sign
  const handleSignContract = (id: string) => {
    setContracts((prev) =>
      prev.map((c) => (c.id === id ? { ...c, eSignStatus: "SIGNED", lastUpdated: new Date().toISOString() } : c))
    );
    showToast("PPA Contract legally executed with electronic biometric certificate!");
  };

  // Handle AI Question Submit
  const handleAskAi = async (customPrompt?: string) => {
    const q = customPrompt || aiQuestion;
    if (!q.trim()) return;

    setAiChatHistory((prev) => [
      ...prev,
      { sender: "user", message: q, timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) }
    ]);
    setAiQuestion("");
    setIsAiThinking(true);

    try {
      const response = await fetch("/api/global/ai/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q, userCountry: selectedCountryCode })
      });
      const data = await response.json();
      if (data.success) {
        setAiChatHistory((prev) => [
          ...prev,
          {
            sender: "ai",
            message: data.answer,
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            sources: data.sources
          }
        ]);
      } else {
        throw new Error(data.message || "Failed");
      }
    } catch {
      // Fallback local intelligent generator
      let answer = "";
      const qL = q.toLowerCase();
      if (qL.includes("saudi") || qL.includes("gcc") || qL.includes("uae") || qL.includes("middle east")) {
        answer =
          "**GCC Energy Corridor Analysis:** UAE (EWEC) and Saudi Arabia (WERA/SPPC) provide premier bankability scores (>92/100). Zero currency volatility against USD due to pegged exchange rates. 15-year Corporate VPPAs in Dubai & Abu Dhabi average **$34.50–$38.20/MWh**, delivering ~18% cost reductions against standard commercial utility tariffs.";
      } else if (qL.includes("india") || qL.includes("open access") || qL.includes("wheeling")) {
        answer =
          "**India Cross-State Open Access Framework:** Under Green Energy Open Access Rules 2022/2024, ISTS transmission charges are waived for approved renewable assets. State wheeling charges range from 4.8% to 6.2%. Corporate VPPAs under CERC guidelines offer ₹3.15–₹3.65/kWh ($38–$44/MWh) with 10-year lock-in.";
      } else if (qL.includes("hydrogen") || qL.includes("ammonia") || qL.includes("lcoh")) {
        answer =
          "**Green Hydrogen Levelized Cost (LCOH):** Middle East (Oman Duqm & Saudi NEOM) targets $2.10–$2.40/kg by 2028 utilizing 2,400+ equivalent peak sun hours and high wind load factors. India (Gujarat Kutch) targets $2.45/kg with PLI scheme incentives.";
      } else {
        answer =
          `Strategic assessment for **"${q}"**: Unite Global's verified infrastructure enforces dual-governance cross-border contracting, statutory multi-tax withholding models, and I-REC carbon retirement verification. All listed assets pass 6-stage technical and legal audits.`;
      }
      setAiChatHistory((prev) => [
        ...prev,
        {
          sender: "ai",
          message: answer,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          sources: ["Unite Strategic Energy Database", "IEA Clean Energy Report"]
        }
      ]);
    } finally {
      setIsAiThinking(false);
    }
  };

  // Tax calculation compute
  const taxResults = useMemo(() => {
    const c = countryMasters.find((item) => item.countryCode === taxCalcCountry) || countryMasters[0];
    const taxRate = c.taxConfig.standardRatePct;
    const whtRate = taxCalcIsCrossBorder ? c.taxConfig.whtRatePct : 0;
    const dutyRate = taxCalcIsCrossBorder ? c.taxConfig.customDutyBasePct : 0;

    const base = taxCalcAmount;
    const taxVal = (base * taxRate) / 100;
    const whtVal = (base * whtRate) / 100;
    const dutyVal = (base * dutyRate) / 100;
    const net = base + taxVal + dutyVal - whtVal;

    return {
      country: c,
      base,
      taxVal,
      whtVal,
      dutyVal,
      net
    };
  }, [countryMasters, taxCalcCountry, taxCalcAmount, taxCalcIsCrossBorder]);

  return (
    <div id="unite-global-network" className="min-h-screen bg-slate-950 text-slate-100 font-sans pb-24">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-600 text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 border border-emerald-400/40 animate-bounce">
          <CheckCircle2 className="w-5 h-5 text-emerald-100 shrink-0" />
          <span className="text-sm font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Top Multi-Currency & Global Metric Bar */}
      <div className="bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-4 py-2.5 sticky top-14 z-40">
        <div className="container mx-auto max-w-7xl flex flex-wrap items-center justify-between gap-3 text-xs">
          {/* Left: Global Indicator */}
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-extrabold px-3 py-1 rounded-full text-[11px] tracking-wide shadow-xs">
              <Globe className="w-3.5 h-3.5 animate-spin text-slate-950" style={{ animationDuration: "12s" }} />
              UNITE GLOBAL NETWORK
            </span>
            <span className="hidden sm:inline text-slate-400 font-medium">
              Cross-Border Clean Energy Marketplace & International PPA Desk
            </span>
          </div>

          {/* Center: Live FX Reference Stream */}
          <div className="hidden lg:flex items-center gap-4 text-[11px] text-slate-400 font-mono">
            <span className="text-slate-500 font-bold">LIVE FX (USD BASE):</span>
            <span>1 USD = ₹87.20 INR</span>
            <span className="text-slate-700">|</span>
            <span>3.6725 AED (PEG)</span>
            <span className="text-slate-700">|</span>
            <span>3.7500 SAR (PEG)</span>
            <span className="text-slate-700">|</span>
            <span>0.9250 EUR</span>
            <span className="text-slate-700">|</span>
            <span>0.7920 GBP</span>
          </div>

          {/* Right: Currency Selector */}
          <div className="flex items-center gap-2">
            <span className="text-slate-400 font-medium">Display Currency:</span>
            <div className="flex items-center bg-slate-950 border border-slate-800 rounded-lg p-0.5">
              {["USD", "INR", "AED", "SAR", "EUR", "GBP"].map((curr) => (
                <button
                  key={curr}
                  onClick={() => setSelectedCurrency(curr)}
                  className={`px-2.5 py-1 rounded text-xs font-bold transition-all ${
                    selectedCurrency === curr
                      ? "bg-emerald-500 text-slate-950 shadow-xs"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {curr}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Hero Banner with Geometric Accents */}
      <div className="relative bg-gradient-to-b from-slate-900 via-slate-950 to-slate-950 border-b border-slate-800 pt-10 pb-8 px-4 overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-10 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="container mx-auto max-w-7xl relative z-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-3xl">
              <div className="inline-flex items-center gap-2 bg-emerald-950/80 border border-emerald-500/30 text-emerald-400 text-xs font-semibold px-3 py-1 rounded-full">
                <Sparkles className="w-3.5 h-3.5" />
                Phase 7 Architecture • Global Clean Energy Grid & Cross-Border Ecosystem
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight">
                Global Renewable Network &{" "}
                <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
                  International Energy Exchange
                </span>
              </h1>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Connect utility-scale solar, wind, BESS, and Green Hydrogen developers across **9 key markets**
                (India, UAE, Saudi Arabia, Oman, USA, UK, Germany, Kenya, Australia) with international corporate
                buyers through verified bankable PPAs, automated FX settlement, and regulatory compliance.
              </p>
            </div>

            {/* Quick Action CTAs */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => setShowAddProjectModal(true)}
                className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold px-5 py-3 rounded-xl shadow-lg shadow-emerald-500/20 transition-all text-sm"
              >
                <PlusCircle className="w-4 h-4" />
                List Global Project
              </button>
              <button
                onClick={() => setShowDraftPpaModal(true)}
                className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white font-bold px-5 py-3 rounded-xl border border-slate-700 transition-all text-sm"
              >
                <FileText className="w-4 h-4 text-cyan-400" />
                Draft Cross-Border PPA
              </button>
            </div>
          </div>

          {/* 4 Key Pillar Stat Badges */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8">
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4">
              <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
                <span>Verified Pipeline</span>
                <Zap className="w-4 h-4 text-amber-400" />
              </div>
              <div className="text-2xl font-black text-white mt-1">3,795 MW</div>
              <div className="text-[11px] text-emerald-400 font-medium mt-0.5">Across 9 Sovereign Grids</div>
            </div>

            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4">
              <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
                <span>Total Asset Valuation</span>
                <DollarSign className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-2xl font-black text-white mt-1">
                {convertAmount(1420000000).formatted}
              </div>
              <div className="text-[11px] text-slate-400 font-medium mt-0.5">Base $1.42B Clean Power</div>
            </div>

            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4">
              <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
                <span>Carbon Credits / I-RECs</span>
                <Leaf className="w-4 h-4 text-teal-400" />
              </div>
              <div className="text-2xl font-black text-white mt-1">4.2M MWh</div>
              <div className="text-[11px] text-teal-400 font-medium mt-0.5">Active Registry Listings</div>
            </div>

            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4">
              <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
                <span>Green Hydrogen Deals</span>
                <Droplets className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="text-2xl font-black text-white mt-1">850 kt/yr</div>
              <div className="text-[11px] text-cyan-400 font-medium mt-0.5">NEOM • Duqm • Gujarat</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Navigation Sub-Bar */}
      <div className="bg-slate-900 border-b border-slate-800 sticky top-25 z-30 overflow-x-auto scrollbar-none">
        <div className="container mx-auto max-w-7xl px-4 flex items-center gap-1 py-1">
          {[
            { id: "overview", label: "Executive Overview", icon: BarChart3 },
            { id: "countries", label: "Country Master Hubs", icon: Globe, badge: "9 Countries" },
            { id: "projects", label: "Global Project Exchange", icon: Zap, badge: "3,795 MW" },
            { id: "buyers_matching", label: "Buyer Match Engine", icon: Users },
            { id: "contracts", label: "PPA Deal Room", icon: FileText },
            { id: "tax_engine", label: "Cross-Border Tax", icon: Scale },
            { id: "finance_bi", label: "Consolidated Financials", icon: TrendingUp },
            { id: "supply_chain", label: "Global Supply & EPC", icon: Truck },
            { id: "hydrogen_carbon", label: "Hydrogen & I-REC", icon: Leaf },
            { id: "expansion_playbook", label: "Expansion Playbook", icon: Compass },
            { id: "ai_advisor", label: "Global AI Advisor", icon: Sparkles, highlight: true }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-3.5 py-2.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
                  isActive
                    ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20"
                    : tab.highlight
                    ? "text-teal-400 hover:bg-slate-800"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? "text-slate-950" : ""}`} />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                      isActive ? "bg-slate-950/20 text-slate-950" : "bg-slate-800 text-slate-400"
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="container mx-auto max-w-7xl px-4 py-8">
        {/* ========================================================================= */}
        {/* TAB 1: EXECUTIVE OVERVIEW */}
        {/* ========================================================================= */}
        {activeTab === "overview" && (
          <div className="space-y-8">
            {/* Global Geographic Coverage Map Grid */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 relative overflow-hidden">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <Globe className="w-5 h-5 text-emerald-400" />
                    Sovereign Grid Expansion Corridors
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Direct interconnection, corporate wheeling, and statutory compliance status across global deployment clusters.
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab("countries")}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 hover:text-emerald-300"
                >
                  View All 9 Country Masters <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Country Badges Matrix */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {countryMasters.map((country) => (
                  <div
                    key={country.countryCode}
                    onClick={() => {
                      setSelectedCountryCode(country.countryCode);
                      setActiveTab("countries");
                    }}
                    className="bg-slate-950/70 border border-slate-800/80 hover:border-emerald-500/50 rounded-2xl p-4 transition-all hover:scale-[1.01] cursor-pointer group"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-3xl">{country.flagEmoji}</span>
                        <div>
                          <div className="font-bold text-white group-hover:text-emerald-400 transition-colors flex items-center gap-1.5">
                            {country.countryName}
                            <span className="text-[10px] font-mono text-slate-400">({country.countryCode})</span>
                          </div>
                          <div className="text-[11px] text-slate-400">{country.capital} • {country.timeZone.split(" ")[0]}</div>
                        </div>
                      </div>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          country.operationalStatus === "ACTIVE_PILOT"
                            ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                            : country.operationalStatus === "CONFIGURED_READY"
                            ? "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                            : "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                        }`}
                      >
                        {country.operationalStatus.replace("_", " ")}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-slate-800/60 text-center">
                      <div>
                        <div className="text-[10px] text-slate-400">Active Supply</div>
                        <div className="text-xs font-bold text-emerald-400 font-mono">{country.totalRenewableSupplyMw} MW</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-400">Tax Type</div>
                        <div className="text-xs font-bold text-white font-mono">{country.taxConfig.taxType} ({country.taxConfig.standardRatePct}%)</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-400">PPA Model</div>
                        <div className="text-xs font-bold text-cyan-400 font-mono">{country.regulatoryConfig.marketStructure.split("_")[0]}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Two Column Grid: Pipeline Flow + Cross-Border Deals */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Col 1 & 2: Top Active Cross-Border PPA Opportunities */}
              <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                      <Zap className="w-4 h-4 text-emerald-400" />
                      Featured Global Project Exchange Listings
                    </h3>
                    <p className="text-xs text-slate-400">Verified bankable generation assets seeking corporate offtake.</p>
                  </div>
                  <button
                    onClick={() => setActiveTab("projects")}
                    className="text-xs text-emerald-400 hover:text-emerald-300 font-bold flex items-center gap-1"
                  >
                    View All {projects.length} <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="space-y-3">
                  {projects.slice(0, 4).map((proj) => (
                    <div
                      key={proj.id}
                      className="bg-slate-950 border border-slate-800/80 hover:border-slate-700 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-white">{proj.title}</span>
                          <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded font-mono">
                            {proj.countryCode} • {proj.category.replace("_", " ")}
                          </span>
                          {proj.verification.level === "FULL_DUE_DILIGENCE" && (
                            <span className="text-[10px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-1.5 py-0.2 rounded font-bold flex items-center gap-1">
                              <ShieldCheck className="w-3 h-3" /> Diligence Passed
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-400 flex items-center gap-3">
                          <span>Developer: <strong className="text-slate-200">{proj.developerName}</strong></span>
                          <span>•</span>
                          <span>Target COD: <strong className="text-slate-200">{proj.targetCodDate}</strong></span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                        <div className="text-right">
                          <div className="text-sm font-black text-emerald-400 font-mono">{proj.capacityMw} MW</div>
                          <div className="text-[11px] text-slate-400 font-mono">
                            {proj.expectedTariffLocal} {proj.tariffUnit} (~${proj.equivalentTariffUsd}/MWh)
                          </div>
                        </div>

                        <button
                          onClick={() => {
                            setSelectedProject(proj);
                            setActiveTab("projects");
                          }}
                          className="bg-slate-800 hover:bg-emerald-500 hover:text-slate-950 text-white font-bold px-3 py-1.5 rounded-lg text-xs transition-all"
                        >
                          Details
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Col 3: Consolidated Financial Summary Card */}
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col justify-between space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-cyan-400" />
                    Global Consolidated P&L (USD)
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">Multi-currency accounting consolidation.</p>

                  <div className="mt-6 space-y-4">
                    <div className="bg-slate-950 rounded-2xl p-4 border border-slate-800">
                      <div className="text-xs text-slate-400">Total Group Revenue</div>
                      <div className="text-2xl font-black text-white font-mono mt-1">
                        {convertAmount(initialConsolidatedFinancials.totalGlobalRevenueUsd).formatted}
                      </div>
                      <div className="text-[11px] text-emerald-400 font-medium mt-1 flex items-center gap-1">
                        <TrendingUp className="w-3 h-3" /> +34.8% YoY Cross-Border Growth
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/60">
                        <div className="text-slate-400 text-[10px]">Net EBITDA</div>
                        <div className="text-sm font-bold text-emerald-400 font-mono mt-0.5">
                          {convertAmount(initialConsolidatedFinancials.totalGlobalEbitdaUsd).formatted}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          Margin: {((initialConsolidatedFinancials.totalGlobalEbitdaUsd / initialConsolidatedFinancials.totalGlobalRevenueUsd) * 100).toFixed(1)}%
                        </div>
                      </div>
                      <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/60">
                        <div className="text-slate-400 text-[10px]">FX Hedging Cover</div>
                        <div className="text-sm font-bold text-cyan-400 font-mono mt-0.5">
                          {initialConsolidatedFinancials.fxExposureAnalysis[0]?.hedgeRatioPct || 85}%
                        </div>
                        <div className="text-[10px] text-slate-500">Forward Contracts</div>
                      </div>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => setActiveTab("finance_bi")}
                  className="w-full bg-slate-800 hover:bg-slate-700 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 transition-all border border-slate-700"
                >
                  <BarChart3 className="w-3.5 h-3.5 text-emerald-400" />
                  Open Full Financial & BI Dashboard
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: COUNTRY MASTER HUBS (9 COUNTRIES) */}
        {/* ========================================================================= */}
        {activeTab === "countries" && (
          <div className="space-y-6">
            {/* Filter by Continent */}
            <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-4 rounded-2xl">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-bold text-white">Filter Continent:</span>
                {["ALL", "ASIA", "MIDDLE_EAST", "NORTH_AMERICA", "EUROPE", "AFRICA", "OCEANIA"].map((cont) => (
                  <button
                    key={cont}
                    onClick={() => setContinentFilter(cont)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                      continentFilter === cont
                        ? "bg-emerald-500 text-slate-950"
                        : "bg-slate-950 text-slate-400 hover:text-white"
                    }`}
                  >
                    {cont.replace("_", " ")}
                  </button>
                ))}
              </div>

              <div className="text-xs text-slate-400">
                Active Countries: <strong className="text-white">{countryMasters.length} Sovereign Hubs</strong>
              </div>
            </div>

            {/* Main Country 360 Detail View */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Column: Country Selector List */}
              <div className="space-y-3">
                {countryMasters
                  .filter((c) => continentFilter === "ALL" || c.continent === continentFilter)
                  .map((country) => {
                    const isSelected = country.countryCode === selectedCountryCode;
                    return (
                      <div
                        key={country.countryCode}
                        onClick={() => setSelectedCountryCode(country.countryCode)}
                        className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                          isSelected
                            ? "bg-slate-900 border-emerald-500 shadow-lg shadow-emerald-500/10"
                            : "bg-slate-950 border-slate-800 hover:border-slate-700"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <span className="text-2xl">{country.flagEmoji}</span>
                            <div>
                              <div className="font-bold text-sm text-white flex items-center gap-1.5">
                                {country.countryName}
                                <span className="text-[10px] text-slate-400 font-mono">({country.countryCode})</span>
                              </div>
                              <div className="text-[11px] text-slate-400">{country.regulatoryConfig.marketStructure.replace("_", " ")}</div>
                            </div>
                          </div>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              country.operationalStatus === "ACTIVE_PILOT"
                                ? "bg-emerald-500/20 text-emerald-400"
                                : "bg-blue-500/20 text-blue-400"
                            }`}
                          >
                            {country.operationalStatus.split("_")[0]}
                          </span>
                        </div>
                      </div>
                    );
                  })}
              </div>

              {/* Right Column (2 spans): Deep 360 Country Specifications */}
              <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
                  <div className="flex items-center gap-4">
                    <span className="text-4xl">{activeCountryMaster.flagEmoji}</span>
                    <div>
                      <h2 className="text-2xl font-black text-white flex items-center gap-2">
                        {activeCountryMaster.countryName}
                        <span className="text-xs bg-slate-800 text-slate-300 font-mono px-2 py-0.5 rounded">
                          {activeCountryMaster.currency} ({activeCountryMaster.currencySymbol})
                        </span>
                      </h2>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Capital: {activeCountryMaster.capital} • Timezone: {activeCountryMaster.timeZone}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setTaxCalcCountry(activeCountryMaster.countryCode);
                        setActiveTab("tax_engine");
                      }}
                      className="bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold px-3 py-2 rounded-xl border border-slate-700 flex items-center gap-1.5"
                    >
                      <Scale className="w-3.5 h-3.5 text-emerald-400" />
                      Tax Rules
                    </button>
                    <button
                      onClick={() => {
                        setCountryFilter(activeCountryMaster.countryCode);
                        setActiveTab("projects");
                      }}
                      className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold px-3.5 py-2 rounded-xl flex items-center gap-1.5"
                    >
                      <Zap className="w-3.5 h-3.5" />
                      View Projects ({activeCountryMaster.activeProjectsCount})
                    </button>
                  </div>
                </div>

                {/* 4 Deep Parameter Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Card 1: Regulatory Architecture */}
                  <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3">
                    <div className="text-xs font-bold text-emerald-400 flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4" />
                      Grid & Regulatory Framework
                    </div>
                    <div className="space-y-1.5 text-xs text-slate-300">
                      <div>
                        <span className="text-slate-500">Regulator:</span>{" "}
                        <strong className="text-white">{activeCountryMaster.regulatoryConfig.regulatorName}</strong>
                      </div>
                      <div>
                        <span className="text-slate-500">Market Structure:</span>{" "}
                        <span className="font-mono text-cyan-400">{activeCountryMaster.regulatoryConfig.marketStructure}</span>
                      </div>
                      <div>
                        <span className="text-slate-500">Grid Frequency / Voltage:</span>{" "}
                        <span>{activeCountryMaster.regulatoryConfig.gridFrequencyHz} Hz ({activeCountryMaster.regulatoryConfig.gridVoltageTransmissionKv.join(", ")} kV)</span>
                      </div>
                      <div>
                        <span className="text-slate-500">Corporate PPA Allowed:</span>{" "}
                        <span className="text-emerald-400 font-bold">{activeCountryMaster.regulatoryConfig.corporatePpaPermitted ? "Yes (Permitted)" : "Regulated Monopoly"}</span>
                      </div>
                    </div>
                  </div>

                  {/* Card 2: Tax & Customs Engine */}
                  <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3">
                    <div className="text-xs font-bold text-cyan-400 flex items-center gap-2">
                      <Scale className="w-4 h-4" />
                      Statutory Tax & Customs
                    </div>
                    <div className="space-y-1.5 text-xs text-slate-300">
                      <div>
                        <span className="text-slate-500">Tax Registration:</span>{" "}
                        <span className="font-mono text-white">{activeCountryMaster.taxConfig.taxRegistrationName}</span>
                      </div>
                      <div>
                        <span className="text-slate-500">Standard {activeCountryMaster.taxConfig.taxType} Rate:</span>{" "}
                        <strong className="text-emerald-400">{activeCountryMaster.taxConfig.standardRatePct}%</strong>
                      </div>
                      <div>
                        <span className="text-slate-500">Withholding Tax (WHT):</span>{" "}
                        <span>{activeCountryMaster.taxConfig.whtRatePct}% (Cross-border treaty)</span>
                      </div>
                      <div>
                        <span className="text-slate-500">Solar Module Import Duty:</span>{" "}
                        <span>{activeCountryMaster.taxConfig.customDutyBasePct}%</span>
                      </div>
                    </div>
                  </div>

                  {/* Card 3: KYB & Compliance Checklist */}
                  <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3">
                    <div className="text-xs font-bold text-amber-400 flex items-center gap-2">
                      <FileCheck className="w-4 h-4" />
                      KYB Verification Requirements
                    </div>
                    <ul className="space-y-1.5 text-xs text-slate-300">
                      {activeCountryMaster.kybRequirements.map((req, idx) => (
                        <li key={idx} className="flex items-center gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span>{req}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Card 4: Franchise & License Commercials */}
                  <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3">
                    <div className="text-xs font-bold text-purple-400 flex items-center gap-2">
                      <Briefcase className="w-4 h-4" />
                      International Franchise Model
                    </div>
                    <div className="space-y-1.5 text-xs text-slate-300">
                      <div>
                        <span className="text-slate-500">Master License Fee:</span>{" "}
                        <strong className="text-emerald-400 font-mono">
                          {convertAmount(activeCountryMaster.franchiseModel.initialFeeUsd).formatted}
                        </strong>
                      </div>
                      <div>
                        <span className="text-slate-500">Royalty Rate:</span>{" "}
                        <span>{activeCountryMaster.franchiseModel.royaltyPct}% on Gross Revenue</span>
                      </div>
                      <div>
                        <span className="text-slate-500">Originator Share:</span>{" "}
                        <span>{activeCountryMaster.franchiseModel.originatorCommissionPct}% on PPA volume</span>
                      </div>
                      <div>
                        <span className="text-slate-500">Payment Gateways:</span>{" "}
                        <span className="text-slate-400">{activeCountryMaster.paymentGateways.join(", ")}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 3: GLOBAL PROJECT EXCHANGE (3,795 MW) */}
        {/* ========================================================================= */}
        {activeTab === "projects" && (
          <div className="space-y-6">
            {/* Filter Bar */}
            <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                {/* Search */}
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="Search project, developer or location..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-hidden focus:border-emerald-500 w-64"
                  />
                </div>

                {/* Country Filter */}
                <select
                  value={countryFilter}
                  onChange={(e) => setCountryFilter(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-hidden focus:border-emerald-500"
                >
                  <option value="ALL">All Countries ({projects.length})</option>
                  {countryMasters.map((c) => (
                    <option key={c.countryCode} value={c.countryCode}>
                      {c.flagEmoji} {c.countryName}
                    </option>
                  ))}
                </select>

                {/* Category Filter */}
                <select
                  value={projectCategoryFilter}
                  onChange={(e) => setProjectCategoryFilter(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-hidden focus:border-emerald-500"
                >
                  <option value="ALL">All Technologies</option>
                  <option value="SOLAR_UTILITY">Utility Solar</option>
                  <option value="WIND_SOLAR_HYBRID">Wind-Solar Hybrid</option>
                  <option value="BESS_STANDALONE">BESS Storage</option>
                  <option value="FLOATING_SOLAR">Floating Solar</option>
                  <option value="AGRI_PV">Agri-PV</option>
                  <option value="GREEN_HYDROGEN_FARM">Green Hydrogen</option>
                </select>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-400">
                  Showing <strong className="text-white">{filteredProjects.length}</strong> listings
                </span>
                <button
                  onClick={() => setShowAddProjectModal(true)}
                  className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-3.5 py-1.5 rounded-xl text-xs flex items-center gap-1.5"
                >
                  <PlusCircle className="w-3.5 h-3.5" /> List Project
                </button>
              </div>
            </div>

            {/* Projects Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProjects.map((proj) => (
                <div
                  key={proj.id}
                  className="bg-slate-900 border border-slate-800 hover:border-emerald-500/50 rounded-3xl p-5 space-y-4 flex flex-col justify-between transition-all hover:scale-[1.01] group"
                >
                  <div className="space-y-3">
                    {/* Header */}
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-bold bg-slate-950 text-slate-300 px-2 py-0.5 rounded border border-slate-800">
                            {proj.countryCode}
                          </span>
                          <span className="text-[11px] text-slate-400 font-medium">{proj.regionOrState}</span>
                        </div>
                        <h3 className="font-bold text-base text-white group-hover:text-emerald-400 transition-colors mt-1.5">
                          {proj.title}
                        </h3>
                      </div>
                      <span className="text-sm font-black text-emerald-400 font-mono shrink-0">
                        {proj.capacityMw} MW
                      </span>
                    </div>

                    {/* Developer & Commercial Model */}
                    <div className="text-xs text-slate-400 space-y-1">
                      <div>Developer: <strong className="text-slate-200">{proj.developerName}</strong></div>
                      <div>Model: <span className="text-cyan-400 font-mono">{proj.commercialModel.replace("_", " ")}</span></div>
                    </div>

                    {/* Due Diligence Badges */}
                    <div className="pt-2 border-t border-slate-800/80">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-400">Due Diligence:</span>
                        <span
                          className={`font-bold flex items-center gap-1 ${
                            proj.verification.level === "FULL_DUE_DILIGENCE"
                              ? "text-emerald-400"
                              : proj.verification.level === "DOCUMENT_VERIFIED"
                              ? "text-blue-400"
                              : "text-amber-400"
                          }`}
                        >
                          <ShieldCheck className="w-3 h-3" />
                          {proj.verification.level.replace("_", " ")}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-500 mt-1 italic line-clamp-1">
                        {proj.verification.notes}
                      </div>
                    </div>
                  </div>

                  {/* Tariff & Action Footer */}
                  <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
                    <div>
                      <div className="text-[10px] text-slate-400">Indicative Tariff</div>
                      <div className="text-xs font-black text-white font-mono">
                        {proj.expectedTariffLocal} {proj.tariffUnit}
                      </div>
                      <div className="text-[10px] text-emerald-400 font-mono">
                        ~${proj.equivalentTariffUsd}/MWh
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setSelectedProject(proj);
                          setShowDraftPpaModal(true);
                        }}
                        className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-3 py-1.5 rounded-xl text-xs transition-all"
                      >
                        Draft PPA
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 4: BUYER MATCHING ENGINE */}
        {/* ========================================================================= */}
        {activeTab === "buyers_matching" && (
          <div className="space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <Users className="w-5 h-5 text-emerald-400" />
                    Global Energy Offtakers & Algorithmic Matching
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Match multinational RE100 corporate demand (Data Centers, Foundries, Telecom) with verified grid capacity.
                  </p>
                </div>
              </div>

              {/* Buyer Profiles */}
              <div className="space-y-4">
                {buyers.map((buyer) => (
                  <div
                    key={buyer.id}
                    className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-base text-white">{buyer.companyName}</h3>
                          <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded font-mono">
                            HQ: {buyer.headquartersCountry}
                          </span>
                          {buyer.globalRe100Member && (
                            <span className="text-[10px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded font-bold">
                              RE100 Signatory
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-400 mt-1">
                          Sector: <strong className="text-slate-200">{buyer.industrySector}</strong> • Annual Load: <strong className="text-white">{buyer.annualConsumptionTWh} TWh</strong> • Net Zero: <strong className="text-emerald-400">{buyer.targetNetZeroYear}</strong>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <div className="text-xs text-slate-400">Renewable Progress</div>
                          <div className="text-sm font-bold text-white font-mono">
                            {buyer.currentRePct}% → {buyer.targetRePct}%
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Multi-Country Requirements Matrix */}
                    <div className="space-y-2 pt-3 border-t border-slate-800/80">
                      <div className="text-xs font-bold text-slate-300">Active Procurement Demands:</div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {buyer.multiCountryRequirements.map((req) => (
                          <div
                            key={req.id}
                            className="bg-slate-900 border border-slate-800 p-3 rounded-xl flex items-center justify-between gap-3 text-xs"
                          >
                            <div>
                              <div className="font-bold text-white flex items-center gap-1.5">
                                <span>{req.countryCode} Grid Offtake</span>
                                <span className="text-[10px] text-emerald-400 font-mono">({req.requiredCapacityMw} MW)</span>
                              </div>
                              <div className="text-[11px] text-slate-400 mt-0.5">
                                Model: {req.preferredCommercialModel} • Cap Tariff: {req.maxTariffLocal} {req.currency}
                              </div>
                            </div>

                            <button
                              onClick={() => {
                                setCountryFilter(req.countryCode);
                                setActiveTab("projects");
                              }}
                              className="bg-emerald-500/20 hover:bg-emerald-500 text-emerald-400 hover:text-slate-950 font-bold px-2.5 py-1.5 rounded-lg text-[11px] transition-all shrink-0"
                            >
                              Find Match
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 5: CROSS-BORDER PPA DEAL ROOM & CONTRACTS */}
        {/* ========================================================================= */}
        {activeTab === "contracts" && (
          <div className="space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <FileText className="w-5 h-5 text-emerald-400" />
                    Cross-Border PPA Deal Room & Digital Execution Desk
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Standardized international PPAs (English Law / DIFC Courts / LCIA Arbitration) with automated settlement rules.
                  </p>
                </div>
                <button
                  onClick={() => setShowDraftPpaModal(true)}
                  className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5"
                >
                  <PlusCircle className="w-4 h-4" /> Draft New PPA
                </button>
              </div>

              {/* Contracts List */}
              <div className="space-y-4">
                {contracts.map((cntr) => (
                  <div
                    key={cntr.id}
                    className="bg-slate-950 border border-slate-800 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-500/30">
                          {cntr.contractCode}
                        </span>
                        <span className="text-xs text-slate-300 font-bold">{cntr.projectTitle}</span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            cntr.eSignStatus === "SIGNED"
                              ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                              : "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                          }`}
                        >
                          {cntr.eSignStatus}
                        </span>
                      </div>

                      <div className="text-xs text-slate-400 flex flex-wrap items-center gap-x-4 gap-y-1">
                        <span>Buyer: <strong className="text-white">{cntr.buyerName}</strong></span>
                        <span>•</span>
                        <span>Capacity: <strong className="text-white">{cntr.capacityMw} MW</strong></span>
                        <span>•</span>
                        <span>Tenure: <strong className="text-white">{cntr.tenureYears} Years</strong></span>
                        <span>•</span>
                        <span>Jurisdiction: <strong className="text-slate-300">{cntr.jurisdiction}</strong></span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right mr-2">
                        <div className="text-[10px] text-slate-400">Tariff Rate</div>
                        <div className="text-sm font-black text-white font-mono">
                          {cntr.tariffRate} {cntr.currency}/kWh
                        </div>
                      </div>

                      {cntr.eSignStatus === "DRAFT" ? (
                        <button
                          onClick={() => handleSignContract(cntr.id)}
                          className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 transition-all"
                        >
                          <FileCheck className="w-4 h-4" /> Sign Contract
                        </button>
                      ) : (
                        <button
                          onClick={() => showToast(`Downloaded executed copy: ${cntr.contractCode}.pdf`)}
                          className="bg-slate-800 hover:bg-slate-700 text-white font-bold px-3 py-2 rounded-xl text-xs flex items-center gap-1.5 border border-slate-700"
                        >
                          <Download className="w-3.5 h-3.5 text-emerald-400" /> Executed PDF
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 6: STATUTORY CROSS-BORDER TAX ENGINE */}
        {/* ========================================================================= */}
        {activeTab === "tax_engine" && (
          <div className="space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Scale className="w-5 h-5 text-cyan-400" />
                  Statutory Multi-Country Tax & Duty Calculator
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Compute VAT/GST, Withholding Tax (WHT) on cross-border royalties, and Import Customs Duty on solar modules/inverters.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Inputs */}
                <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-4">
                  <div className="text-xs font-bold text-white">Transaction Parameters</div>

                  <div>
                    <label className="text-xs text-slate-400">Target Sovereign Jurisdiction</label>
                    <select
                      value={taxCalcCountry}
                      onChange={(e) => setTaxCalcCountry(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-xs text-white mt-1 focus:outline-hidden focus:border-cyan-400"
                    >
                      {countryMasters.map((c) => (
                        <option key={c.countryCode} value={c.countryCode}>
                          {c.flagEmoji} {c.countryName} ({c.taxConfig.taxType} {c.taxConfig.standardRatePct}%)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs text-slate-400">Invoice / Contract Base Value (USD)</label>
                    <input
                      type="number"
                      value={taxCalcAmount}
                      onChange={(e) => setTaxCalcAmount(Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-xs text-white font-mono mt-1 focus:outline-hidden focus:border-cyan-400"
                    />
                  </div>

                  <div className="flex items-center gap-2 pt-2">
                    <input
                      type="checkbox"
                      id="crossBorderCb"
                      checked={taxCalcIsCrossBorder}
                      onChange={(e) => setTaxCalcIsCrossBorder(e.target.checked)}
                      className="rounded bg-slate-900 border-slate-800 text-emerald-500 focus:ring-0"
                    />
                    <label htmlFor="crossBorderCb" className="text-xs text-slate-300 cursor-pointer">
                      Cross-Border Transaction (Applies WHT & Customs)
                    </label>
                  </div>
                </div>

                {/* Calculation Breakdown Card */}
                <div className="lg:col-span-2 bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">Statutory Computation Result</span>
                    <span className="text-xs font-mono text-slate-400">
                      Standard: {taxResults.country.taxConfig.taxRegistrationName}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                    <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                      <div className="text-[10px] text-slate-400">Base Amount</div>
                      <div className="text-sm font-bold text-white font-mono mt-1">
                        {convertAmount(taxResults.base).formatted}
                      </div>
                    </div>

                    <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                      <div className="text-[10px] text-slate-400">
                        {taxResults.country.taxConfig.taxType} ({taxResults.country.taxConfig.standardRatePct}%)
                      </div>
                      <div className="text-sm font-bold text-cyan-400 font-mono mt-1">
                        +{convertAmount(taxResults.taxVal).formatted}
                      </div>
                    </div>

                    <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                      <div className="text-[10px] text-slate-400">
                        WHT ({taxCalcIsCrossBorder ? taxResults.country.taxConfig.whtRatePct : 0}%)
                      </div>
                      <div className="text-sm font-bold text-amber-400 font-mono mt-1">
                        -{convertAmount(taxResults.whtVal).formatted}
                      </div>
                    </div>

                    <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                      <div className="text-[10px] text-slate-400">
                        Customs ({taxCalcIsCrossBorder ? taxResults.country.taxConfig.customDutyBasePct : 0}%)
                      </div>
                      <div className="text-sm font-bold text-purple-400 font-mono mt-1">
                        +{convertAmount(taxResults.dutyVal).formatted}
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
                    <div>
                      <div className="text-xs text-slate-400">Net Payable Amount</div>
                      <div className="text-xs text-slate-500">Including statutory taxes and deductions</div>
                    </div>
                    <div className="text-2xl font-black text-emerald-400 font-mono">
                      {convertAmount(taxResults.net).formatted}
                    </div>
                  </div>

                  <div className="text-[11px] text-slate-500 italic">
                    Disclaimer: Calculations utilize verified sovereign tax master parameters. For official tax filings, review local double taxation avoidance agreements (DTAA).
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 7: CONSOLIDATED FINANCIALS & BI */}
        {/* ========================================================================= */}
        {activeTab === "finance_bi" && (
          <div className="space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-emerald-400" />
                  Consolidated Global Financial Ledger & Revenue Streams
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  USD base consolidated performance across India, UAE, Saudi Arabia, Oman, USA, UK, and European entities.
                </p>
              </div>

              {/* FX Exposure & Hedging */}
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5">
                <div className="text-xs font-bold text-white mb-4">Currency Exposure & Hedging Reserve (USD)</div>
                <div className="space-y-3">
                  {initialConsolidatedFinancials.fxExposureAnalysis.map((exp, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-3 bg-slate-900/60 rounded-xl border border-slate-800/60 text-xs"
                    >
                      <div>
                        <span className="font-bold text-white font-mono">{exp.currency} Currency Exposure</span>
                        <span className="text-emerald-400 font-mono text-[10px] ml-2">({exp.status.replace("_", " ")})</span>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-white font-mono">{convertAmount(exp.netExposureUsd).formatted}</span>
                        <span className="text-cyan-400 font-mono text-[10px] ml-2">Hedge Cover: {exp.hedgeRatioPct}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Country Contributions */}
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5">
                <div className="text-xs font-bold text-white mb-4">Sovereign Subsidiary Performance</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {initialConsolidatedFinancials.countryBreakdown.map((c) => (
                    <div key={c.countryCode} className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm text-white">{c.countryName}</span>
                        <span className="text-xs text-emerald-400 font-bold font-mono">{c.activeProjectsMw} MW</span>
                      </div>
                      <div className="text-base font-black text-white font-mono">
                        {convertAmount(c.revenueUsd).formatted}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        EBITDA: <strong className="text-cyan-400 font-mono">{convertAmount(c.ebitdaUsd).formatted}</strong>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 8: GLOBAL SUPPLY CHAIN & EPC */}
        {/* ========================================================================= */}
        {activeTab === "supply_chain" && (
          <div className="space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Truck className="w-5 h-5 text-amber-400" />
                  International Supply Chain & Tier-1 Equipment Catalog
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Global procurement of TopCon PV modules, Central inverters, and containerized BESS with international shipment tracking.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {initialGlobalProducts.map((item) => (
                  <div key={item.id} className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded font-mono">
                          {item.category}
                        </span>
                        <h4 className="font-bold text-sm text-white mt-1.5">{item.model}</h4>
                      </div>
                      <span className="text-xs font-black text-emerald-400 font-mono">
                        ${item.unitPriceUsd.toLocaleString()}
                      </span>
                    </div>

                    <div className="text-xs text-slate-400 space-y-1">
                      <div>Manufacturer: <strong className="text-slate-200">{item.manufacturer}</strong></div>
                      <div>Warranty: <strong className="text-slate-200">{item.warrantyYears} Years</strong></div>
                      <div>Approvals: <span className="text-cyan-400 font-mono">{item.countryApprovals.join(", ")}</span></div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Shipment Tracking Table */}
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5">
                <div className="text-xs font-bold text-white mb-4">Active Cross-Border Freight Shipments</div>
                <div className="space-y-3">
                  {initialInternationalShipments.map((ship) => (
                    <div
                      key={ship.id}
                      className="p-3 bg-slate-900/60 rounded-xl border border-slate-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-emerald-400 font-bold">{ship.shipmentNo}</span>
                          <span className="text-white font-medium">{ship.cargoDescription}</span>
                          <span className="text-[10px] bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded font-bold">
                            {ship.customsStatus}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400">
                          Route: {ship.originCountry} → {ship.destinationCountry} • Incoterm: {ship.incoterm}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs font-bold text-white font-mono">ETA: {ship.estimatedArrival}</div>
                        <div className="text-[10px] text-slate-500">Carrier: {ship.carrier}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 9: GREEN HYDROGEN & I-REC CARBON TRADING */}
        {/* ========================================================================= */}
        {activeTab === "hydrogen_carbon" && (
          <div className="space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Leaf className="w-5 h-5 text-teal-400" />
                  Green Hydrogen Hubs & I-REC Carbon Desk
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Monetize environmental attributes and source hydrogen/ammonia offtake across global maritime trade routes.
                </p>
              </div>

              {/* Hydrogen Projects */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {initialGreenHydrogenOpportunities.map((h2) => (
                  <div key={h2.id} className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-[10px] bg-teal-500/20 text-teal-400 px-2 py-0.5 rounded font-mono font-bold">
                          {h2.countryCode} • {h2.renewablePowerSource}
                        </span>
                        <h4 className="font-bold text-base text-white mt-1">{h2.title}</h4>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-black text-emerald-400 font-mono">${h2.levelizedCostPerKgUsd}/kg</div>
                        <div className="text-[10px] text-slate-400">Target LCOH</div>
                      </div>
                    </div>

                    <div className="text-xs text-slate-400 space-y-1">
                      <div>Electrolyzer: <strong className="text-slate-200">{h2.electrolyzerCapacityMw} MW</strong> ({h2.offtakeApplication})</div>
                      <div>Annual Output: <strong className="text-white">{h2.annualH2OutputTons.toLocaleString()} Tons/Yr</strong></div>
                      <div>Developer: <span className="text-cyan-400">{h2.developerName}</span></div>
                    </div>
                  </div>
                ))}
              </div>

              {/* I-REC Carbon Attributes Listing */}
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5">
                <div className="text-xs font-bold text-white mb-4">I-REC & VCS Carbon Registry Attributes</div>
                <div className="space-y-3">
                  {initialCarbonAttributes.map((attr) => (
                    <div
                      key={attr.id}
                      className="p-3 bg-slate-900/60 rounded-xl border border-slate-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <div className="font-bold text-white flex items-center gap-2">
                          <span>{attr.projectName}</span>
                          <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded font-mono">
                            {attr.certificateType} • Vintage {attr.vintageYear}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          Country: {attr.projectCountry} • Registry: {attr.registrySerialNumber}
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-sm font-bold text-emerald-400 font-mono">
                          {attr.volumeMWh.toLocaleString()} MWh @ ${attr.marketValueUsdPerMwh}/MWh
                        </div>
                        <div className="text-[10px] text-slate-500">Immediate Certificate Retirement</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 10: COUNTRY LAUNCH & EXPANSION PLAYBOOK */}
        {/* ========================================================================= */}
        {activeTab === "expansion_playbook" && (
          <div className="space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Compass className="w-5 h-5 text-emerald-400" />
                  Sovereign Market Launch Methodology & Governance Sign-Off
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  5-Stage standardized playbook for institutional expansion, SPV creation, and cross-border bankability audits.
                </p>
              </div>

              {/* Expansion Checklist for Active Country */}
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">
                    {activeCountryMaster.countryName} ({activeCountryMaster.countryCode}) Launch Readiness
                  </span>
                  <button
                    onClick={() => setShowSignOffModal(true)}
                    className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-3 py-1.5 rounded-xl text-xs flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Executive Sign-Off
                  </button>
                </div>

                <div className="space-y-3">
                  {(checklists[activeCountryMaster.countryCode]?.stages || []).map((st) => (
                    <div
                      key={st.stageId}
                      className="p-4 bg-slate-900 rounded-xl border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white">{st.stageName}</span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              st.status === "PASSED"
                                ? "bg-emerald-500/20 text-emerald-400"
                                : "bg-blue-500/20 text-blue-400"
                            }`}
                          >
                            {st.status}
                          </span>
                        </div>
                        <p className="text-slate-400 text-[11px]">{st.notes}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-[10px] text-slate-500">Completed: {st.completionDate || "Pending"}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 11: UNITE GLOBAL AI STRATEGIC COMMAND ADVISOR */}
        {/* ========================================================================= */}
        {activeTab === "ai_advisor" && (
          <div className="space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-teal-400" />
                    Unite Global AI Strategic Energy Command
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Real-time generative intelligence for international market entry, tariff arbitrage, FX risk, and legal structuring.
                  </p>
                </div>
              </div>

              {/* Pre-Built Strategic Prompts */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-slate-400">Quick Inquiries:</span>
                {[
                  "Where should Unite expand next in the GCC?",
                  "Analyze India-UAE bilateral energy wheeling",
                  "What is our multi-currency FX exposure?",
                  "Compare Green Hydrogen LCOH across Saudi vs India"
                ].map((prompt, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleAskAi(prompt)}
                    className="bg-slate-950 hover:bg-slate-800 text-slate-300 hover:text-white text-xs px-3 py-1.5 rounded-xl border border-slate-800 transition-all text-left"
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              {/* Chat Thread */}
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 min-h-[350px] max-h-[500px] overflow-y-auto space-y-4">
                {aiChatHistory.map((chat, idx) => (
                  <div
                    key={idx}
                    className={`flex flex-col ${chat.sender === "user" ? "items-end" : "items-start"}`}
                  >
                    <div
                      className={`max-w-2xl rounded-2xl p-4 text-xs sm:text-sm leading-relaxed ${
                        chat.sender === "user"
                          ? "bg-emerald-600 text-white rounded-br-none"
                          : "bg-slate-900 border border-slate-800 text-slate-200 rounded-bl-none"
                      }`}
                    >
                      <div className="font-semibold whitespace-pre-wrap">{chat.message}</div>
                      {chat.sources && (
                        <div className="mt-3 pt-2 border-t border-slate-800 text-[10px] text-slate-400 flex items-center gap-2">
                          <span className="font-bold text-slate-500">Verified Sources:</span>
                          <span>{chat.sources.join(" • ")}</span>
                        </div>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-500 mt-1 px-1">{chat.timestamp}</span>
                  </div>
                ))}

                {isAiThinking && (
                  <div className="flex items-center gap-2 text-xs text-slate-400 italic">
                    <Sparkles className="w-3.5 h-3.5 text-teal-400 animate-spin" />
                    AI Engine analyzing cross-border tariffs and grid models...
                  </div>
                )}
              </div>

              {/* Question Input Box */}
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Ask any cross-border energy, tariff, or regulatory question..."
                  value={aiQuestion}
                  onChange={(e) => setAiQuestion(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAskAi()}
                  className="flex-grow bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-hidden focus:border-teal-400"
                />
                <button
                  onClick={() => handleAskAi()}
                  disabled={isAiThinking || !aiQuestion.trim()}
                  className="bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-bold px-5 py-3 rounded-xl text-xs sm:text-sm flex items-center gap-1.5 transition-all shrink-0"
                >
                  <Send className="w-4 h-4" /> Send
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* MODAL 1: LIST GLOBAL PROJECT */}
      {/* ========================================================================= */}
      {showAddProjectModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-white">List Project on Global Renewable Exchange</h3>
              <button
                onClick={() => setShowAddProjectModal(false)}
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateProject} className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400">Project Title</label>
                <input
                  name="title"
                  required
                  placeholder="e.g. Al Dhafra Solar PV Phase 2"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white mt-1"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400">Country</label>
                  <select
                    name="countryCode"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white mt-1"
                  >
                    {countryMasters.map((c) => (
                      <option key={c.countryCode} value={c.countryCode}>
                        {c.flagEmoji} {c.countryName}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-slate-400">Capacity (MW)</label>
                  <input
                    name="capacityMw"
                    type="number"
                    required
                    defaultValue={100}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white font-mono mt-1"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400">Technology Category</label>
                  <select
                    name="category"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white mt-1"
                  >
                    <option value="SOLAR_UTILITY">Utility Solar</option>
                    <option value="WIND_SOLAR_HYBRID">Wind-Solar Hybrid</option>
                    <option value="BESS_STANDALONE">BESS Standalone</option>
                    <option value="FLOATING_SOLAR">Floating Solar</option>
                    <option value="AGRI_PV">Agri-PV</option>
                    <option value="GREEN_HYDROGEN_FARM">Green Hydrogen</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-400">Commercial Model</label>
                  <select
                    name="commercialModel"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white mt-1"
                  >
                    <option value="CORPORATE_VPPA">Corporate VPPA</option>
                    <option value="DIRECT_SLEEVED_OPEN_ACCESS">Direct Sleeved</option>
                    <option value="BILATERAL_CROSS_BORDER">Bilateral Cross-Border</option>
                    <option value="CAPTIVE_BOT">Captive / BOT</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-slate-400">Developer Entity Name</label>
                <input
                  name="developerName"
                  required
                  placeholder="e.g. Masdar / ACWA Power / Clean Energy SPV"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white mt-1"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400">Expected Local Tariff (per kWh)</label>
                  <input
                    name="expectedTariffLocal"
                    type="number"
                    step="0.01"
                    defaultValue={0.14}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white font-mono mt-1"
                  />
                </div>
                <div>
                  <label className="text-slate-400">Equivalent USD ($/MWh)</label>
                  <input
                    name="equivalentTariffUsd"
                    type="number"
                    step="0.1"
                    defaultValue={38.0}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white font-mono mt-1"
                  />
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddProjectModal(false)}
                  className="px-4 py-2 bg-slate-800 text-white rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl"
                >
                  Submit Listing
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: DRAFT CROSS-BORDER PPA */}
      {/* ========================================================================= */}
      {showDraftPpaModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-white">Draft International PPA Contract</h3>
              <button
                onClick={() => setShowDraftPpaModal(false)}
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleDraftPpa} className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400">Select Generation Asset</label>
                <select
                  name="projectId"
                  defaultValue={selectedProject ? selectedProject.id : projects[0]?.id}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white mt-1"
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      [{p.countryCode}] {p.title} ({p.capacityMw} MW)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-slate-400">Buyer Legal Entity Name</label>
                <input
                  name="buyerName"
                  required
                  placeholder="e.g. Microsoft MENA Energy Corp"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white mt-1"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400">Offtake Capacity (MW)</label>
                  <input
                    name="capacityMw"
                    type="number"
                    required
                    defaultValue={50}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white font-mono mt-1"
                  />
                </div>
                <div>
                  <label className="text-slate-400">Tenure (Years)</label>
                  <input
                    name="tenureYears"
                    type="number"
                    defaultValue={15}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white font-mono mt-1"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-400">Settlement Mechanism</label>
                <select
                  name="settlementMechanism"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white mt-1"
                >
                  <option value="VIRTUAL_PPA_VPPA">Virtual PPA (VPPA / Contract for Differences)</option>
                  <option value="PHYSICAL_SLEEVED">Physical Sleeved Open Access</option>
                  <option value="WHEELING_BANKING">Cross-Border Wheeling & Banking</option>
                </select>
              </div>

              <div>
                <label className="text-slate-400">Arbitration & Legal Jurisdiction</label>
                <input
                  name="jurisdiction"
                  defaultValue="DIFC Courts / London Court of International Arbitration (LCIA)"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white mt-1"
                />
              </div>

              <div className="pt-3 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowDraftPpaModal(false)}
                  className="px-4 py-2 bg-slate-800 text-white rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl"
                >
                  Draft Contract
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 3: EXECUTIVE LAUNCH SIGN-OFF */}
      {/* ========================================================================= */}
      {showSignOffModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-white">Executive Expansion Sign-Off</h3>
              <button
                onClick={() => setShowSignOffModal(false)}
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-300">
              Grant formal governance sign-off for **{activeCountryMaster.countryName} ({activeCountryMaster.countryCode})**. This certifies compliance with local CEIG grid rules, tax withholding setup, and legal entity incorporation.
            </p>

            <div className="space-y-2 text-xs">
              <label className="text-slate-400">Authorized Signatory Name & Title</label>
              <input
                id="signOffAuthName"
                placeholder="e.g. Chief Expansion Officer"
                defaultValue="Global Expansion Director"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
              />
            </div>

            <div className="pt-3 flex justify-end gap-3 text-xs">
              <button
                onClick={() => setShowSignOffModal(false)}
                className="px-4 py-2 bg-slate-800 text-white rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setShowSignOffModal(false);
                  showToast(`Executive sign-off recorded for ${activeCountryMaster.countryName}! Status: FULLY AUTHORIZED`);
                }}
                className="px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl"
              >
                Sign Off & Authorize
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UniteGlobalNetworkView;
