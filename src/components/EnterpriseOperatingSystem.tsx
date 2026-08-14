import React, { useState, useMemo } from "react";
import {
  Franchise360Profile,
  TerritoryHierarchyNode,
  OpportunityRecord,
  Customer360Profile,
  SolarProject12Stage,
  EnterpriseInventoryItem,
  SerialNumberRecord,
  Supplier360Profile,
  PurchaseOrderRecord,
  FranchiseProfitShareRecord,
  EnterpriseSupportTicket,
  AcademyTrainingModule,
  MarketingCollateralItem,
  EnterpriseMarketingCampaign,
  EnterpriseFeatureFlags,
  BillOfMaterialsItem,
  ViewMode
} from "../types";
import {
  defaultFeatureFlags,
  defaultFranchise360Profiles,
  defaultTerritoryHierarchy,
  defaultOpportunities,
  defaultCustomer360Profiles,
  defaultSolar12StageProjects,
  defaultBOMItemsFor3Kw,
  defaultEnterpriseInventory,
  defaultSerialNumbers,
  defaultSuppliers,
  defaultPurchaseOrders,
  defaultProfitShareRecords,
  defaultSupportTickets,
  defaultAcademyModules,
  defaultMarketingCollateral,
  defaultCampaigns
} from "../data/enterpriseData";
import {
  Building2,
  MapPin,
  TrendingUp,
  Users,
  Sun,
  Boxes,
  Truck,
  DollarSign,
  ShieldCheck,
  Headphones,
  GraduationCap,
  Sparkles,
  Search,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Download,
  Filter,
  Eye,
  Plus,
  RefreshCw,
  Clock,
  Send,
  Layers,
  BarChart3,
  Sliders,
  ChevronRight,
  Printer,
  FileSpreadsheet,
  Award,
  Zap,
  ArrowRight
} from "lucide-react";

interface EnterpriseOperatingSystemProps {
  onNavigateView?: (view: ViewMode) => void;
}

type EnterpriseTab =
  | "bi_tower"
  | "franchise_360"
  | "territories"
  | "sales_crm"
  | "customer_360"
  | "solar_projects"
  | "stock_inventory"
  | "procurement"
  | "finance_profit_share"
  | "support_sla"
  | "academy"
  | "marketing"
  | "feature_flags";

export const EnterpriseOperatingSystem: React.FC<EnterpriseOperatingSystemProps> = ({
  onNavigateView
}) => {
  const [activeTab, setActiveTab] = useState<EnterpriseTab>("bi_tower");
  const [featureFlags, setFeatureFlags] = useState<EnterpriseFeatureFlags>(defaultFeatureFlags);
  
  // Data State
  const [franchises, setFranchises] = useState<Franchise360Profile[]>(defaultFranchise360Profiles);
  const [territories, setTerritories] = useState<TerritoryHierarchyNode[]>(defaultTerritoryHierarchy);
  const [opportunities, setOpportunities] = useState<OpportunityRecord[]>(defaultOpportunities);
  const [customers, setCustomers] = useState<Customer360Profile[]>(defaultCustomer360Profiles);
  const [projects, setProjects] = useState<SolarProject12Stage[]>(defaultSolar12StageProjects);
  const [inventory, setInventory] = useState<EnterpriseInventoryItem[]>(defaultEnterpriseInventory);
  const [serialNumbers, setSerialNumbers] = useState<SerialNumberRecord[]>(defaultSerialNumbers);
  const [suppliers, setSuppliers] = useState<Supplier360Profile[]>(defaultSuppliers);
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrderRecord[]>(defaultPurchaseOrders);
  const [profitShares, setProfitShares] = useState<FranchiseProfitShareRecord[]>(defaultProfitShareRecords);
  const [supportTickets, setSupportTickets] = useState<EnterpriseSupportTicket[]>(defaultSupportTickets);
  const [bomItems, setBomItems] = useState<BillOfMaterialsItem[]>(defaultBOMItemsFor3Kw);

  // Global Search State
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFranchise, setSelectedFranchise] = useState<Franchise360Profile | null>(null);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer360Profile | null>(null);
  const [selectedProject, setSelectedProject] = useState<SolarProject12Stage | null>(null);
  const [actionSuccessMsg, setActionSuccessMsg] = useState<string | null>(null);

  // Filter State
  const [stateFilter, setStateFilter] = useState<string>("ALL");
  const [stageFilter, setStageFilter] = useState<string>("ALL");
  const [ticketPriorityFilter, setTicketPriorityFilter] = useState<string>("ALL");

  const showNotification = (msg: string) => {
    setActionSuccessMsg(msg);
    setTimeout(() => setActionSuccessMsg(null), 4000);
  };

  // High-level BI calculations
  const totalActiveFranchises = franchises.filter(f => f.status === "ACTIVE").length;
  const totalPipelineKw = opportunities.reduce((sum, opp) => sum + opp.capacityKw, 0);
  const totalCommissionedKw = projects
    .filter(p => p.currentStage === "10_COMMISSIONING" || p.currentStage === "11_HANDOVER" || p.currentStage === "12_AMC")
    .reduce((sum, p) => sum + p.systemCapacityKw, 0);
  const totalRevenueInr = franchises.reduce((sum, f) => sum + f.salesScorecard.totalRevenueInr, 0);
  const totalWeightedPipelineInr = opportunities.reduce((sum, o) => sum + o.weightedValueInr, 0);
  const totalProfitShareDisbursedInr = profitShares
    .filter(p => p.payoutStatus === "APPROVED" || p.payoutStatus === "DISBURSED")
    .reduce((sum, p) => sum + p.franchiseShareEarnedInr, 0);

  // Global search filtering
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return null;
    const q = searchQuery.toLowerCase();

    return {
      franchises: franchises.filter(f =>
        f.partnerName.toLowerCase().includes(q) ||
        f.businessName.toLowerCase().includes(q) ||
        f.id.toLowerCase().includes(q) ||
        f.district.toLowerCase().includes(q)
      ),
      customers: customers.filter(c =>
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q) ||
        c.consumerNumber.toLowerCase().includes(q)
      ),
      projects: projects.filter(p =>
        p.projectId.toLowerCase().includes(q) ||
        p.customerName.toLowerCase().includes(q) ||
        p.inverterSerialNo.toLowerCase().includes(q)
      ),
      serialNumbers: serialNumbers.filter(s =>
        s.serialNumber.toLowerCase().includes(q) ||
        s.productName.toLowerCase().includes(q) ||
        s.brand.toLowerCase().includes(q)
      ),
      tickets: supportTickets.filter(t =>
        t.ticketNumber.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q) ||
        t.customerOrPartnerName.toLowerCase().includes(q)
      )
    };
  }, [searchQuery, franchises, customers, projects, serialNumbers, supportTickets]);

  const handleToggleFeatureFlag = (key: keyof EnterpriseFeatureFlags) => {
    setFeatureFlags(prev => {
      const updated = { ...prev, [key]: !prev[key] };
      showNotification(`Feature Flag "${key}" updated to ${updated[key] ? "ENABLED" : "DISABLED"}`);
      return updated;
    });
  };

  const handleAdvanceOpportunity = (oppId: string) => {
    const stageSequence: OpportunityRecord["stage"][] = [
      "NEW_LEAD",
      "CONTACTED",
      "QUALIFIED",
      "SITE_VISIT",
      "OPPORTUNITY",
      "PROPOSAL",
      "NEGOTIATION",
      "WON"
    ];

    setOpportunities(prev =>
      prev.map(opp => {
        if (opp.id === oppId) {
          const currentIndex = stageSequence.indexOf(opp.stage);
          if (currentIndex < stageSequence.length - 1) {
            const nextStage = stageSequence[currentIndex + 1];
            const probMap: Record<OpportunityRecord["stage"], number> = {
              NEW_LEAD: 10,
              CONTACTED: 25,
              QUALIFIED: 40,
              SITE_VISIT: 55,
              OPPORTUNITY: 65,
              PROPOSAL: 75,
              NEGOTIATION: 85,
              WON: 100,
              LOST: 0
            };
            const newProb = probMap[nextStage];
            const newWeighted = Math.round((opp.expectedValueInr * newProb) / 100);
            showNotification(`Opportunity ${opp.opportunityName} advanced to "${nextStage}" (${newProb}% probability)`);
            return {
              ...opp,
              stage: nextStage,
              closeProbabilityPct: newProb,
              weightedValueInr: newWeighted
            };
          }
        }
        return opp;
      })
    );
  };

  const handleAdvanceProjectStage = (prjId: string) => {
    const stageList: SolarProject12Stage["currentStage"][] = [
      "1_LEAD",
      "2_SITE_SURVEY",
      "3_DESIGN",
      "4_PROPOSAL",
      "5_QUOTATION",
      "6_ORDER",
      "7_PROCUREMENT",
      "8_INSTALLATION",
      "9_TESTING",
      "10_COMMISSIONING",
      "11_HANDOVER",
      "12_AMC"
    ];

    setProjects(prev =>
      prev.map(prj => {
        if (prj.id === prjId) {
          const idx = stageList.indexOf(prj.currentStage);
          if (idx < stageList.length - 1) {
            const next = stageList[idx + 1];
            const nextProgress = Math.round(((idx + 2) / 12) * 100);
            showNotification(`Project ${prj.projectId} moved to Stage: ${next}`);
            return {
              ...prj,
              currentStage: next,
              stageProgressPct: nextProgress
            };
          }
        }
        return prj;
      })
    );
  };

  const handleApproveProfitShare = (id: string) => {
    setProfitShares(prev =>
      prev.map(ps => {
        if (ps.id === id) {
          showNotification(`Franchise Profit Share of ₹${ps.franchiseShareEarnedInr.toLocaleString("en-IN")} Approved & Disbursed.`);
          return {
            ...ps,
            payoutStatus: "APPROVED",
            disbursementRef: `DISB-NEFT-${Math.floor(100000 + Math.random() * 900000)}`
          };
        }
        return ps;
      })
    );
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 pb-24">
      {/* Enterprise Header Bar */}
      <div className="bg-slate-950 border-b border-slate-800 px-4 py-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-600/30">
              <Sun className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-white tracking-tight">
                  UNITE SOLAR BUSINESS OPERATING SYSTEM
                </h1>
                <span className="bg-emerald-500/20 text-emerald-400 text-xs px-2.5 py-0.5 rounded-full border border-emerald-500/30 font-semibold">
                  PHASE 3 ENTERPRISE
                </span>
              </div>
              <p className="text-xs text-slate-400">
                National Scale Platform • 1,000+ Franchise Readiness • Multi-State Operations • End-to-End Traceability
              </p>
            </div>
          </div>

          {/* Quick Actions & Global Search Input */}
          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Global Search (Invoice, Serial, Partner, Customer, Project)..."
                className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-lg pl-9 pr-4 py-2 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 placeholder-slate-500"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-white"
                >
                  ✕
                </button>
              )}
            </div>

            <button
              onClick={() => showNotification("National Data Refreshed from Firestore & Cloud Sync")}
              className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition border border-slate-700 flex items-center gap-1.5 text-xs"
              title="Refresh Enterprise Data"
            >
              <RefreshCw className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden sm:inline">Sync HQ</span>
            </button>
          </div>
        </div>

        {/* Global Search Results Overlay if typing */}
        {searchResults && (
          <div className="max-w-7xl mx-auto mt-4 bg-slate-900/95 border border-emerald-500/40 rounded-xl p-4 shadow-2xl backdrop-blur-md">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3">
              <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                <Search className="w-3.5 h-3.5" />
                Global Search Results for &quot;{searchQuery}&quot;
              </span>
              <span className="text-[11px] text-slate-400">
                {searchResults.franchises.length +
                  searchResults.customers.length +
                  searchResults.projects.length +
                  searchResults.serialNumbers.length +
                  searchResults.tickets.length}{" "}
                match(es) found across 5 registries
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-72 overflow-y-auto text-xs">
              {/* Franchise Matches */}
              {searchResults.franchises.map(f => (
                <div
                  key={f.id}
                  onClick={() => {
                    setSelectedFranchise(f);
                    setActiveTab("franchise_360");
                    setSearchQuery("");
                  }}
                  className="p-2.5 bg-slate-800 hover:bg-slate-750 border border-slate-700 rounded-lg cursor-pointer transition"
                >
                  <div className="flex items-center justify-between text-emerald-400 font-semibold">
                    <span>{f.partnerName}</span>
                    <span className="text-[10px] bg-slate-900 px-1.5 py-0.5 rounded text-slate-300">{f.id}</span>
                  </div>
                  <div className="text-slate-300 mt-1">{f.businessName}</div>
                  <div className="text-slate-500 text-[11px]">{f.district}, {f.state} • Revenue: ₹{(f.salesScorecard.totalRevenueInr / 100000).toFixed(1)}L</div>
                </div>
              ))}

              {/* Customer Matches */}
              {searchResults.customers.map(c => (
                <div
                  key={c.id}
                  onClick={() => {
                    setSelectedCustomer(c);
                    setActiveTab("customer_360");
                    setSearchQuery("");
                  }}
                  className="p-2.5 bg-slate-800 hover:bg-slate-750 border border-slate-700 rounded-lg cursor-pointer transition"
                >
                  <div className="flex items-center justify-between text-blue-400 font-semibold">
                    <span>{c.name}</span>
                    <span className="text-[10px] bg-slate-900 px-1.5 py-0.5 rounded text-slate-300">{c.customerType}</span>
                  </div>
                  <div className="text-slate-300 mt-1">{c.phone} • DISCOM: {c.consumerNumber}</div>
                  <div className="text-slate-500 text-[11px]">Installed: {c.totalInstalledKw} kW • {c.city}</div>
                </div>
              ))}

              {/* Serial Number Matches */}
              {searchResults.serialNumbers.map(s => (
                <div
                  key={s.serialNumber}
                  onClick={() => {
                    setActiveTab("stock_inventory");
                    setSearchQuery("");
                  }}
                  className="p-2.5 bg-slate-800 hover:bg-slate-750 border border-slate-700 rounded-lg cursor-pointer transition"
                >
                  <div className="flex items-center justify-between text-amber-400 font-mono font-semibold">
                    <span>{s.serialNumber}</span>
                    <span className="text-[10px] bg-emerald-950 text-emerald-400 px-1.5 py-0.5 rounded">{s.warrantyStatus}</span>
                  </div>
                  <div className="text-slate-300 mt-1">{s.productName}</div>
                  <div className="text-slate-500 text-[11px]">Loc: {s.warehouseLocation} • Customer: {s.customerName || "In Depot"}</div>
                </div>
              ))}

              {/* Project Matches */}
              {searchResults.projects.map(p => (
                <div
                  key={p.id}
                  onClick={() => {
                    setSelectedProject(p);
                    setActiveTab("solar_projects");
                    setSearchQuery("");
                  }}
                  className="p-2.5 bg-slate-800 hover:bg-slate-750 border border-slate-700 rounded-lg cursor-pointer transition"
                >
                  <div className="flex items-center justify-between text-purple-400 font-semibold">
                    <span>{p.projectId}</span>
                    <span className="text-[10px] bg-purple-950 text-purple-300 px-1.5 py-0.5 rounded">{p.systemCapacityKw} kW</span>
                  </div>
                  <div className="text-slate-300 mt-1">{p.customerName}</div>
                  <div className="text-slate-500 text-[11px]">Stage: {p.currentStage} • Inverter: {p.inverterSerialNo}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Success Notification Pill */}
      {actionSuccessMsg && (
        <div className="max-w-7xl mx-auto px-4 mt-3">
          <div className="bg-emerald-600/90 text-white text-xs font-semibold px-4 py-2.5 rounded-lg shadow-lg flex items-center justify-between border border-emerald-400/40">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-200" />
              {actionSuccessMsg}
            </span>
            <button onClick={() => setActionSuccessMsg(null)} className="text-emerald-200 hover:text-white">✕</button>
          </div>
        </div>
      )}

      {/* Navigation Sub-Tabs */}
      <div className="border-b border-slate-800 bg-slate-950/80 sticky top-0 z-40 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 overflow-x-auto scrollbar-none flex items-center gap-1 py-2">
          {[
            { id: "bi_tower", label: "Executive BI Control Tower", icon: BarChart3 },
            { id: "franchise_360", label: "Franchise 360 & Scorecards", icon: Building2 },
            { id: "territories", label: "Territory Hierarchy", icon: MapPin },
            { id: "sales_crm", label: "Advanced Sales CRM & Pipeline", icon: TrendingUp },
            { id: "customer_360", label: "Customer 360 Hub", icon: Users },
            { id: "solar_projects", label: "Solar 12-Stage & BOM Engine", icon: Sun },
            { id: "stock_inventory", label: "Enterprise Stock & Serial No", icon: Boxes },
            { id: "procurement", label: "Procurement & Supplier 360", icon: Truck },
            { id: "finance_profit_share", label: "Finance & 20% Profit Share", icon: DollarSign },
            { id: "support_sla", label: "Support & WhatsApp Hub", icon: Headphones },
            { id: "academy", label: "Unite Solar Academy", icon: GraduationCap },
            { id: "marketing", label: "Marketing & Campaigns", icon: Sparkles },
            { id: "feature_flags", label: "Feature Flags & Config", icon: Sliders }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as EnterpriseTab)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                  isActive
                    ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/20"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800"
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? "text-white" : "text-slate-400"}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* =========================================================================
            TAB 1: EXECUTIVE BI CONTROL TOWER
        ========================================================================= */}
        {activeTab === "bi_tower" && (
          <div className="space-y-6">
            {/* Top Metric Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-slate-800/80 border border-slate-700/80 p-4 rounded-xl shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400 uppercase font-bold tracking-wider">Active Franchises</span>
                  <Building2 className="w-5 h-5 text-emerald-400" />
                </div>
                <div className="text-2xl font-bold text-white mt-2">{totalActiveFranchises} Partners</div>
                <div className="text-[11px] text-emerald-400 mt-1 flex items-center gap-1 font-medium">
                  <CheckCircle2 className="w-3 h-3" />
                  Across 5 States (Rajasthan, MH, GJ, KA, MP)
                </div>
              </div>

              <div className="bg-slate-800/80 border border-slate-700/80 p-4 rounded-xl shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400 uppercase font-bold tracking-wider">Solar Pipeline</span>
                  <Sun className="w-5 h-5 text-amber-400" />
                </div>
                <div className="text-2xl font-bold text-white mt-2">{(totalPipelineKw / 1000).toFixed(2)} MW</div>
                <div className="text-[11px] text-slate-400 mt-1">
                  Commissioned: <span className="text-white font-semibold">{(totalCommissionedKw).toFixed(1)} kW</span>
                </div>
              </div>

              <div className="bg-slate-800/80 border border-slate-700/80 p-4 rounded-xl shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400 uppercase font-bold tracking-wider">Total Sales Volume</span>
                  <TrendingUp className="w-5 h-5 text-blue-400" />
                </div>
                <div className="text-2xl font-bold text-white mt-2">₹{(totalRevenueInr / 10000000).toFixed(2)} Cr</div>
                <div className="text-[11px] text-blue-400 mt-1 font-medium">
                  Weighted Pipeline: ₹{(totalWeightedPipelineInr / 100000).toFixed(1)}L
                </div>
              </div>

              <div className="bg-slate-800/80 border border-slate-700/80 p-4 rounded-xl shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400 uppercase font-bold tracking-wider">Partner Profit Share</span>
                  <DollarSign className="w-5 h-5 text-emerald-400" />
                </div>
                <div className="text-2xl font-bold text-emerald-400 mt-2">₹{(totalProfitShareDisbursedInr / 100000).toFixed(2)} Lakhs</div>
                <div className="text-[11px] text-slate-400 mt-1">
                  Transparent 20% Net Commercial Share
                </div>
              </div>
            </div>

            {/* Target vs. Forecast vs. Actual Comparison Grid */}
            <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-5 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-700 pb-3 mb-4">
                <div>
                  <h2 className="text-base font-bold text-white flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-emerald-400" />
                    National Operational Performance: Target vs Forecast vs Actual
                  </h2>
                  <p className="text-xs text-slate-400">
                    Real-time aggregated metrics across all active territories and franchise networks
                  </p>
                </div>
                <button
                  onClick={() => showNotification("Exported Executive BI Report to PDF/Excel format")}
                  className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition self-start sm:self-auto"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-400" />
                  Export BI Summary
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
                <div className="bg-slate-900/80 p-3.5 rounded-lg border border-slate-800">
                  <div className="text-slate-400 font-semibold mb-2">Franchise Network (Q3 2026)</div>
                  <div className="space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Target:</span>
                      <span className="text-slate-200 font-bold">10 Partners</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Forecast:</span>
                      <span className="text-blue-400 font-bold">8 Partners</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Actual Active:</span>
                      <span className="text-emerald-400 font-bold">{totalActiveFranchises} Partners (60%)</span>
                    </div>
                  </div>
                  <div className="w-full bg-slate-800 h-1.5 rounded-full mt-3 overflow-hidden">
                    <div className="bg-emerald-500 h-full rounded-full" style={{ width: "60%" }}></div>
                  </div>
                </div>

                <div className="bg-slate-900/80 p-3.5 rounded-lg border border-slate-800">
                  <div className="text-slate-400 font-semibold mb-2">Solar Capacity Installed</div>
                  <div className="space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Target:</span>
                      <span className="text-slate-200 font-bold">1,000 kW (1 MW)</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Pipeline:</span>
                      <span className="text-amber-400 font-bold">{totalPipelineKw} kW</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Installed:</span>
                      <span className="text-emerald-400 font-bold">{totalCommissionedKw} kW</span>
                    </div>
                  </div>
                  <div className="w-full bg-slate-800 h-1.5 rounded-full mt-3 overflow-hidden">
                    <div className="bg-amber-500 h-full rounded-full" style={{ width: "74%" }}></div>
                  </div>
                </div>

                <div className="bg-slate-900/80 p-3.5 rounded-lg border border-slate-800">
                  <div className="text-slate-400 font-semibold mb-2">Total System Revenue</div>
                  <div className="space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Target:</span>
                      <span className="text-slate-200 font-bold">₹7.50 Cr</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Forecast:</span>
                      <span className="text-blue-400 font-bold">₹6.20 Cr</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Actual Revenue:</span>
                      <span className="text-emerald-400 font-bold">₹{(totalRevenueInr / 10000000).toFixed(2)} Cr</span>
                    </div>
                  </div>
                  <div className="w-full bg-slate-800 h-1.5 rounded-full mt-3 overflow-hidden">
                    <div className="bg-emerald-500 h-full rounded-full" style={{ width: "78%" }}></div>
                  </div>
                </div>

                <div className="bg-slate-900/80 p-3.5 rounded-lg border border-slate-800">
                  <div className="text-slate-400 font-semibold mb-2">Support & SLA Compliance</div>
                  <div className="space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Tickets Resolved:</span>
                      <span className="text-slate-200 font-bold">96.4%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Avg Resolution:</span>
                      <span className="text-blue-400 font-bold">3.8 Hours</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Customer CSAT:</span>
                      <span className="text-emerald-400 font-bold">4.9 / 5.0 ★</span>
                    </div>
                  </div>
                  <div className="w-full bg-slate-800 h-1.5 rounded-full mt-3 overflow-hidden">
                    <div className="bg-emerald-500 h-full rounded-full" style={{ width: "96%" }}></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Territory Opportunity & High Potential Engine */}
            <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-5 shadow-xs">
              <div className="flex items-center justify-between border-b border-slate-700 pb-3 mb-4">
                <div>
                  <h2 className="text-base font-bold text-white flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-emerald-400" />
                    Territory Expansion Engine: Solar Potential & District Readiness
                  </h2>
                  <p className="text-xs text-slate-400">
                    Scientific expansion scoring based on solar irradiation (kWh/m²), DISCOM solar tariff policies, and commercial demand
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab("territories")}
                  className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1"
                >
                  Manage Territories <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {territories.slice(0, 6).map(t => (
                  <div key={t.id} className="bg-slate-900/80 p-3.5 rounded-lg border border-slate-800 text-xs">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-bold text-white text-sm">{t.district}, {t.state}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        t.status === "ALLOCATED"
                          ? "bg-emerald-950 text-emerald-400 border border-emerald-800"
                          : t.status === "RESERVED"
                          ? "bg-amber-950 text-amber-400 border border-amber-800"
                          : "bg-blue-950 text-blue-400 border border-blue-800"
                      }`}>
                        {t.status}
                      </span>
                    </div>
                    <div className="text-slate-400 space-y-1">
                      <div className="flex justify-between">
                        <span>Solar Irradiation:</span>
                        <span className="text-amber-400 font-semibold">{t.solarIrradiationKwhM2} kWh/m²/day</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Rooftop Potential:</span>
                        <span className="text-slate-200 font-semibold">{t.estimatedRooftopPotentialMw} MW</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Lead Density Score:</span>
                        <span className="text-blue-400 font-semibold">{t.leadDensity}/100</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Partner:</span>
                        <span className="text-slate-300 truncate max-w-[140px]">{t.assignedPartnerName || "Unassigned"}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            TAB 2: FRANCHISE 360 PROFILE & PERFORMANCE SCORECARDS
        ========================================================================= */}
        {activeTab === "franchise_360" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-800/60 p-4 rounded-xl border border-slate-700">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-emerald-400" />
                  Franchise 360 Master Profile & Performance Scorecards
                </h2>
                <p className="text-xs text-slate-400">
                  Comprehensive 4-pillar scorecard evaluation: Sales, Operations, Compliance, and Financial Health.
                </p>
              </div>

              {/* State Filter */}
              <div className="flex items-center gap-2">
                <Filter className="w-3.5 h-3.5 text-slate-400" />
                <select
                  value={stateFilter}
                  onChange={e => setStateFilter(e.target.value)}
                  className="bg-slate-900 border border-slate-700 text-xs text-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none"
                >
                  <option value="ALL">All States (National)</option>
                  <option value="Rajasthan">Rajasthan</option>
                  <option value="Maharashtra">Maharashtra</option>
                  <option value="Gujarat">Gujarat</option>
                  <option value="Karnataka">Karnataka</option>
                  <option value="Madhya Pradesh">Madhya Pradesh</option>
                </select>
              </div>
            </div>

            {/* Franchise Cards Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {franchises
                .filter(f => stateFilter === "ALL" || f.state === stateFilter)
                .map(f => (
                  <div
                    key={f.id}
                    className="bg-slate-800/80 border border-slate-700 hover:border-emerald-500/50 rounded-xl p-5 shadow-xs transition"
                  >
                    <div className="flex items-start justify-between border-b border-slate-700/80 pb-3 mb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-base font-bold text-white">{f.partnerName}</h3>
                          <span className="bg-emerald-500/20 text-emerald-400 text-[10px] font-bold px-2 py-0.5 rounded border border-emerald-500/30">
                            {f.franchiseType === "DISTRICT_10L" ? "DISTRICT MASTER (₹10L)" : "UNIT STORE (₹5L)"}
                          </span>
                        </div>
                        <p className="text-xs text-slate-300 font-medium">{f.businessName}</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {f.territory} • {f.state} (PIN: {f.pinCode})
                        </p>
                      </div>

                      <button
                        onClick={() => setSelectedFranchise(f)}
                        className="px-2.5 py-1 bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-semibold rounded-lg flex items-center gap-1 transition"
                      >
                        <Eye className="w-3.5 h-3.5 text-emerald-400" />
                        Franchise 360
                      </button>
                    </div>

                    {/* 4 Pillar Scorecards Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs mb-3">
                      <div className="bg-slate-900/90 p-2.5 rounded-lg border border-slate-800">
                        <div className="text-[10px] text-slate-400 uppercase font-semibold">Sales Revenue</div>
                        <div className="text-sm font-bold text-white mt-1">₹{(f.salesScorecard.totalRevenueInr / 100000).toFixed(1)}L</div>
                        <div className="text-[10px] text-emerald-400">{f.salesScorecard.ordersWon} Orders Won ({f.salesScorecard.conversionRatePct}%)</div>
                      </div>

                      <div className="bg-slate-900/90 p-2.5 rounded-lg border border-slate-800">
                        <div className="text-[10px] text-slate-400 uppercase font-semibold">Solar Installed</div>
                        <div className="text-sm font-bold text-amber-400 mt-1">{f.operationsScorecard.totalInstalledKw} kW</div>
                        <div className="text-[10px] text-slate-400">{f.operationsScorecard.commissionedProjects} Projects Live</div>
                      </div>

                      <div className="bg-slate-900/90 p-2.5 rounded-lg border border-slate-800">
                        <div className="text-[10px] text-slate-400 uppercase font-semibold">Compliance</div>
                        <div className="text-sm font-bold text-emerald-400 mt-1">{f.complianceScorecard.overallScorePct}%</div>
                        <div className="text-[10px] text-slate-400">KYC & Brand OK</div>
                      </div>

                      <div className="bg-slate-900/90 p-2.5 rounded-lg border border-slate-800">
                        <div className="text-[10px] text-slate-400 uppercase font-semibold">Profit Share</div>
                        <div className="text-sm font-bold text-blue-400 mt-1">₹{(f.netProfitShareEarnedInr / 1000).toFixed(0)}k</div>
                        <div className="text-[10px] text-slate-400">20% Net Payout</div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-750">
                      <span>Warehouse: <strong className="text-slate-300">{f.assignedWarehouse}</strong></span>
                      <span>Stock Value: <strong className="text-slate-300">₹{(f.currentStockValueInr / 100000).toFixed(2)}L</strong></span>
                      <span>Support Tickets: <strong className="text-slate-300">{f.openSupportTickets} Open</strong></span>
                    </div>
                  </div>
                ))}
            </div>

            {/* Franchise 360 Modal / Detailed Drawer */}
            {selectedFranchise && (
              <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 backdrop-blur-xs">
                <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 shadow-2xl">
                  <div className="flex items-start justify-between border-b border-slate-800 pb-4 mb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-xl font-bold text-white">{selectedFranchise.partnerName}</h3>
                        <span className="bg-emerald-500/20 text-emerald-400 text-xs px-2.5 py-0.5 rounded font-semibold">
                          {selectedFranchise.id}
                        </span>
                      </div>
                      <p className="text-sm text-slate-300 font-medium">{selectedFranchise.businessName}</p>
                      <p className="text-xs text-slate-400">{selectedFranchise.territory}, {selectedFranchise.state} • Mobile: {selectedFranchise.mobile}</p>
                    </div>
                    <button
                      onClick={() => setSelectedFranchise(null)}
                      className="text-slate-400 hover:text-white p-1"
                    >
                      ✕
                    </button>
                  </div>

                  <div className="space-y-4 text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="bg-slate-800 p-3 rounded-lg">
                        <span className="text-slate-400">Franchise Fee Paid:</span>
                        <div className="text-base font-bold text-emerald-400">₹{(selectedFranchise.franchiseFeePaid).toLocaleString("en-IN")}</div>
                        <span className="text-[10px] text-slate-500">Activated: {selectedFranchise.activationDate}</span>
                      </div>
                      <div className="bg-slate-800 p-3 rounded-lg">
                        <span className="text-slate-400">Store Area & Branding:</span>
                        <div className="text-base font-bold text-white">{selectedFranchise.storeAreaSqFt} Sq. Ft.</div>
                        <span className="text-[10px] text-emerald-400">Branding: {selectedFranchise.storeBrandingStatus}</span>
                      </div>
                      <div className="bg-slate-800 p-3 rounded-lg">
                        <span className="text-slate-400">Academy Training:</span>
                        <div className="text-base font-bold text-blue-400">{selectedFranchise.trainingProgressPct}% Completed</div>
                        <span className="text-[10px] text-slate-400">Certified Solar Partner</span>
                      </div>
                    </div>

                    <div className="bg-slate-850 p-4 rounded-xl border border-slate-800">
                      <h4 className="text-sm font-bold text-white mb-2">Detailed Operational Audit</h4>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-slate-300">
                        <div>
                          <span className="text-slate-500">Total Leads:</span>
                          <div className="font-bold text-slate-200">{selectedFranchise.salesScorecard.totalLeads}</div>
                        </div>
                        <div>
                          <span className="text-slate-500">Active Opps:</span>
                          <div className="font-bold text-amber-400">{selectedFranchise.salesScorecard.activeOpportunities}</div>
                        </div>
                        <div>
                          <span className="text-slate-500">Quotations:</span>
                          <div className="font-bold text-slate-200">{selectedFranchise.salesScorecard.quotationsGenerated}</div>
                        </div>
                        <div>
                          <span className="text-slate-500">Avg Install Days:</span>
                          <div className="font-bold text-emerald-400">{selectedFranchise.operationsScorecard.avgInstallDays} Days</div>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                      <button
                        onClick={() => {
                          showNotification(`Generated Partner Statement for ${selectedFranchise.partnerName}`);
                          setSelectedFranchise(null);
                        }}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg text-xs flex items-center gap-1.5"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        Download Partner 360 Statement
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* =========================================================================
            TAB 3: ADVANCED TERRITORY MANAGEMENT
        ========================================================================= */}
        {activeTab === "territories" && (
          <div className="space-y-6">
            <div className="bg-slate-800/60 p-4 rounded-xl border border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-emerald-400" />
                  National Territory Hierarchy & District Allocation
                </h2>
                <p className="text-xs text-slate-400">
                  Hierarchy: India ➔ State ➔ Region ➔ District ➔ City ➔ PIN Code ➔ Franchise Territory
                </p>
              </div>

              <button
                onClick={() => {
                  const newTerritory: TerritoryHierarchyNode = {
                    id: `TER-CUSTOM-${Date.now().toString().slice(-4)}`,
                    country: "India",
                    state: "Rajasthan",
                    region: "North Zone",
                    district: "Kota",
                    city: "Kota Industrial Zone",
                    pinCode: "324005",
                    status: "AVAILABLE",
                    solarIrradiationKwhM2: 5.7,
                    estimatedRooftopPotentialMw: 320,
                    leadDensity: 78,
                    activeSolarProjects: 0,
                    marketPotentialRank: "TIER_2_HIGH"
                  };
                  setTerritories(prev => [newTerritory, ...prev]);
                  showNotification("Added new territory: Kota Industrial Zone (Rajasthan)");
                }}
                className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 transition self-start sm:self-auto"
              >
                <Plus className="w-4 h-4" />
                Add New Territory
              </button>
            </div>

            <div className="bg-slate-800/80 border border-slate-700 rounded-xl overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left text-slate-300">
                  <thead className="bg-slate-900/90 text-slate-400 uppercase font-semibold border-b border-slate-700">
                    <tr>
                      <th className="px-4 py-3">Territory / PIN</th>
                      <th className="px-4 py-3">District & State</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Solar Irradiation</th>
                      <th className="px-4 py-3">MW Potential</th>
                      <th className="px-4 py-3">Assigned Partner</th>
                      <th className="px-4 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700/60">
                    {territories.map(t => (
                      <tr key={t.id} className="hover:bg-slate-750/50 transition">
                        <td className="px-4 py-3 font-semibold text-white">
                          <div>{t.city}</div>
                          <span className="text-[10px] text-slate-500 font-mono">PIN: {t.pinCode}</span>
                        </td>
                        <td className="px-4 py-3">
                          <div>{t.district}</div>
                          <span className="text-[11px] text-slate-400">{t.state} ({t.region})</span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            t.status === "ALLOCATED"
                              ? "bg-emerald-950 text-emerald-400 border border-emerald-800"
                              : t.status === "RESERVED"
                              ? "bg-amber-950 text-amber-400 border border-amber-800"
                              : "bg-blue-950 text-blue-400 border border-blue-800"
                          }`}>
                            {t.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-semibold text-amber-400">
                          {t.solarIrradiationKwhM2} kWh/m²
                        </td>
                        <td className="px-4 py-3 font-semibold text-slate-200">
                          {t.estimatedRooftopPotentialMw} MW
                        </td>
                        <td className="px-4 py-3 text-slate-300">
                          {t.assignedPartnerName || <span className="text-slate-500 italic">Available for allocation</span>}
                        </td>
                        <td className="px-4 py-3 text-right">
                          {t.status === "AVAILABLE" ? (
                            <button
                              onClick={() => {
                                setTerritories(prev =>
                                  prev.map(item =>
                                    item.id === t.id
                                      ? { ...item, status: "RESERVED" }
                                      : item
                                  )
                                );
                                showNotification(`Territory ${t.city} marked as RESERVED`);
                              }}
                              className="px-2.5 py-1 bg-amber-600/30 hover:bg-amber-600 text-amber-300 hover:text-white rounded font-semibold text-[11px] transition"
                            >
                              Reserve
                            </button>
                          ) : (
                            <span className="text-slate-500 text-[11px]">Protected</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            TAB 4: ADVANCED SALES CRM & PIPELINE
        ========================================================================= */}
        {activeTab === "sales_crm" && (
          <div className="space-y-6">
            <div className="bg-slate-800/60 p-4 rounded-xl border border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-emerald-400" />
                  Opportunity Pipeline: Lead ➔ Opportunity ➔ Won Project
                </h2>
                <p className="text-xs text-slate-400">
                  Weighted probability forecasting and next-action execution engine
                </p>
              </div>

              {/* Stage Filter */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400 font-medium">Stage:</span>
                <select
                  value={stageFilter}
                  onChange={e => setStageFilter(e.target.value)}
                  className="bg-slate-900 border border-slate-700 text-xs text-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none"
                >
                  <option value="ALL">All Stages</option>
                  <option value="SITE_VISIT">Site Visit</option>
                  <option value="OPPORTUNITY">Opportunity</option>
                  <option value="PROPOSAL">Proposal</option>
                  <option value="NEGOTIATION">Negotiation</option>
                  <option value="WON">Won (Order Placed)</option>
                </select>
              </div>
            </div>

            {/* Opportunities List */}
            <div className="space-y-3">
              {opportunities
                .filter(o => stageFilter === "ALL" || o.stage === stageFilter)
                .map(opp => (
                  <div
                    key={opp.id}
                    className="bg-slate-800/80 border border-slate-700 rounded-xl p-4 hover:border-slate-600 transition"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-bold text-white">{opp.opportunityName}</h3>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            opp.stage === "WON"
                              ? "bg-emerald-950 text-emerald-400 border border-emerald-800"
                              : "bg-blue-950 text-blue-300 border border-blue-800"
                          }`}>
                            Stage: {opp.stage}
                          </span>
                          <span className="bg-slate-700 text-slate-300 text-[10px] px-1.5 py-0.5 rounded">
                            {opp.capacityKw} kW
                          </span>
                        </div>
                        <div className="text-xs text-slate-300 mt-1">
                          Customer: <strong className="text-white">{opp.customerName}</strong> ({opp.customerPhone}) • Sales: {opp.salesExecutive} ({opp.territory})
                        </div>
                        <div className="text-xs text-amber-300 mt-1.5 flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-amber-400" />
                          Next Action: {opp.nextAction} (Due: {opp.nextActionDate})
                        </div>
                      </div>

                      <div className="flex items-center gap-4 text-xs">
                        <div className="text-right">
                          <div className="text-slate-400 text-[10px]">Expected Value</div>
                          <div className="font-bold text-white">₹{(opp.expectedValueInr).toLocaleString("en-IN")}</div>
                          <div className="text-[10px] text-emerald-400">
                            Weighted: ₹{(opp.weightedValueInr).toLocaleString("en-IN")} ({opp.closeProbabilityPct}%)
                          </div>
                        </div>

                        {opp.stage !== "WON" && (
                          <button
                            onClick={() => handleAdvanceOpportunity(opp.id)}
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg flex items-center gap-1 transition"
                          >
                            Advance Stage <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* =========================================================================
            TAB 5: CUSTOMER 360
        ========================================================================= */}
        {activeTab === "customer_360" && (
          <div className="space-y-6">
            <div className="bg-slate-800/60 p-4 rounded-xl border border-slate-700">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-emerald-400" />
                Customer 360 Master Record & Lifetime Warranty Vault
              </h2>
              <p className="text-xs text-slate-400">
                Unified repository for solar customer data, DISCOM bills, installed serial numbers, and AMC agreements
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {customers.map(c => (
                <div
                  key={c.id}
                  className="bg-slate-800/80 border border-slate-700 rounded-xl p-5 shadow-xs"
                >
                  <div className="flex items-start justify-between border-b border-slate-700/80 pb-3 mb-3">
                    <div>
                      <h3 className="text-base font-bold text-white">{c.name}</h3>
                      <span className="text-[10px] bg-blue-950 text-blue-300 px-2 py-0.5 rounded font-semibold">
                        {c.customerType}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded">
                      {c.totalInstalledKw} kW System
                    </span>
                  </div>

                  <div className="text-xs space-y-2 text-slate-300">
                    <div>
                      <span className="text-slate-500">Address:</span> {c.address}, {c.city}
                    </div>
                    <div>
                      <span className="text-slate-500">DISCOM:</span> {c.discomName} (K-No: <span className="text-white font-mono">{c.consumerNumber}</span>)
                    </div>
                    <div>
                      <span className="text-slate-500">Franchise:</span> {c.franchiseName}
                    </div>
                    <div>
                      <span className="text-slate-500">Inverter Serial:</span>{" "}
                      <span className="font-mono text-amber-300 font-semibold">{c.inverterSerialNumbers[0]}</span>
                    </div>
                    <div className="flex justify-between items-center pt-2 border-t border-slate-700/60 text-[11px]">
                      <span className="text-slate-400">AMC Status: <strong className="text-emerald-400">{c.amcActive ? "Active" : "None"}</strong></span>
                      <span className="text-slate-400">Warranty: <strong className="text-emerald-400">{c.warrantyStatus}</strong></span>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      showNotification(`Generated Customer Handover Certificate for ${c.name}`);
                    }}
                    className="w-full mt-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                  >
                    <FileText className="w-3.5 h-3.5 text-emerald-400" />
                    View Customer Dossier
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* =========================================================================
            TAB 6: SOLAR PROJECT 12-STAGE CRM & BOM ENGINE
        ========================================================================= */}
        {activeTab === "solar_projects" && (
          <div className="space-y-6">
            <div className="bg-slate-800/60 p-4 rounded-xl border border-slate-700">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Sun className="w-5 h-5 text-amber-400" />
                12-Stage Solar EPC Lifecycle & Bill of Materials (BOM) Auto-Engine
              </h2>
              <p className="text-xs text-slate-400">
                End-to-End engineering tracking: Lead ➔ Survey ➔ Design ➔ Quotation ➔ Procurement ➔ Installation ➔ DISCOM Net Meter ➔ Handover
              </p>
            </div>

            {/* Active Projects Tracker */}
            <div className="space-y-4">
              {projects.map(prj => (
                <div
                  key={prj.id}
                  className="bg-slate-800/80 border border-slate-700 rounded-xl p-5 shadow-xs"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-700/80 pb-3 mb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-bold text-white">{prj.customerName} ({prj.projectId})</h3>
                        <span className="bg-amber-500/20 text-amber-300 text-xs px-2 py-0.5 rounded font-semibold">
                          {prj.systemCapacityKw} kW Rooftop
                        </span>
                        <span className="text-xs text-slate-400">Stage: <strong className="text-emerald-400">{prj.currentStage}</strong></span>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Installer Team: {prj.installerTeam} • Inverter: {prj.inverterModel} (S/N: {prj.inverterSerialNo})
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right text-xs">
                        <div className="text-slate-400 text-[10px]">Net Payable</div>
                        <div className="font-bold text-white">₹{(prj.netPayableInr).toLocaleString("en-IN")}</div>
                        {prj.pmSuryaGharSubsidyInr > 0 && (
                          <div className="text-[10px] text-emerald-400">PM Surya Ghar Subsidy: ₹{prj.pmSuryaGharSubsidyInr}</div>
                        )}
                      </div>

                      {prj.currentStage !== "12_AMC" && (
                        <button
                          onClick={() => handleAdvanceProjectStage(prj.id)}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-lg flex items-center gap-1 transition"
                        >
                          Next Stage <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* 12 Stages Visual Bar */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[11px] text-slate-400 font-medium">
                      <span>Stage Progress: {prj.stageProgressPct}%</span>
                      <span>Target Commissioning: {prj.scheduledCommissionDate}</span>
                    </div>
                    <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                        style={{ width: `${prj.stageProgressPct}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Bill of Materials (BOM) Auto-Engine Table */}
            <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-5 shadow-xs">
              <div className="flex items-center justify-between border-b border-slate-700 pb-3 mb-3">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Layers className="w-4 h-4 text-emerald-400" />
                    Standard Bill of Materials (BOM) - 3.3kW Residential Solar Plant
                  </h3>
                  <p className="text-xs text-slate-400">Auto-configured engineering checklist with tax calculations</p>
                </div>

                <button
                  onClick={() => showNotification("Exported BOM specification to CSV format")}
                  className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-semibold rounded-lg flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-400" />
                  Export BOM Sheet
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left text-slate-300">
                  <thead className="bg-slate-900/90 text-slate-400 uppercase font-semibold border-b border-slate-700">
                    <tr>
                      <th className="px-3 py-2.5">Category</th>
                      <th className="px-3 py-2.5">Item Description & Make</th>
                      <th className="px-3 py-2.5">Qty / Unit</th>
                      <th className="px-3 py-2.5">Unit Rate</th>
                      <th className="px-3 py-2.5">GST %</th>
                      <th className="px-3 py-2.5">Total Cost</th>
                      <th className="px-3 py-2.5">Stock Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700/60">
                    {bomItems.map(item => (
                      <tr key={item.id} className="hover:bg-slate-750/50 transition">
                        <td className="px-3 py-2 font-semibold text-emerald-400">{item.category}</td>
                        <td className="px-3 py-2">
                          <div className="font-semibold text-white">{item.itemDescription}</div>
                          <div className="text-[10px] text-slate-400">{item.specifications}</div>
                        </td>
                        <td className="px-3 py-2">{item.quantity} {item.unit}</td>
                        <td className="px-3 py-2 font-mono">₹{item.unitRateInr.toLocaleString("en-IN")}</td>
                        <td className="px-3 py-2">{item.taxRatePct}%</td>
                        <td className="px-3 py-2 font-mono font-bold text-white">₹{item.totalCostInr.toLocaleString("en-IN")}</td>
                        <td className="px-3 py-2">
                          <span className="px-2 py-0.5 bg-emerald-950 text-emerald-400 rounded text-[10px] font-semibold">
                            {item.stockStatus}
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

        {/* =========================================================================
            TAB 7: ENTERPRISE STOCK, WAREHOUSES & SERIAL NUMBERS
        ========================================================================= */}
        {activeTab === "stock_inventory" && (
          <div className="space-y-6">
            <div className="bg-slate-800/60 p-4 rounded-xl border border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Boxes className="w-5 h-5 text-emerald-400" />
                  Enterprise Inventory & Multi-Warehouse Stock CRM
                </h2>
                <p className="text-xs text-slate-400">
                  Tracking Central Warehouse (Jaipur), Regional Depots (Pune, Indore), Franchise Stores, and In-Transit
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => showNotification("Initiated Inter-Warehouse Stock Transfer Requisition")}
                  className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-semibold rounded-lg flex items-center gap-1.5"
                >
                  <Truck className="w-3.5 h-3.5 text-emerald-400" />
                  Stock Transfer
                </button>
              </div>
            </div>

            {/* Inventory Table */}
            <div className="bg-slate-800/80 border border-slate-700 rounded-xl overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left text-slate-300">
                  <thead className="bg-slate-900/90 text-slate-400 uppercase font-semibold border-b border-slate-700">
                    <tr>
                      <th className="px-4 py-3">SKU & Product</th>
                      <th className="px-4 py-3">Category / Brand</th>
                      <th className="px-4 py-3">Warehouse Location</th>
                      <th className="px-4 py-3">Quantity</th>
                      <th className="px-4 py-3">Cost / Partner Price</th>
                      <th className="px-4 py-3">Stock State</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700/60">
                    {inventory.map(inv => (
                      <tr key={inv.id} className="hover:bg-slate-750/50 transition">
                        <td className="px-4 py-3">
                          <div className="font-bold text-white">{inv.productName}</div>
                          <span className="text-[10px] text-slate-400 font-mono">SKU: {inv.sku} • HSN: {inv.hsnCode}</span>
                        </td>
                        <td className="px-4 py-3">
                          <div>{inv.brand}</div>
                          <span className="text-[10px] text-slate-400">{inv.category}</span>
                        </td>
                        <td className="px-4 py-3 font-semibold text-slate-200">
                          {inv.warehouseLocation}
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-sm font-bold text-emerald-400">{inv.quantity} Units</span>
                          {inv.quantity <= inv.reorderLevel && (
                            <span className="ml-2 text-[10px] bg-red-950 text-red-400 px-1.5 py-0.5 rounded">Low Stock</span>
                          )}
                        </td>
                        <td className="px-4 py-3 font-mono">
                          <div>Cost: ₹{inv.unitCostInr.toLocaleString("en-IN")}</div>
                          <div className="text-[10px] text-emerald-400">Partner: ₹{inv.partnerPriceInr.toLocaleString("en-IN")}</div>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            inv.status === "AVAILABLE"
                              ? "bg-emerald-950 text-emerald-400"
                              : "bg-blue-950 text-blue-300"
                          }`}>
                            {inv.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Serial Number Provenance Tracker */}
            <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-5 shadow-xs">
              <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-3">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Tracked Serial Numbers & Warranty Registry
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {serialNumbers.map(s => (
                  <div key={s.serialNumber} className="bg-slate-900/80 p-3.5 rounded-lg border border-slate-800">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-amber-400">{s.serialNumber}</span>
                      <span className="bg-emerald-950 text-emerald-400 text-[10px] px-2 py-0.5 rounded font-semibold">
                        {s.warrantyStatus}
                      </span>
                    </div>
                    <div className="text-white font-medium mt-1">{s.productName} ({s.brand})</div>
                    <div className="text-slate-400 text-[11px] mt-1 space-y-0.5">
                      <div>Location: <strong className="text-slate-200">{s.warehouseLocation}</strong></div>
                      <div>Customer: <strong className="text-slate-200">{s.customerName || "In Central Storage"}</strong></div>
                      {s.warrantyEnd && <div>Warranty Valid Until: <strong className="text-emerald-400">{s.warrantyEnd}</strong></div>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            TAB 8: PROCUREMENT & SUPPLIER 360
        ========================================================================= */}
        {activeTab === "procurement" && (
          <div className="space-y-6">
            <div className="bg-slate-800/60 p-4 rounded-xl border border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Truck className="w-5 h-5 text-emerald-400" />
                  Procurement CRM & Tier-1 Supplier 360
                </h2>
                <p className="text-xs text-slate-400">
                  Requisitions ➔ Purchase Orders ➔ Supplier Dispatch ➔ Goods Receipt Note (GRN) ➔ Central Inventory
                </p>
              </div>

              <button
                onClick={() => showNotification("Generated new Purchase Order draft for Waaree Energies")}
                className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                Create Purchase Order
              </button>
            </div>

            {/* Supplier Profiles */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {suppliers.map(sup => (
                <div key={sup.id} className="bg-slate-800/80 border border-slate-700 rounded-xl p-4 shadow-xs text-xs">
                  <div className="flex items-start justify-between border-b border-slate-700/80 pb-2 mb-2">
                    <div>
                      <h3 className="font-bold text-white text-sm">{sup.supplierName}</h3>
                      <span className="text-[10px] text-slate-400">GSTIN: {sup.gstin}</span>
                    </div>
                    <span className="text-amber-400 font-bold">{sup.qualityRatingStars} ★</span>
                  </div>

                  <div className="space-y-1 text-slate-300">
                    <div>Contact: {sup.contactPerson} ({sup.phone})</div>
                    <div>Payment Terms: <strong className="text-white">{sup.paymentTermsDays} Days</strong></div>
                    <div>Lead Time: <strong className="text-white">{sup.leadTimeDays} Days</strong></div>
                    <div>Total Orders: <strong className="text-emerald-400">₹{(sup.totalOrdersValueInr / 10000000).toFixed(2)} Cr</strong></div>
                  </div>
                </div>
              ))}
            </div>

            {/* Purchase Orders Table */}
            <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-5 shadow-xs">
              <h3 className="text-sm font-bold text-white mb-3">Recent Purchase Orders</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left text-slate-300">
                  <thead className="bg-slate-900/90 text-slate-400 uppercase font-semibold border-b border-slate-700">
                    <tr>
                      <th className="px-3 py-2.5">PO Number</th>
                      <th className="px-3 py-2.5">Supplier</th>
                      <th className="px-3 py-2.5">Delivery Warehouse</th>
                      <th className="px-3 py-2.5">Items Qty</th>
                      <th className="px-3 py-2.5">Taxable + GST</th>
                      <th className="px-3 py-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700/60">
                    {purchaseOrders.map(po => (
                      <tr key={po.id} className="hover:bg-slate-750/50 transition">
                        <td className="px-3 py-2 font-mono font-bold text-emerald-400">{po.poNumber}</td>
                        <td className="px-3 py-2 font-semibold text-white">{po.supplierName}</td>
                        <td className="px-3 py-2">{po.deliveryWarehouse}</td>
                        <td className="px-3 py-2">{po.itemsCount} Units</td>
                        <td className="px-3 py-2 font-mono font-bold text-white">
                          ₹{po.totalAmountInr.toLocaleString("en-IN")}
                        </td>
                        <td className="px-3 py-2">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            po.status === "RECEIVED"
                              ? "bg-emerald-950 text-emerald-400"
                              : "bg-blue-950 text-blue-300"
                          }`}>
                            {po.status}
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

        {/* =========================================================================
            TAB 9: ADVANCED FINANCE & 20% NET PROFIT SHARE
        ========================================================================= */}
        {activeTab === "finance_profit_share" && (
          <div className="space-y-6">
            <div className="bg-slate-800/60 p-4 rounded-xl border border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-emerald-400" />
                  Enterprise Finance, Transparent 20% Net Profit Share & GST Hub
                </h2>
                <p className="text-xs text-slate-400">
                  Transparent formula: Revenue - Direct Costs = Net Profit × 20% = Franchise Share. Integrated with Tally Prime & Zoho Books.
                </p>
              </div>

              <button
                onClick={() => showNotification("Generated Tally Prime XML & Zoho Books Ledger Sync File")}
                className="px-3.5 py-2 bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-semibold rounded-lg flex items-center gap-1.5"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                Export ERP Sync
              </button>
            </div>

            {/* Profit Share Records Table */}
            <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-5 shadow-xs">
              <h3 className="text-sm font-bold text-white mb-3">Commercial & Utility Project Profit Share Ledger</h3>
              <div className="space-y-4">
                {profitShares.map(ps => (
                  <div key={ps.id} className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 text-xs">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-2.5 mb-2.5">
                      <div>
                        <h4 className="font-bold text-white text-sm">{ps.projectName}</h4>
                        <p className="text-slate-400">{ps.franchiseName} • Type: {ps.serviceType}</p>
                      </div>
                      <span className={`px-2.5 py-0.5 rounded text-xs font-bold self-start sm:self-auto ${
                        ps.payoutStatus === "APPROVED"
                          ? "bg-emerald-950 text-emerald-400 border border-emerald-800"
                          : "bg-amber-950 text-amber-400 border border-amber-800"
                      }`}>
                        {ps.payoutStatus}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-slate-300">
                      <div>
                        <span className="text-slate-500 text-[10px] uppercase">Gross Revenue:</span>
                        <div className="font-bold text-white font-mono">₹{ps.projectGrossRevenueInr.toLocaleString("en-IN")}</div>
                      </div>
                      <div>
                        <span className="text-slate-500 text-[10px] uppercase">Direct EPC Costs:</span>
                        <div className="font-bold text-red-400 font-mono">- ₹{ps.directCostsInr.toLocaleString("en-IN")}</div>
                      </div>
                      <div>
                        <span className="text-slate-500 text-[10px] uppercase">Eligible Net Profit:</span>
                        <div className="font-bold text-slate-200 font-mono">= ₹{ps.eligibleNetProfitInr.toLocaleString("en-IN")}</div>
                      </div>
                      <div>
                        <span className="text-slate-500 text-[10px] uppercase">Franchise Share (20%):</span>
                        <div className="font-bold text-emerald-400 font-mono text-sm">₹{ps.franchiseShareEarnedInr.toLocaleString("en-IN")}</div>
                      </div>
                      <div>
                        <span className="text-slate-500 text-[10px] uppercase">Unite Solar Share:</span>
                        <div className="font-bold text-blue-400 font-mono text-sm">₹{ps.uniteSolarShareInr.toLocaleString("en-IN")}</div>
                      </div>
                    </div>

                    {ps.payoutStatus === "CALCULATED" && (
                      <div className="mt-3 pt-2 border-t border-slate-800 flex justify-end">
                        <button
                          onClick={() => handleApproveProfitShare(ps.id)}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg flex items-center gap-1"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Approve & Disburse NEFT
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            TAB 10: CUSTOMER SUPPORT & SLA AUTOMATION
        ========================================================================= */}
        {activeTab === "support_sla" && (
          <div className="space-y-6">
            <div className="bg-slate-800/60 p-4 rounded-xl border border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Headphones className="w-5 h-5 text-emerald-400" />
                  Support Center & Automated SLA Escalation Hub
                </h2>
                <p className="text-xs text-slate-400">
                  Strict SLA Rules: Critical (2h), High (8h), Medium (24h), Low (72h) with WhatsApp / In-App Notifications
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">Priority:</span>
                <select
                  value={ticketPriorityFilter}
                  onChange={e => setTicketPriorityFilter(e.target.value)}
                  className="bg-slate-900 border border-slate-700 text-xs text-slate-200 rounded-lg px-2 py-1.5 focus:outline-none"
                >
                  <option value="ALL">All Priorities</option>
                  <option value="CRITICAL">Critical (2 Hours)</option>
                  <option value="HIGH">High (8 Hours)</option>
                  <option value="MEDIUM">Medium (24 Hours)</option>
                  <option value="LOW">Low (72 Hours)</option>
                </select>
              </div>
            </div>

            {/* Support Tickets */}
            <div className="space-y-3">
              {supportTickets
                .filter(t => ticketPriorityFilter === "ALL" || t.priority === ticketPriorityFilter)
                .map(ticket => (
                  <div key={ticket.id} className="bg-slate-800/80 border border-slate-700 rounded-xl p-4 text-xs">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-700/80 pb-2 mb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-emerald-400">{ticket.ticketNumber}</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          ticket.priority === "CRITICAL"
                            ? "bg-red-950 text-red-400 border border-red-800"
                            : ticket.priority === "HIGH"
                            ? "bg-amber-950 text-amber-400 border border-amber-800"
                            : "bg-blue-950 text-blue-300"
                        }`}>
                          {ticket.priority} SLA: {ticket.slaTargetHours}h
                        </span>
                        <span className="text-slate-400">Category: <strong className="text-white">{ticket.category}</strong></span>
                      </div>

                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        ticket.status === "RESOLVED"
                          ? "bg-emerald-950 text-emerald-400"
                          : "bg-amber-950 text-amber-300"
                      }`}>
                        {ticket.status}
                      </span>
                    </div>

                    <div className="font-bold text-white text-sm">{ticket.subject}</div>
                    <div className="text-slate-300 mt-1">{ticket.description}</div>
                    <div className="flex items-center justify-between text-slate-400 text-[11px] mt-2 pt-2 border-t border-slate-750">
                      <span>Requester: <strong className="text-slate-200">{ticket.customerOrPartnerName}</strong> ({ticket.phone})</span>
                      <span>Assigned: <strong className="text-slate-200">{ticket.assignedTeam}</strong></span>
                      <span>Created: {ticket.createdAt}</span>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* =========================================================================
            TAB 11: UNITE SOLAR ACADEMY
        ========================================================================= */}
        {activeTab === "academy" && (
          <div className="space-y-6">
            <div className="bg-slate-800/60 p-4 rounded-xl border border-slate-700">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-emerald-400" />
                Unite Solar Academy - 11 Certified Partner Masterclasses
              </h2>
              <p className="text-xs text-slate-400">
                Rigorous training curriculum covering orientation, rooftop engineering, PM Surya Ghar subsidy, sales mastery, and technical installation
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {defaultAcademyModules.map(m => (
                <div key={m.id} className="bg-slate-800/80 border border-slate-700 rounded-xl p-4 text-xs shadow-xs">
                  <div className="flex items-start justify-between border-b border-slate-700/80 pb-2 mb-2">
                    <span className="font-mono text-emerald-400 font-bold">{m.moduleCode}</span>
                    <span className="text-[10px] bg-slate-700 text-slate-300 px-2 py-0.5 rounded font-semibold">
                      {m.durationMinutes} Mins
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-white">{m.title}</h3>
                  <div className="text-slate-400 mt-2 space-y-1">
                    <div>Lessons: {m.lessonCount} Modules • Pass Score: {m.assessmentPassScorePct}%</div>
                    <div>Active Franchise Enrollees: <strong className="text-white">{m.activeEnrolledCount}</strong></div>
                    <div>Completion Rate: <strong className="text-emerald-400">{m.completionRatePct}%</strong></div>
                  </div>
                  <button
                    onClick={() => showNotification(`Launched masterclass curriculum: ${m.title}`)}
                    className="w-full mt-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded font-semibold text-xs flex items-center justify-center gap-1"
                  >
                    <Award className="w-3.5 h-3.5 text-amber-400" />
                    Access Masterclass
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* =========================================================================
            TAB 12: MARKETING & CAMPAIGNS
        ========================================================================= */}
        {activeTab === "marketing" && (
          <div className="space-y-6">
            <div className="bg-slate-800/60 p-4 rounded-xl border border-slate-700">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-emerald-400" />
                Franchise Marketing Collateral & Campaign ROI Center
              </h2>
              <p className="text-xs text-slate-400">
                Authorized downloadable branding assets, brochures, 20x4ft glow sign vectors, and regional advertising campaigns
              </p>
            </div>

            {/* Collateral Downloads */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {defaultMarketingCollateral.map(mkt => (
                <div key={mkt.id} className="bg-slate-800/80 border border-slate-700 rounded-xl p-4 text-xs shadow-xs">
                  <div className="flex items-start justify-between border-b border-slate-700/80 pb-2 mb-2">
                    <span className="font-semibold text-emerald-400">{mkt.category}</span>
                    <span className="text-[10px] bg-slate-900 text-slate-300 px-2 py-0.5 rounded font-mono">
                      {mkt.fileFormat} • {mkt.fileSizeBytes}
                    </span>
                  </div>
                  <h3 className="font-bold text-white text-sm">{mkt.title}</h3>
                  <div className="text-slate-400 mt-2">
                    Language: {mkt.language} • Downloads: <strong className="text-white">{mkt.downloadCount}</strong>
                  </div>
                  <button
                    onClick={() => showNotification(`Downloaded Official Collateral: ${mkt.title}`)}
                    className="w-full mt-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded font-semibold text-xs flex items-center justify-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download High-Res Vector
                  </button>
                </div>
              ))}
            </div>

            {/* Campaign ROI Tracking */}
            <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-5 shadow-xs">
              <h3 className="text-sm font-bold text-white mb-3">Regional Marketing Campaigns & ROI Multipliers</h3>
              <div className="space-y-3">
                {defaultCampaigns.map(cmp => (
                  <div key={cmp.id} className="bg-slate-900/90 p-4 rounded-xl border border-slate-800 text-xs">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-bold text-white text-sm">{cmp.campaignName}</h4>
                      <span className="bg-emerald-950 text-emerald-400 px-2 py-0.5 rounded font-semibold text-[10px]">
                        {cmp.status}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-slate-300">
                      <div>Budget: ₹{cmp.budgetInr.toLocaleString("en-IN")}</div>
                      <div>Leads Generated: <strong className="text-white">{cmp.leadsGenerated}</strong></div>
                      <div>Franchise Closures: <strong className="text-emerald-400">{cmp.franchiseApplicationsClosed}</strong></div>
                      <div>ROI Multiplier: <strong className="text-amber-400 text-sm">{cmp.roiMultiplier}x ROI</strong></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            TAB 13: FEATURE FLAGS & ENTERPRISE CONFIG
        ========================================================================= */}
        {activeTab === "feature_flags" && (
          <div className="space-y-6">
            <div className="bg-slate-800/60 p-4 rounded-xl border border-slate-700">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Sliders className="w-5 h-5 text-emerald-400" />
                Enterprise Feature Flags & Controlled Rollout Engine
              </h2>
              <p className="text-xs text-slate-400">
                Safely enable or disable Phase 3 modules without application downtime or schema breaks
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(Object.keys(featureFlags) as Array<keyof EnterpriseFeatureFlags>).map(flagKey => {
                const isEnabled = featureFlags[flagKey];
                return (
                  <div
                    key={flagKey}
                    className="bg-slate-800/80 border border-slate-700 rounded-xl p-4 flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-mono font-bold text-white text-sm">{flagKey}</div>
                      <div className="text-slate-400 text-[11px]">
                        Status: <strong className={isEnabled ? "text-emerald-400" : "text-slate-500"}>
                          {isEnabled ? "ENABLED & ACTIVE" : "DISABLED"}
                        </strong>
                      </div>
                    </div>

                    <button
                      onClick={() => handleToggleFeatureFlag(flagKey)}
                      className={`px-3 py-1.5 rounded-lg font-semibold text-xs transition ${
                        isEnabled
                          ? "bg-emerald-600 text-white hover:bg-emerald-500"
                          : "bg-slate-700 text-slate-300 hover:bg-slate-600"
                      }`}
                    >
                      {isEnabled ? "Disable Module" : "Enable Module"}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
