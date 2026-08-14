import React, { useState } from "react";
import {
  Globe,
  Building2,
  MapPin,
  ShieldCheck,
  TrendingUp,
  Boxes,
  Zap,
  Users,
  Award,
  Layers,
  Search,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ChevronRight,
  ArrowUpRight,
  FileText,
  DollarSign,
  Truck,
  Cpu,
  BarChart3,
  Compass,
  Briefcase,
  Calendar,
  Sparkles,
  Lock,
  RefreshCw,
  Send,
  Eye,
  Plus,
  BadgeAlert,
  Sliders,
  Filter,
} from "lucide-react";
import {
  NationalHierarchyLevel,
  NationalRole,
  HierarchicalScope,
  NationalOrgNode,
  StateOperationsNode,
  RegionalOfficeNode,
  Territory20Record,
  FranchiseExpansionCampaign,
  FranchiseQualityScorecard,
  FieldSalesExecutive,
  MultiTierWarehouse,
  NationalLogisticsShipment,
  NationalSupplierScorecard,
  TechnicianJobAssignment,
  RenewableProjectDatabaseRecord,
  RevenueTraceabilityRecord,
  UniteSOPDocument,
} from "../types";
import {
  sampleNationalOrgNodes,
  sampleNationalHQMetrics,
  sampleStateOperations,
  sampleRegionalOffices,
  sampleTerritories20,
  sampleExpansionCampaigns,
  sampleQualityScorecards,
  sampleFieldSalesExecutives,
  sampleMultiTierWarehouses,
  sampleNationalShipments,
  sampleSupplierScorecards,
  sampleTechnicianJobs,
  sampleSolarCapacityMetrics,
  sampleRenewableProjects,
  sampleRevenueReconciliation,
  samplePlatformEconomics,
  sampleUniteSOPs,
  sampleNationalAIQueries,
} from "../data/phase5Data";

interface NationalFranchiseNetworkViewProps {
  onNavigateView?: (view: any) => void;
}

type ActiveTab =
  | "COMMAND_CENTER"
  | "ORG_HIERARCHY"
  | "STATE_OPERATIONS"
  | "TERRITORY_ENGINE"
  | "EXPANSION_CAMPAIGN"
  | "FRANCHISE_GOVERNANCE"
  | "SALES_FORCE_ROUTING"
  | "WAREHOUSES_LOGISTICS"
  | "INSTALLATION_QA_TECH"
  | "B2B_SOLAR_CAPACITY"
  | "FINANCE_RECONCILIATION"
  | "NATIONAL_AI_BI"
  | "SOP_ACADEMY_ECONOMICS";

export const NationalFranchiseNetworkView: React.FC<NationalFranchiseNetworkViewProps> = ({ onNavigateView }) => {
  const [activeTab, setActiveTab] = useState<ActiveTab>("COMMAND_CENTER");

  // RBAC & Hierarchical Scope Simulation
  const [currentRole, setCurrentRole] = useState<NationalRole>("NATIONAL_ADMIN");
  const [currentScope, setCurrentScope] = useState<HierarchicalScope>({
    countryId: "IND",
    zoneId: "ORG-ZN-SOUTH",
    stateId: "ST-TELANGANA",
    regionId: "REG-HYD-METRO",
    territoryId: "TER-HYD-01",
    franchiseId: "FRAN-TS-001",
  });

  // State filtering & interactive selections
  const [selectedState, setSelectedState] = useState<string>("Telangana");
  const [selectedZone, setSelectedZone] = useState<string>("ALL");
  const [territorySearch, setTerritorySearch] = useState<string>("");
  const [selectedTerritoryStatus, setSelectedTerritoryStatus] = useState<string>("ALL");

  // Toast / notification feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Dynamic Territory Creation Modal State
  const [isCreatingTerritory, setIsCreatingTerritory] = useState(false);
  const [newTerritoryName, setNewTerritoryName] = useState("");
  const [newTerritoryDistrict, setNewTerritoryDistrict] = useState("Hyderabad");
  const [newTerritoryState, setNewTerritoryState] = useState("Telangana");
  const [newTerritoryExclusivity, setNewTerritoryExclusivity] = useState<any>("EXCLUSIVE");
  const [territoriesList, setTerritoriesList] = useState<Territory20Record[]>(sampleTerritories20);

  // Dynamic Stock Allocation Simulator
  const [allocSimulatorStore, setAllocSimulatorStore] = useState("Unite Solar - Hyderabad Cyber Hub");
  const [allocQty, setAllocQty] = useState(60);
  const [allocResult, setAllocResult] = useState<any>(null);

  // National AI Query Terminal
  const [aiQuestion, setAiQuestion] = useState("");
  const [aiConversation, setAiConversation] = useState<Array<{ q: string; a: string; time: string }>>([
    {
      q: "Which state has the highest franchise growth?",
      a: sampleNationalAIQueries[0].response,
      time: "10:14 AM",
    },
  ]);
  const [isAiLoading, setIsAiLoading] = useState(false);

  // Handler for creating territory with audit event
  const handleCreateTerritory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTerritoryName.trim()) return;

    const newRecord: Territory20Record = {
      id: `TER-${Date.now()}`,
      territoryName: newTerritoryName,
      districtId: `DIST-${newTerritoryDistrict.toUpperCase().slice(0, 3)}`,
      districtName: newTerritoryDistrict,
      stateName: newTerritoryState,
      zoneName: newTerritoryState === "Telangana" || newTerritoryState === "Karnataka" ? "South Zone" : "West Zone",
      pincodeRange: ["500001", "500002"],
      exclusivityType: newTerritoryExclusivity,
      status: "AVAILABLE",
      rooftopCapacityPotentialMw: 12.0,
      unservedLeadsCount: 15,
      populationDensityCategory: "URBAN",
      minDistanceBufferKm: newTerritoryExclusivity === "EXCLUSIVE" ? 6.0 : 3.0,
      createdDate: new Date().toISOString().split("T")[0],
      lastAuditedDate: new Date().toISOString().split("T")[0],
      auditTrail: [
        {
          timestamp: new Date().toLocaleTimeString(),
          action: "TERRITORY_CREATED",
          performedBy: `${currentRole} (${currentScope.countryId})`,
          notes: `Created with ${newTerritoryExclusivity} rights and density buffer.`,
        },
      ],
    };

    setTerritoriesList([newRecord, ...territoriesList]);
    setIsCreatingTerritory(false);
    setNewTerritoryName("");
    triggerToast(`Territory "${newRecord.territoryName}" registered with cryptographic audit log!`);
  };

  // Stock allocation simulator run
  const handleRunStockAllocation = () => {
    setAllocResult({
      orderId: `ORD-ALLOC-${Date.now()}`,
      requestedQty: allocQty,
      allocationSequence: [
        { step: 1, nodeType: "FRANCHISE_LOCAL_STOCK", name: allocSimulatorStore, availableQty: 18, allocatedQty: 18, status: "DISPATCHED" },
        { step: 2, nodeType: "STATE_DEPOT", name: "Telangana Primary Depot (Uppal)", availableQty: 740, allocatedQty: allocQty - 18, status: "DISPATCHED_SAME_DAY" },
        { step: 3, nodeType: "REGIONAL_HUB", name: "South Zone Hub (Cherlapally)", status: "BACKUP_AVAILABLE" },
        { step: 4, nodeType: "CENTRAL_NATIONAL_HUB", name: "Bhiwandi Gateway (4,200 Modules)", status: "STANDBY" },
      ],
      recommendedWarehouse: "Telangana Primary Depot (Uppal)",
      estimatedDeliveryHours: 4.5,
      savedDistanceKm: 420,
    });
    triggerToast("Stock Allocation Algorithm optimized nearest multi-tier fulfillment route!");
  };

  // AI query handler
  const handleAskNationalAI = (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiQuestion.trim()) return;

    const userQ = aiQuestion;
    setAiQuestion("");
    setIsAiLoading(true);

    setTimeout(() => {
      const match = sampleNationalAIQueries.find((q) =>
        userQ.toLowerCase().includes(q.query.toLowerCase().slice(0, 15)) ||
        q.query.toLowerCase().includes(userQ.toLowerCase().slice(0, 15))
      );

      const ans = match
        ? match.response
        : `Verified National Ledger Analysis (${sampleNationalHQMetrics.totalFranchises} stores across ${sampleNationalHQMetrics.stateCoverageCount} states): Active metrics meet target thresholds with ${sampleNationalHQMetrics.totalMwPipeline} MW national pipeline and ₹${(sampleNationalHQMetrics.totalRevenueMtdInr / 10000000).toFixed(2)} Cr MTD revenue.`;

      setAiConversation((prev) => [
        { q: userQ, a: ans, time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) },
        ...prev,
      ]);
      setIsAiLoading(false);
      triggerToast("AI Command Center responded from verified real-time enterprise dataset.");
    }, 700);
  };

  // Filtered territories
  const filteredTerritories = territoriesList.filter((t) => {
    const matchesSearch =
      t.territoryName.toLowerCase().includes(territorySearch.toLowerCase()) ||
      t.districtName.toLowerCase().includes(territorySearch.toLowerCase()) ||
      t.stateName.toLowerCase().includes(territorySearch.toLowerCase());
    const matchesStatus = selectedTerritoryStatus === "ALL" || t.status === selectedTerritoryStatus;
    const matchesState = selectedState === "ALL" || t.stateName === selectedState;
    return matchesSearch && matchesStatus && matchesState;
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans pb-24">
      {/* TOAST NOTIFICATION */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-amber-500 text-slate-950 font-bold px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2 border border-amber-400 animate-bounce">
          <Sparkles className="w-5 h-5" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* TOP NATIONAL CONTROL BAR */}
      <header className="sticky top-0 z-40 bg-slate-900/90 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center text-slate-950 font-black shadow-lg shadow-amber-500/20">
              <Globe className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold text-white tracking-tight">UNITE SOLAR INDIA</h1>
                <span className="text-[10px] uppercase font-bold tracking-widest bg-amber-500/10 text-amber-400 border border-amber-500/30 px-2 py-0.5 rounded-full">
                  PHASE 5 NATIONAL COMMAND
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Multi-State Scale • 10,000+ Partner Hierarchy • Real-Time Territory & Capacity Control
              </p>
            </div>
          </div>

          {/* HIERARCHICAL RBAC SCOPE CONTROLLER */}
          <div className="flex flex-wrap items-center gap-2 bg-slate-950 p-1.5 rounded-xl border border-slate-800 text-xs">
            <div className="flex items-center gap-1.5 text-slate-400 px-2 font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Role Scope:</span>
            </div>
            <select
              value={currentRole}
              onChange={(e) => {
                setCurrentRole(e.target.value as NationalRole);
                triggerToast(`RBAC Scope switched to ${e.target.value}`);
              }}
              className="bg-slate-900 text-amber-400 font-bold border border-slate-700 rounded-lg px-2.5 py-1 text-xs focus:outline-none focus:border-amber-500"
            >
              <option value="NATIONAL_ADMIN">🇮🇳 NATIONAL_ADMIN (India HQ)</option>
              <option value="ZONE_ADMIN">📍 ZONE_ADMIN (South Zone)</option>
              <option value="STATE_MANAGER">🏛️ STATE_MANAGER (Telangana)</option>
              <option value="REGIONAL_MANAGER">🏢 REGIONAL_MANAGER (Hyd Metro)</option>
              <option value="FRANCHISE_PARTNER">🏪 FRANCHISE_PARTNER (Cyber Hub)</option>
              <option value="ENTERPRISE_SALES">💼 ENTERPRISE_SALES (B2B/PPA)</option>
              <option value="TECHNICIAN">⚡ TECHNICIAN (Field QA)</option>
            </select>

            <div className="hidden lg:flex items-center gap-1 text-[11px] text-slate-400 border-l border-slate-800 pl-2">
              <Lock className="w-3 h-3 text-emerald-400" />
              <span>Data Scoping:</span>
              <span className="font-mono text-white">IND / {currentScope.stateId?.replace("ST-", "")} / {currentScope.franchiseId}</span>
            </div>
          </div>
        </div>

        {/* NATIONAL KPI RIBBON */}
        <div className="bg-slate-950 border-t border-slate-800/80 px-4 py-2 text-xs overflow-x-auto">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-6 min-w-[760px]">
            <div className="flex items-center gap-2">
              <span className="text-slate-400">Total Franchises:</span>
              <span className="font-bold text-white text-sm">{sampleNationalHQMetrics.totalFranchises}</span>
              <span className="text-[10px] text-emerald-400 font-bold">({sampleNationalHQMetrics.activeFranchises} Active)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-slate-400">States Live:</span>
              <span className="font-bold text-white text-sm">{sampleNationalHQMetrics.stateCoverageCount}</span>
              <span className="text-[10px] text-slate-500">/ 28 States</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-slate-400">National Pipeline:</span>
              <span className="font-bold text-amber-400 text-sm">{sampleNationalHQMetrics.totalMwPipeline} MW</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-slate-400">MTD Revenue:</span>
              <span className="font-bold text-emerald-400 text-sm">₹{(sampleNationalHQMetrics.totalRevenueMtdInr / 10000000).toFixed(2)} Cr</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-slate-400">Profit Distributed:</span>
              <span className="font-bold text-purple-400 text-sm">₹{(sampleNationalHQMetrics.profitShareDistributedInr / 100000).toFixed(1)}L</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-slate-400">National CSAT:</span>
              <span className="font-bold text-emerald-400 text-sm">⭐ {sampleNationalHQMetrics.averageCsatScore}/5.0</span>
            </div>
          </div>
        </div>

        {/* PRIMARY SUB-SYSTEM TABS */}
        <div className="max-w-7xl mx-auto px-4 flex items-center gap-1 overflow-x-auto py-2 scrollbar-thin">
          {[
            { id: "COMMAND_CENTER", label: "National Command", icon: Globe },
            { id: "ORG_HIERARCHY", label: "Org Hierarchy", icon: Building2 },
            { id: "STATE_OPERATIONS", label: "State & Regional Ops", icon: MapPin },
            { id: "TERRITORY_ENGINE", label: "Territory 2.0 & Density", icon: Layers },
            { id: "EXPANSION_CAMPAIGN", label: "Expansion Campaigns", icon: TrendingUp },
            { id: "FRANCHISE_GOVERNANCE", label: "Quality & Contracts", icon: Award },
            { id: "SALES_FORCE_ROUTING", label: "Sales Force & Routes", icon: Users },
            { id: "WAREHOUSES_LOGISTICS", label: "Multi-Tier Stock & Supply", icon: Boxes },
            { id: "INSTALLATION_QA_TECH", label: "Installation & QA", icon: Zap },
            { id: "B2B_SOLAR_CAPACITY", label: "B2B & MW Pipeline", icon: Briefcase },
            { id: "FINANCE_RECONCILIATION", label: "Financial Reconciliation", icon: DollarSign },
            { id: "NATIONAL_AI_BI", label: "National AI & BI", icon: Cpu },
            { id: "SOP_ACADEMY_ECONOMICS", label: "SOPs, Academy & Economics", icon: FileText },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as ActiveTab)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                  isActive
                    ? "bg-amber-500 text-slate-950 shadow-md font-bold"
                    : "text-slate-400 hover:text-white hover:bg-slate-800/60"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* MAIN CONTENT CONTAINER */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* ========================================================= */}
        {/* TAB 1: NATIONAL COMMAND CENTER (HQ CONTROL TOWER) */}
        {/* ========================================================= */}
        {activeTab === "COMMAND_CENTER" && (
          <div className="space-y-6">
            {/* TOP SUMMARY GRID */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl relative overflow-hidden">
                <div className="flex items-center justify-between text-slate-400 text-xs">
                  <span>FRANCHISE NETWORK</span>
                  <Building2 className="w-4 h-4 text-amber-400" />
                </div>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="text-3xl font-black text-white">{sampleNationalHQMetrics.totalFranchises}</span>
                  <span className="text-xs text-emerald-400 font-bold">+{sampleNationalHQMetrics.newFranchisesMtd} MTD</span>
                </div>
                <div className="mt-2 text-xs text-slate-400 flex justify-between">
                  <span>Active Stores: <strong className="text-white">{sampleNationalHQMetrics.activeFranchises}</strong></span>
                  <span>Pending Apps: <strong className="text-amber-400">{sampleNationalHQMetrics.pendingApplications}</strong></span>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl relative overflow-hidden">
                <div className="flex items-center justify-between text-slate-400 text-xs">
                  <span>SOLAR SALES & PIPELINE</span>
                  <Zap className="w-4 h-4 text-amber-400" />
                </div>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="text-3xl font-black text-amber-400">{sampleNationalHQMetrics.totalMwPipeline}</span>
                  <span className="text-sm font-bold text-slate-400">MW</span>
                </div>
                <div className="mt-2 text-xs text-slate-400 flex justify-between">
                  <span>Sold MTD: <strong className="text-emerald-400">{sampleNationalHQMetrics.solarSalesMwMtd} MW</strong></span>
                  <span>Active Leads: <strong className="text-white">{sampleNationalHQMetrics.totalLeadsMtd}</strong></span>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl relative overflow-hidden">
                <div className="flex items-center justify-between text-slate-400 text-xs">
                  <span>OPERATIONS & INSTALLATIONS</span>
                  <Cpu className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="text-3xl font-black text-emerald-400">{sampleNationalHQMetrics.activeInstallationProjects}</span>
                  <span className="text-xs text-slate-400">Live Sites</span>
                </div>
                <div className="mt-2 text-xs text-slate-400 flex justify-between">
                  <span>Delayed: <strong className="text-red-400">{sampleNationalHQMetrics.delayedProjectsCount}</strong></span>
                  <span>Open Tickets: <strong className="text-amber-400">{sampleNationalHQMetrics.openServiceTicketsCount}</strong></span>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl relative overflow-hidden">
                <div className="flex items-center justify-between text-slate-400 text-xs">
                  <span>FINANCIAL DISCIPLINE</span>
                  <DollarSign className="w-4 h-4 text-purple-400" />
                </div>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="text-3xl font-black text-purple-400">₹{(sampleNationalHQMetrics.totalRevenueMtdInr / 10000000).toFixed(2)}</span>
                  <span className="text-sm font-bold text-slate-400">Cr</span>
                </div>
                <div className="mt-2 text-xs text-slate-400 flex justify-between">
                  <span>Collections: <strong className="text-emerald-400">₹{(sampleNationalHQMetrics.totalCollectionsMtdInr / 10000000).toFixed(2)}Cr</strong></span>
                  <span>Outstanding: <strong className="text-amber-400">₹{(sampleNationalHQMetrics.outstandingReceivablesInr / 100000).toFixed(1)}L</strong></span>
                </div>
              </div>
            </div>

            {/* STATE COMPARISON MATRIX */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-slate-800 gap-3">
                <div>
                  <h2 className="text-base font-bold text-white flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-amber-400" />
                    Multi-State Scale & State Operations Matrix
                  </h2>
                  <p className="text-xs text-slate-400">
                    Active state managers, district coverage, installed MW vs pipeline capacity, and MTD revenue targets.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">Filter Zone:</span>
                  <select
                    value={selectedZone}
                    onChange={(e) => setSelectedZone(e.target.value)}
                    className="bg-slate-950 text-xs text-white border border-slate-700 rounded-lg px-2.5 py-1"
                  >
                    <option value="ALL">All Zones (National)</option>
                    <option value="South Zone">South Zone</option>
                    <option value="West Zone">West Zone</option>
                    <option value="North Zone">North Zone</option>
                  </select>
                </div>
              </div>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950 text-slate-400 font-semibold border-b border-slate-800">
                    <tr>
                      <th className="p-3">State</th>
                      <th className="p-3">Zone</th>
                      <th className="p-3">State Manager</th>
                      <th className="p-3">Franchises</th>
                      <th className="p-3">Installed MW</th>
                      <th className="p-3">Pipeline MW</th>
                      <th className="p-3">MTD Revenue</th>
                      <th className="p-3">Target %</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-mono">
                    {sampleStateOperations
                      .filter((s) => selectedZone === "ALL" || s.zoneName === selectedZone)
                      .map((st) => (
                        <tr key={st.id} className="hover:bg-slate-800/40 transition-colors">
                          <td className="p-3 font-sans font-bold text-white flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                            {st.stateName} ({st.stateCode})
                          </td>
                          <td className="p-3 font-sans text-slate-300">{st.zoneName}</td>
                          <td className="p-3 font-sans text-slate-300">{st.stateManagerName}</td>
                          <td className="p-3 text-white font-bold">{st.activeFranchises} / {st.targetFranchisesYear}</td>
                          <td className="p-3 text-amber-400 font-bold">{st.installedCapacityMw} MW</td>
                          <td className="p-3 text-purple-400">{st.pipelineCapacityMw} MW</td>
                          <td className="p-3 text-emerald-400 font-bold">₹{(st.monthlyRevenueInr / 100000).toFixed(1)}L</td>
                          <td className="p-3 font-sans">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                              {st.targetAchievementPct}%
                            </span>
                          </td>
                          <td className="p-3 text-right font-sans">
                            <button
                              onClick={() => {
                                setSelectedState(st.stateName);
                                setActiveTab("STATE_OPERATIONS");
                                triggerToast(`Drilling down into ${st.stateName} State Operations Center`);
                              }}
                              className="text-xs text-amber-400 hover:text-amber-300 font-bold underline flex items-center justify-end gap-1 ml-auto"
                            >
                              <span>Drill Down</span>
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* DRILLDOWN ARCHITECTURE PREVIEW */}
            <div className="bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 p-6 rounded-2xl">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Compass className="w-4 h-4 text-amber-400" />
                Live 8-Level Hierarchical Navigation Path (End-to-End Drilldown)
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Authorized administrators can inspect any record from national aggregation down to individual solar meter telemetry.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                {[
                  { level: "1. INDIA HQ", name: "National Command", color: "bg-amber-500/20 text-amber-300 border-amber-500/40" },
                  { level: "2. ZONE", name: "South Zone (64 Stores)", color: "bg-blue-500/20 text-blue-300 border-blue-500/40" },
                  { level: "3. STATE", name: "Telangana (34 Stores)", color: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40" },
                  { level: "4. REGION", name: "Hyd Metro & Ranga Reddy", color: "bg-purple-500/20 text-purple-300 border-purple-500/40" },
                  { level: "5. DISTRICT", name: "Hyderabad Urban", color: "bg-pink-500/20 text-pink-300 border-pink-500/40" },
                  { level: "6. TERRITORY", name: "Gachibowli High-Tech Corridor", color: "bg-cyan-500/20 text-cyan-300 border-cyan-500/40" },
                  { level: "7. FRANCHISE", name: "Cyber Hub Store (TS-001)", color: "bg-amber-500/20 text-amber-300 border-amber-500/40" },
                  { level: "8. PROJECT", name: "25 kW Commercial Rooftop", color: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40" },
                ].map((step, idx) => (
                  <React.Fragment key={idx}>
                    <div className={`p-2.5 rounded-xl border ${step.color} flex flex-col`}>
                      <span className="text-[9px] font-bold uppercase opacity-80">{step.level}</span>
                      <span className="font-bold text-white text-xs mt-0.5">{step.name}</span>
                    </div>
                    {idx < 7 && <ChevronRight className="w-3.5 h-3.5 text-slate-600 shrink-0" />}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 2: DYNAMIC ORGANIZATION HIERARCHY CONFIGURATOR */}
        {/* ========================================================= */}
        {activeTab === "ORG_HIERARCHY" && (
          <div className="space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
                <div>
                  <h2 className="text-base font-bold text-white flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-amber-400" />
                    Dynamic National Organizational Hierarchy Configurator
                  </h2>
                  <p className="text-xs text-slate-400">
                    Configure custom zones, states, regions, and territory branches without hardcoded limitations.
                  </p>
                </div>
                <button
                  onClick={() => triggerToast("Dynamic Organization Node creation interface opened")}
                  className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-lg shadow-amber-500/20"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Org Node</span>
                </button>
              </div>

              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {sampleNationalOrgNodes.map((node) => (
                  <div key={node.id} className="bg-slate-950 border border-slate-800 p-4 rounded-xl flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/30">
                          {node.level} LEVEL
                        </span>
                        <span className="text-xs font-mono text-slate-500">{node.code}</span>
                      </div>
                      <h4 className="font-bold text-sm text-white mt-2">{node.name}</h4>
                      <p className="text-xs text-slate-400 mt-1">Head: <strong className="text-slate-200">{node.headOfOperations}</strong></p>
                      <p className="text-[11px] text-slate-500">{node.contactEmail} • {node.contactPhone}</p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-800/80 grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-slate-500">Active Stores:</span>
                        <div className="font-bold text-white">{node.activeFranchisesCount} Stores</div>
                      </div>
                      <div>
                        <span className="text-slate-500">Capacity:</span>
                        <div className="font-bold text-amber-400">{node.installedCapacityMw} MW</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 3: STATE & REGIONAL OPERATIONS CENTER */}
        {/* ========================================================= */}
        {activeTab === "STATE_OPERATIONS" && (
          <div className="space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
                <div>
                  <span className="text-[10px] uppercase font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/30">
                    State Operations Center
                  </span>
                  <h2 className="text-lg font-bold text-white mt-1 flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-emerald-400" />
                    {selectedState} State Leadership & District Command
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">Select State:</span>
                  <select
                    value={selectedState}
                    onChange={(e) => setSelectedState(e.target.value)}
                    className="bg-slate-950 text-amber-400 font-bold border border-slate-700 rounded-xl px-3 py-1.5 text-xs"
                  >
                    {sampleStateOperations.map((s) => (
                      <option key={s.id} value={s.stateName}>
                        {s.stateName} ({s.activeFranchises} Stores)
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* ACTIVE STATE DETAILS */}
              {(() => {
                const currentSt = sampleStateOperations.find((s) => s.stateName === selectedState) || sampleStateOperations[0];
                return (
                  <div className="mt-6 space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                        <span className="text-xs text-slate-400">State Manager</span>
                        <div className="text-sm font-bold text-white mt-1">{currentSt.stateManagerName}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">{currentSt.stateManagerEmail}</div>
                      </div>
                      <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                        <span className="text-xs text-slate-400">Sales & Tech Leads</span>
                        <div className="text-xs font-semibold text-slate-200 mt-1">Sales: {currentSt.salesTeamLead}</div>
                        <div className="text-xs font-semibold text-slate-400">Tech: {currentSt.technicalTeamLead}</div>
                      </div>
                      <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                        <span className="text-xs text-slate-400">State Warehouse</span>
                        <div className="text-xs font-bold text-amber-400 mt-1">{currentSt.primaryWarehouseName}</div>
                        <div className="text-[11px] text-emerald-400 mt-0.5">Fulfillment Lead Time: &lt;24 Hrs</div>
                      </div>
                      <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                        <span className="text-xs text-slate-400">MTD Target Achievement</span>
                        <div className="text-lg font-bold text-emerald-400 mt-1">{currentSt.targetAchievementPct}%</div>
                        <div className="text-[11px] text-slate-400">₹{(currentSt.monthlyRevenueInr / 100000).toFixed(1)}L / ₹{(currentSt.monthlyTargetInr / 100000).toFixed(1)}L</div>
                      </div>
                    </div>

                    {/* DISTRICT BREAKDOWN PILLS */}
                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                      <span className="text-xs font-bold text-white">Active District Operations ({currentSt.districtsList.length} Key Districts)</span>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {currentSt.districtsList.map((d, i) => (
                          <span key={i} className="text-xs bg-slate-900 border border-slate-700 text-slate-200 px-3 py-1.5 rounded-lg flex items-center gap-1.5 font-medium">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                            {d}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* REGIONAL OFFICES UNDER THIS STATE */}
                    <div>
                      <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-amber-400" />
                        Regional Offices in {currentSt.stateName}
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {sampleRegionalOffices
                          .filter((r) => r.stateId === currentSt.id)
                          .map((reg) => (
                            <div key={reg.id} className="bg-slate-950 border border-slate-800 p-4 rounded-xl">
                              <div className="flex justify-between items-start">
                                <div>
                                  <span className="text-[10px] font-mono text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/30">
                                    {reg.regionCode}
                                  </span>
                                  <h4 className="font-bold text-white text-sm mt-1">{reg.regionName}</h4>
                                  <p className="text-xs text-slate-400">Manager: {reg.regionalManagerName}</p>
                                </div>
                                <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/30">
                                  {reg.activeFranchisesCount} Stores
                                </span>
                              </div>
                              <div className="mt-3 pt-3 border-t border-slate-800 grid grid-cols-3 gap-2 text-xs">
                                <div>
                                  <span className="text-slate-500">Pipeline</span>
                                  <div className="font-bold text-white">{reg.solarMwPipeline} MW</div>
                                </div>
                                <div>
                                  <span className="text-slate-500">Revenue</span>
                                  <div className="font-bold text-emerald-400">₹{(reg.monthlyRevenueInr / 100000).toFixed(1)}L</div>
                                </div>
                                <div>
                                  <span className="text-slate-500">Open Tickets</span>
                                  <div className="font-bold text-amber-400">{reg.openTickets}</div>
                                </div>
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 4: TERRITORY MANAGEMENT 2.0 & DENSITY ENGINE */}
        {/* ========================================================= */}
        {activeTab === "TERRITORY_ENGINE" && (
          <div className="space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
                <div>
                  <h2 className="text-base font-bold text-white flex items-center gap-2">
                    <Layers className="w-5 h-5 text-amber-400" />
                    Territory Management 2.0 & Franchise Density Control
                  </h2>
                  <p className="text-xs text-slate-400">
                    Manage exclusive rights, minimum distance buffers, expansion, transfers, mergers, and cryptographic audit trails.
                  </p>
                </div>
                <button
                  onClick={() => setIsCreatingTerritory(true)}
                  className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-lg shadow-amber-500/20"
                >
                  <Plus className="w-4 h-4" />
                  <span>Carve New Territory</span>
                </button>
              </div>

              {/* DENSITY POLICY HIGHLIGHT BAR */}
              <div className="mt-4 p-4 bg-slate-950 border border-slate-800 rounded-xl grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div className="flex items-center gap-3">
                  <ShieldCheck className="w-6 h-6 text-emerald-400 shrink-0" />
                  <div>
                    <span className="font-bold text-white">Metro Territory Rule</span>
                    <p className="text-slate-400">5.0 km minimum distance buffer, ≥15 MW rooftop potential.</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <ShieldCheck className="w-6 h-6 text-amber-400 shrink-0" />
                  <div>
                    <span className="font-bold text-white">Tier-2 Urban Rule</span>
                    <p className="text-slate-400">7.5 km minimum buffer, ≥8 MW rooftop potential.</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <ShieldCheck className="w-6 h-6 text-blue-400 shrink-0" />
                  <div>
                    <span className="font-bold text-white">Semi-Urban / Agro Rule</span>
                    <p className="text-slate-400">8.0 km buffer, commercial agro cluster focus.</p>
                  </div>
                </div>
              </div>

              {/* SEARCH & FILTER CONTROLS */}
              <div className="mt-6 flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={territorySearch}
                    onChange={(e) => setTerritorySearch(e.target.value)}
                    placeholder="Search territory name, district, or state..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <select
                  value={selectedTerritoryStatus}
                  onChange={(e) => setSelectedTerritoryStatus(e.target.value)}
                  className="bg-slate-950 text-xs text-white border border-slate-800 rounded-xl px-3 py-2"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="ALLOCATED">Allocated</option>
                  <option value="AVAILABLE">Available</option>
                  <option value="RESERVED">Reserved</option>
                </select>
              </div>

              {/* TERRITORY LIST */}
              <div className="mt-4 space-y-3">
                {filteredTerritories.map((t) => (
                  <div key={t.id} className="bg-slate-950 border border-slate-800 p-4 rounded-xl hover:border-slate-700 transition-all">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs text-amber-400 font-bold">{t.id}</span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                            t.status === "ALLOCATED" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30" :
                            t.status === "AVAILABLE" ? "bg-blue-500/10 text-blue-400 border border-blue-500/30" :
                            "bg-amber-500/10 text-amber-400 border border-amber-500/30"
                          }`}>
                            {t.status}
                          </span>
                          <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded font-bold">
                            {t.exclusivityType}
                          </span>
                        </div>
                        <h4 className="font-bold text-sm text-white mt-1">{t.territoryName}</h4>
                        <p className="text-xs text-slate-400">
                          {t.districtName}, {t.stateName} ({t.zoneName}) • Buffer: {t.minDistanceBufferKm} km • PINs: {t.pincodeRange.join(", ")}
                        </p>
                      </div>

                      <div className="text-right">
                        <div className="text-xs text-slate-400">Rooftop Potential</div>
                        <div className="text-base font-bold text-amber-400">{t.rooftopCapacityPotentialMw} MW</div>
                        <div className="text-[11px] text-emerald-400">{t.unservedLeadsCount} Unserved Leads</div>
                      </div>
                    </div>

                    {t.franchiseStoreName && (
                      <div className="mt-3 p-2.5 bg-slate-900 rounded-lg text-xs text-slate-300 flex items-center justify-between">
                        <span>Allocated Store: <strong className="text-white">{t.franchiseStoreName}</strong> ({t.partnerName})</span>
                        <span className="text-slate-500">Audited: {t.lastAuditedDate}</span>
                      </div>
                    )}

                    {/* AUDIT EVENT EXPANDABLE SNIPPET */}
                    <div className="mt-2 text-[11px] text-slate-500 flex items-center gap-1 font-mono">
                      <Lock className="w-3 h-3 text-emerald-400" />
                      <span>Latest Audit: {t.auditTrail[0]?.action} by {t.auditTrail[0]?.performedBy} - {t.auditTrail[0]?.notes}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* MODAL: CREATE TERRITORY */}
            {isCreatingTerritory && (
              <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
                <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-4">
                  <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                    <h3 className="text-base font-bold text-white">Carve & Register New Territory (Territory 2.0)</h3>
                    <button onClick={() => setIsCreatingTerritory(false)} className="text-slate-400 hover:text-white font-bold">✕</button>
                  </div>
                  <form onSubmit={handleCreateTerritory} className="space-y-3 text-xs">
                    <div>
                      <label className="text-slate-300 font-semibold">Territory Name / Corridor</label>
                      <input
                        type="text"
                        required
                        value={newTerritoryName}
                        onChange={(e) => setNewTerritoryName(e.target.value)}
                        placeholder="e.g. Kompally - Medchal Industrial Corridor"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white mt-1 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-slate-300 font-semibold">District</label>
                        <input
                          type="text"
                          required
                          value={newTerritoryDistrict}
                          onChange={(e) => setNewTerritoryDistrict(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white mt-1"
                        />
                      </div>
                      <div>
                        <label className="text-slate-300 font-semibold">State</label>
                        <select
                          value={newTerritoryState}
                          onChange={(e) => setNewTerritoryState(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white mt-1"
                        >
                          <option value="Telangana">Telangana</option>
                          <option value="Maharashtra">Maharashtra</option>
                          <option value="Gujarat">Gujarat</option>
                          <option value="Karnataka">Karnataka</option>
                          <option value="Rajasthan">Rajasthan</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="text-slate-300 font-semibold">Exclusivity Classification</label>
                      <select
                        value={newTerritoryExclusivity}
                        onChange={(e) => setNewTerritoryExclusivity(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white mt-1"
                      >
                        <option value="EXCLUSIVE">EXCLUSIVE (Backed by Commercial Policy)</option>
                        <option value="NON_EXCLUSIVE">NON_EXCLUSIVE (Multi-Partner Territory)</option>
                        <option value="DEVELOPMENT_TERRITORY">DEVELOPMENT_TERRITORY (Future Expansion)</option>
                        <option value="TEMPORARY_RESERVATION">TEMPORARY_RESERVATION (30-Day Token Hold)</option>
                      </select>
                    </div>

                    <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setIsCreatingTerritory(false)}
                        className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold shadow-lg shadow-amber-500/20"
                      >
                        Authorize & Register
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 5: FRANCHISE EXPANSION CAMPAIGNS & ACQUISITION FUNNEL */}
        {/* ========================================================= */}
        {activeTab === "EXPANSION_CAMPAIGN" && (
          <div className="space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <div className="pb-4 border-b border-slate-800">
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-amber-400" />
                  National Franchise Expansion Campaigns & Acquisition Funnel
                </h2>
                <p className="text-xs text-slate-400">
                  Targeted recruitment campaigns tracking Target vs Actual conversion from inquiry to live commercial store.
                </p>
              </div>

              {/* NATIONAL FUNNEL DISPLAY */}
              <div className="mt-6 p-6 bg-slate-950 border border-slate-800 rounded-2xl">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-4">
                  National Franchise Acquisition Funnel (Conversion Metrics)
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 text-center text-xs">
                  {[
                    { label: "1. LEADS", count: "1,340", sub: "Inbound Ads", color: "bg-slate-900 text-slate-300" },
                    { label: "2. QUALIFIED", count: "525", sub: "CIBIL > 700", color: "bg-slate-900 text-slate-300" },
                    { label: "3. APPLICATIONS", count: "227", sub: "Premises Verified", color: "bg-slate-900 text-amber-400" },
                    { label: "4. APPROVED", count: "92", sub: "HQ Committee", color: "bg-slate-900 text-amber-400" },
                    { label: "5. AGREEMENTS", count: "70", sub: "Aadhaar eSigned", color: "bg-slate-900 text-emerald-400" },
                    { label: "6. PAID FEES", count: "56", sub: "Deposit Realized", color: "bg-slate-900 text-emerald-400" },
                    { label: "7. STORE LIVE", count: "48", sub: "Trained & Open", color: "bg-amber-500 text-slate-950 font-black" },
                  ].map((f, i) => (
                    <div key={i} className={`p-3 rounded-xl border border-slate-800 ${f.color} flex flex-col justify-center`}>
                      <span className="text-[10px] font-bold opacity-80">{f.label}</span>
                      <span className="text-xl font-black mt-1">{f.count}</span>
                      <span className="text-[10px] opacity-70 mt-0.5">{f.sub}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* ACTIVE EXPANSION CAMPAIGNS */}
              <div className="mt-6 space-y-4">
                <h3 className="text-sm font-bold text-white">Active Regional Target Campaigns</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {sampleExpansionCampaigns.map((camp) => (
                    <div key={camp.id} className="bg-slate-950 border border-slate-800 p-5 rounded-2xl flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-start">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                            {camp.status}
                          </span>
                          <span className="text-xs font-mono text-slate-500">Target: {camp.targetFranchiseCount}</span>
                        </div>
                        <h4 className="font-bold text-sm text-white mt-2">{camp.title}</h4>
                        <p className="text-xs text-slate-400 mt-1">Lead: {camp.salesTeamLead} • Owner: {camp.campaignOwner}</p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-800 space-y-2 text-xs">
                        <div className="flex justify-between">
                          <span className="text-slate-400">Acquired Stores:</span>
                          <strong className="text-amber-400">{camp.actualAcquiredFranchiseCount} / {camp.targetFranchiseCount}</strong>
                        </div>
                        <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden">
                          <div
                            className="bg-amber-500 h-full rounded-full"
                            style={{ width: `${(camp.actualAcquiredFranchiseCount / camp.targetFranchiseCount) * 100}%` }}
                          ></div>
                        </div>
                        <div className="flex justify-between text-[11px] text-slate-500 pt-1">
                          <span>Budget: ₹{(camp.marketingBudgetInr / 100000).toFixed(1)}L</span>
                          <span>Spent: ₹{(camp.budgetSpentInr / 100000).toFixed(1)}L</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 6: FRANCHISE QUALITY INDEX & CONTRACT RENEWALS */}
        {/* ========================================================= */}
        {activeTab === "FRANCHISE_GOVERNANCE" && (
          <div className="space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <div className="pb-4 border-b border-slate-800">
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <Award className="w-5 h-5 text-amber-400" />
                  Franchise Quality Scorecards & Agreement Renewal Center
                </h2>
                <p className="text-xs text-slate-400">
                  8-factor quality scoring (CSAT, Training, Technical QA, CRM Discipline) and 180/90/30-day automated contract renewal reminders.
                </p>
              </div>

              <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                {sampleQualityScorecards.map((card) => (
                  <div key={card.franchiseId} className="bg-slate-950 border border-slate-800 p-5 rounded-2xl space-y-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          card.ratingBand === "PLATINUM" ? "bg-purple-500/20 text-purple-300 border border-purple-500/40" :
                          card.ratingBand === "GOLD" ? "bg-amber-500/20 text-amber-300 border border-amber-500/40" :
                          "bg-slate-800 text-slate-300"
                        }`}>
                          {card.ratingBand} TIER ({card.qualityIndexScore}/100)
                        </span>
                        <h4 className="font-bold text-sm text-white mt-1.5">{card.franchiseName}</h4>
                        <p className="text-xs text-slate-400">{card.ownerName} • {card.territoryName}</p>
                      </div>
                    </div>

                    {/* 8-FACTOR BREAKDOWN SLIDERS */}
                    <div className="space-y-1.5 text-[11px]">
                      <div className="flex justify-between text-slate-400">
                        <span>Customer Satisfaction (CSAT)</span>
                        <strong className="text-emerald-400">{card.breakdown.csatScore}%</strong>
                      </div>
                      <div className="flex justify-between text-slate-400">
                        <span>Technical & QA Compliance</span>
                        <strong className="text-white">{card.breakdown.technicalComplianceScore}%</strong>
                      </div>
                      <div className="flex justify-between text-slate-400">
                        <span>Training & Certifications</span>
                        <strong className="text-white">{card.breakdown.trainingCompletionScore}%</strong>
                      </div>
                      <div className="flex justify-between text-slate-400">
                        <span>Branding Standards</span>
                        <strong className="text-white">{card.breakdown.brandingComplianceScore}%</strong>
                      </div>
                    </div>

                    {/* RENEWAL COUNTDOWN */}
                    <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-xs flex items-center justify-between">
                      <div>
                        <span className="text-slate-500">Renewal Status:</span>
                        <div className="font-bold text-amber-400 mt-0.5">{card.renewalStatus}</div>
                      </div>
                      <div className="text-right">
                        <span className="text-slate-500">Days Remaining:</span>
                        <div className="font-bold text-white mt-0.5">{card.daysUntilRenewal} Days</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 7: NATIONAL SALES FORCE & FIELD VISIT PLANNER */}
        {/* ========================================================= */}
        {activeTab === "SALES_FORCE_ROUTING" && (
          <div className="space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <div className="pb-4 border-b border-slate-800">
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <Users className="w-5 h-5 text-amber-400" />
                  National Sales Force Management & Field Visit Route Planner
                </h2>
                <p className="text-xs text-slate-400">
                  Track territory acquisition executives, monthly lead & MW targets, dynamic incentive calculations, and daily field routes.
                </p>
              </div>

              <div className="mt-6 space-y-6">
                {sampleFieldSalesExecutives.map((exec) => (
                  <div key={exec.id} className="bg-slate-950 border border-slate-800 p-5 rounded-2xl space-y-4">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                      <div>
                        <span className="text-xs font-mono text-amber-400 font-bold">{exec.id}</span>
                        <h4 className="font-bold text-base text-white mt-0.5">{exec.name}</h4>
                        <p className="text-xs text-slate-400">{exec.roleTitle} • {exec.stateName} ({exec.regionName})</p>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800 text-xs">
                          <span className="text-slate-500">Franchises Closed:</span>
                          <div className="font-bold text-amber-400 text-sm mt-0.5">{exec.monthlyFranchiseActual} / {exec.monthlyFranchiseTarget}</div>
                        </div>
                        <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800 text-xs">
                          <span className="text-slate-500">Solar MW Sold:</span>
                          <div className="font-bold text-purple-400 text-sm mt-0.5">{exec.monthlySolarCapacityMwActual} MW</div>
                        </div>
                        <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800 text-xs">
                          <span className="text-slate-500">Incentive Earned:</span>
                          <div className="font-bold text-emerald-400 text-sm mt-0.5">₹{exec.monthlyIncentiveEarnedInr.toLocaleString("en-IN")}</div>
                        </div>
                      </div>
                    </div>

                    {/* TODAY'S ROUTE PLAN */}
                    <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 space-y-2">
                      <span className="text-xs font-bold text-white flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-amber-400" />
                        Today's Scheduled Field Visits & Rooftop Surveys ({exec.todayPlannedVisits.length} Stops)
                      </span>
                      <div className="space-y-2 mt-2">
                        {exec.todayPlannedVisits.map((v) => (
                          <div key={v.id} className="p-2.5 bg-slate-950 rounded-lg border border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between text-xs gap-2">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-amber-400 font-bold">{v.scheduledTime}</span>
                                <span className="font-bold text-white">{v.prospectName}</span>
                                <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded">
                                  {v.visitType}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-400 mt-0.5">{v.location}</p>
                              {v.notes && <p className="text-[11px] text-slate-500 italic mt-0.5">Note: {v.notes}</p>}
                            </div>
                            <span className={`text-[10px] font-bold px-2.5 py-1 rounded-lg shrink-0 ${
                              v.status === "COMPLETED" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30" : "bg-blue-500/10 text-blue-400 border border-blue-500/30"
                            }`}>
                              {v.status}
                            </span>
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

        {/* ========================================================= */}
        {/* TAB 8: MULTI-TIER WAREHOUSES & SMART STOCK ALLOCATION */}
        {/* ========================================================= */}
        {activeTab === "WAREHOUSES_LOGISTICS" && (
          <div className="space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <div className="pb-4 border-b border-slate-800">
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <Boxes className="w-5 h-5 text-amber-400" />
                  Multi-Tier Warehouse Network & Smart Stock Allocation Engine
                </h2>
                <p className="text-xs text-slate-400">
                  National Hub (Bhiwandi) → Regional Hub (Cherlapally) → State Depot → Franchise Store → Project Site.
                </p>
              </div>

              {/* STOCK ALLOCATION SIMULATOR INTERACTION */}
              <div className="mt-6 p-5 bg-slate-950 border border-slate-800 rounded-2xl space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-amber-400" />
                    Interactive Smart Stock Fulfillment Router
                  </h3>
                  <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/30 font-bold">
                    ALGORITHM ACTIVE
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <label className="text-slate-400 font-semibold">Originating Franchise Order</label>
                    <input
                      type="text"
                      value={allocSimulatorStore}
                      onChange={(e) => setAllocSimulatorStore(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 font-semibold">Module Quantity Required (550W TopCon)</label>
                    <input
                      type="number"
                      value={allocQty}
                      onChange={(e) => setAllocQty(Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white mt-1"
                    />
                  </div>
                  <div className="flex items-end">
                    <button
                      onClick={handleRunStockAllocation}
                      className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs shadow-lg shadow-amber-500/20"
                    >
                      Compute Optimal Dispatch Route
                    </button>
                  </div>
                </div>

                {allocResult && (
                  <div className="mt-4 p-4 bg-slate-900 rounded-xl border border-slate-800 space-y-3 text-xs">
                    <div className="flex justify-between items-center text-slate-300">
                      <span>Allocation Order: <strong className="text-white font-mono">{allocResult.orderId}</strong></span>
                      <span className="text-emerald-400 font-bold">Recommended Source: {allocResult.recommendedWarehouse}</span>
                    </div>
                    <div className="space-y-1.5">
                      {allocResult.allocationSequence.map((seq: any, idx: number) => (
                        <div key={idx} className="flex justify-between items-center p-2 bg-slate-950 rounded-lg text-xs">
                          <span className="text-slate-300 font-medium">
                            Step {seq.step}: {seq.nodeType} ({seq.name || "Central"})
                          </span>
                          <span className="font-mono text-amber-400 font-bold">{seq.status}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* MULTI-TIER WAREHOUSE CARDS */}
              <div className="mt-6 space-y-3">
                <h3 className="text-sm font-bold text-white">Tiered Warehouse Master Records</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {sampleMultiTierWarehouses.map((wh) => (
                    <div key={wh.id} className="bg-slate-950 border border-slate-800 p-5 rounded-2xl flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-start">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/30">
                            {wh.tier} DEPOT
                          </span>
                          <span className="text-xs font-mono text-slate-400">{wh.city}</span>
                        </div>
                        <h4 className="font-bold text-sm text-white mt-2">{wh.name}</h4>
                        <p className="text-xs text-slate-400">Manager: {wh.managerName}</p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-800 space-y-2 text-xs">
                        <div className="flex justify-between">
                          <span className="text-slate-500">Utilization</span>
                          <strong className="text-emerald-400">{wh.utilizationPct}% ({wh.totalCapacitySqFt} sq ft)</strong>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Inventory Valuation</span>
                          <strong className="text-amber-400">₹{(wh.inventoryValuationInr / 100000).toFixed(1)}L</strong>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* LIVE LOGISTICS SHIPMENTS (AWB TRACKING) */}
              <div className="mt-6">
                <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                  <Truck className="w-4 h-4 text-amber-400" />
                  National Live Logistics Tracking (AWB Telemetry)
                </h3>
                <div className="space-y-2">
                  {sampleNationalShipments.map((s) => (
                    <div key={s.id} className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between text-xs gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-amber-400 font-bold">{s.trackingNumberAwb}</span>
                          <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded">
                            {s.transporterName}
                          </span>
                        </div>
                        <h5 className="font-bold text-white mt-1">{s.itemsSummary}</h5>
                        <p className="text-slate-400 text-[11px]">{s.originWarehouse} → {s.destinationNode}</p>
                      </div>

                      <div className="text-right shrink-0">
                        <span className={`text-[10px] font-bold px-2.5 py-1 rounded-lg ${
                          s.shipmentStatus === "DELIVERED" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30" : "bg-amber-500/10 text-amber-400 border border-amber-500/30"
                        }`}>
                          {s.shipmentStatus}
                        </span>
                        <div className="text-[11px] text-slate-500 mt-1">ETA: {s.estimatedDeliveryDate}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 9: NATIONAL INSTALLATION NETWORK & TECHNICIAN QA */}
        {/* ========================================================= */}
        {activeTab === "INSTALLATION_QA_TECH" && (
          <div className="space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <div className="pb-4 border-b border-slate-800">
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <Zap className="w-5 h-5 text-amber-400" />
                  National Installation Quality Assurance & Mobile Technician Terminal
                </h2>
                <p className="text-xs text-slate-400">
                  8-point commissioning protocol, equipment serial number scanning, earthing resistance validation, and customer signoff.
                </p>
              </div>

              <div className="mt-6 space-y-4">
                {sampleTechnicianJobs.map((job) => (
                  <div key={job.id} className="bg-slate-950 border border-slate-800 p-5 rounded-2xl space-y-4">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs text-amber-400 font-bold">{job.jobCode}</span>
                          <span className="text-xs bg-slate-800 text-slate-200 px-2 py-0.5 rounded font-bold">
                            {job.systemCapacityKw} kW Plant
                          </span>
                        </div>
                        <h4 className="font-bold text-base text-white mt-1">{job.projectTitle}</h4>
                        <p className="text-xs text-slate-400">{job.customerName} • {job.siteAddress}</p>
                      </div>

                      <span className={`text-xs font-bold px-3 py-1 rounded-lg shrink-0 ${
                        job.installationStatus === "STRUCTURE_ERECTED" ? "bg-amber-500/10 text-amber-400 border border-amber-500/30" : "bg-blue-500/10 text-blue-400 border border-blue-500/30"
                      }`}>
                        STATUS: {job.installationStatus}
                      </span>
                    </div>

                    {/* TECHNICIAN QA CHECKLIST DATA */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-slate-900/60 p-4 rounded-xl border border-slate-800">
                      <div>
                        <span className="text-slate-500">Lead Certified Engineer</span>
                        <div className="font-bold text-white mt-0.5">{job.technicianName}</div>
                      </div>
                      <div>
                        <span className="text-slate-500">BOM Checklist & Photos</span>
                        <div className="font-bold text-emerald-400 mt-0.5">
                          {job.bomChecklistCompleted ? "✓ Passed 8-Point QA" : "Pending Inspection"} ({job.photosUploadedCount} Photos)
                        </div>
                      </div>
                      <div>
                        <span className="text-slate-500">Equipment Serials Scanned</span>
                        <div className="font-bold text-purple-400 mt-0.5">{job.serialNumbersLogged.length} Barcodes Verified</div>
                      </div>
                    </div>

                    {job.serialNumbersLogged.length > 0 && (
                      <div className="space-y-1.5 text-xs">
                        <span className="text-slate-400 font-semibold">Scanned Hardware Serialization (Traceability Registry):</span>
                        {job.serialNumbersLogged.map((s, i) => (
                          <div key={i} className="flex justify-between p-2 bg-slate-900 rounded-lg text-xs font-mono">
                            <span className="text-white">{s.component}</span>
                            <span className="text-amber-400 font-bold">{s.serialNumber} ({s.warrantyMonths / 12} Yrs Warranty)</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 10: B2B ENERGY SOLUTIONS & SOLAR CAPACITY CONTROL */}
        {/* ========================================================= */}
        {activeTab === "B2B_SOLAR_CAPACITY" && (
          <div className="space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <div className="pb-4 border-b border-slate-800">
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-amber-400" />
                  National Solar Capacity Control Tower & Renewable Projects CRM
                </h2>
                <p className="text-xs text-slate-400">
                  Track multi-megawatt commercial rooftop, ground-mount, BESS, and Open Access PPA energy contracts.
                </p>
              </div>

              {/* CAPACITY PIPELINE BY STATE */}
              <div className="mt-6">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-3">
                  Solar Capacity Pipeline Breakdown by State (MW)
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs font-mono">
                    <thead className="bg-slate-950 text-slate-400 font-sans border-b border-slate-800">
                      <tr>
                        <th className="p-3">State</th>
                        <th className="p-3">Pipeline MW</th>
                        <th className="p-3">Quoted MW</th>
                        <th className="p-3">Ordered MW</th>
                        <th className="p-3">Under Installation</th>
                        <th className="p-3">Commissioned MW</th>
                        <th className="p-3">Active AMC MW</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {sampleSolarCapacityMetrics.map((c, i) => (
                        <tr key={i} className="hover:bg-slate-800/40">
                          <td className="p-3 font-sans font-bold text-white">{c.stateName}</td>
                          <td className="p-3 text-amber-400 font-bold">{c.pipelineMw} MW</td>
                          <td className="p-3 text-slate-300">{c.quotedMw} MW</td>
                          <td className="p-3 text-white">{c.orderedMw} MW</td>
                          <td className="p-3 text-purple-400 font-bold">{c.installationMw} MW</td>
                          <td className="p-3 text-emerald-400 font-bold">{c.commissionedMw} MW</td>
                          <td className="p-3 text-cyan-400">{c.amcActiveMw} MW</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* RENEWABLE PROJECTS DATABASE */}
              <div className="mt-8">
                <h3 className="text-sm font-bold text-white mb-3">Enterprise & PPA Projects Master Database</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {sampleRenewableProjects.map((p) => (
                    <div key={p.id} className="bg-slate-950 border border-slate-800 p-5 rounded-2xl space-y-3">
                      <div className="flex justify-between items-start">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-500/10 text-purple-300 border border-purple-500/30">
                          {p.projectType}
                        </span>
                        <span className="text-xs font-bold text-amber-400">{p.capacityMw} MW</span>
                      </div>
                      <h4 className="font-bold text-sm text-white">{p.projectName}</h4>
                      <p className="text-xs text-slate-400">Offtaker: <strong className="text-slate-200">{p.ppaOfftakerName}</strong> ({p.ppaTermYears} Yrs @ ₹{p.tariffPerKwhInr}/kWh)</p>

                      <div className="pt-3 border-t border-slate-800 flex justify-between text-xs">
                        <span className="text-slate-500">Stage:</span>
                        <strong className="text-emerald-400">{p.developmentStage}</strong>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 11: REVENUE RECONCILIATION & PROFIT SHARE */}
        {/* ========================================================= */}
        {activeTab === "FINANCE_RECONCILIATION" && (
          <div className="space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <div className="pb-4 border-b border-slate-800">
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-amber-400" />
                  National Revenue Reconciliation & 20% Net Profit Share Ledger
                </h2>
                <p className="text-xs text-slate-400">
                  Lead → Customer → Quotation → Order → Payment → Invoice → GST → Net Profit → 20% Franchise Share.
                </p>
              </div>

              <div className="mt-6 space-y-4">
                {sampleRevenueReconciliation.map((rec) => (
                  <div key={rec.id} className="bg-slate-950 border border-slate-800 p-5 rounded-2xl space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs text-amber-400 font-bold">{rec.orderId}</span>
                          <span className="text-xs bg-slate-800 text-slate-300 px-2 py-0.5 rounded">
                            {rec.systemCapacityKw} kW Plant
                          </span>
                        </div>
                        <h4 className="font-bold text-base text-white mt-1">{rec.customerName}</h4>
                        <p className="text-xs text-slate-400">Originating Franchise: <strong className="text-slate-200">{rec.franchiseName}</strong></p>
                      </div>

                      <div className="text-right">
                        <span className={`text-[10px] font-bold px-2.5 py-1 rounded-lg ${
                          rec.franchiseCommissionPaidStatus === "PAID" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30" : "bg-amber-500/10 text-amber-400 border border-amber-500/30"
                        }`}>
                          COMMISSION: {rec.franchiseCommissionPaidStatus}
                        </span>
                        <div className="text-xs text-slate-500 font-mono mt-1">Ref: {rec.paymentReference}</div>
                      </div>
                    </div>

                    {/* FINANCIAL TRACEABILITY LEDGER */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2 text-xs">
                      <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                        <span className="text-slate-500">Gross Order</span>
                        <div className="font-bold text-white mt-0.5">₹{rec.grossOrderValueInr.toLocaleString("en-IN")}</div>
                      </div>
                      <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                        <span className="text-slate-500">GST (18%)</span>
                        <div className="font-bold text-slate-300 mt-0.5">₹{rec.gst18PctInr.toLocaleString("en-IN")}</div>
                      </div>
                      <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                        <span className="text-slate-500">COGS (Hardware)</span>
                        <div className="font-bold text-slate-300 mt-0.5">₹{rec.costOfGoodsSoldInr.toLocaleString("en-IN")}</div>
                      </div>
                      <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                        <span className="text-slate-500">Gross Margin</span>
                        <div className="font-bold text-amber-400 mt-0.5">₹{rec.grossMarginInr.toLocaleString("en-IN")}</div>
                      </div>
                      <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                        <span className="text-slate-500">Net Profit</span>
                        <div className="font-bold text-emerald-400 mt-0.5">₹{rec.netProfitInr.toLocaleString("en-IN")}</div>
                      </div>
                      <div className="bg-amber-500/10 p-3 rounded-xl border border-amber-500/30">
                        <span className="text-amber-300 font-bold">20% Partner Share</span>
                        <div className="font-bold text-amber-400 text-sm mt-0.5">₹{rec.franchise20PctProfitShareInr.toLocaleString("en-IN")}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 12: NATIONAL AI COMMAND & EXECUTIVE QUERY */}
        {/* ========================================================= */}
        {activeTab === "NATIONAL_AI_BI" && (
          <div className="space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <div className="pb-4 border-b border-slate-800">
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <Cpu className="w-5 h-5 text-amber-400" />
                  National Executive AI Command Center & Natural Language Analytics
                </h2>
                <p className="text-xs text-slate-400">
                  Ask executive questions answered strictly from verified real-time enterprise database truth.
                </p>
              </div>

              {/* QUICK PROMPT CHIPS */}
              <div className="mt-4 flex flex-wrap gap-2">
                {sampleNationalAIQueries.map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setAiQuestion(item.query);
                    }}
                    className="text-xs bg-slate-950 border border-slate-800 hover:border-amber-500 text-slate-300 hover:text-white px-3 py-1.5 rounded-lg transition-all"
                  >
                    "{item.query}"
                  </button>
                ))}
              </div>

              {/* CONVERSATION HISTORY */}
              <div className="mt-4 space-y-3 max-h-[380px] overflow-y-auto pr-2">
                {aiConversation.map((chat, idx) => (
                  <div key={idx} className="space-y-2">
                    <div className="flex items-start gap-2 justify-end">
                      <div className="bg-amber-500/10 border border-amber-500/30 text-amber-300 p-3 rounded-2xl text-xs max-w-lg">
                        <strong>Q:</strong> {chat.q}
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <div className="w-6 h-6 rounded-lg bg-amber-500 flex items-center justify-center text-slate-950 shrink-0 font-bold text-[10px]">
                        AI
                      </div>
                      <div className="bg-slate-950 border border-slate-800 p-3.5 rounded-2xl text-xs text-slate-200 max-w-2xl space-y-1">
                        <p>{chat.a}</p>
                        <div className="text-[10px] text-slate-500 flex items-center justify-between pt-1">
                          <span>Provenance: VERIFIED_ENTERPRISE_LEDGER</span>
                          <span>{chat.time}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* QUERY INPUT FORM */}
              <form onSubmit={handleAskNationalAI} className="mt-4 flex gap-2">
                <input
                  type="text"
                  value={aiQuestion}
                  onChange={(e) => setAiQuestion(e.target.value)}
                  placeholder="Ask anything (e.g. Which territories have the highest opportunity? Where is stockout risk?)"
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
                />
                <button
                  type="submit"
                  disabled={isAiLoading || !aiQuestion.trim()}
                  className="bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold px-5 py-2.5 rounded-xl text-xs flex items-center gap-1.5 shadow-lg shadow-amber-500/20"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isAiLoading ? "Analyzing..." : "Query AI"}</span>
                </button>
              </form>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 13: SOP CENTER, ACADEMY 2.0 & PLATFORM ECONOMICS */}
        {/* ========================================================= */}
        {activeTab === "SOP_ACADEMY_ECONOMICS" && (
          <div className="space-y-6">
            {/* PLATFORM ECONOMICS DASHBOARD */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <h2 className="text-base font-bold text-white flex items-center gap-2 mb-4">
                <DollarSign className="w-5 h-5 text-emerald-400" />
                Platform Economics & Cloud Cost Control (Monthly Burn Analysis)
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                  <span className="text-slate-400">Total Cloud & AI Cost</span>
                  <div className="text-lg font-bold text-white mt-1">₹{samplePlatformEconomics.totalPlatformCostMtdInr.toLocaleString("en-IN")}</div>
                  <span className="text-[10px] text-slate-500">Firestore, Run, AI & SMS</span>
                </div>
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                  <span className="text-slate-400">Cost / Active Store</span>
                  <div className="text-lg font-bold text-emerald-400 mt-1">₹{samplePlatformEconomics.costPerActiveFranchiseInr.toFixed(2)}</div>
                  <span className="text-[10px] text-emerald-500">High Margin Efficiency</span>
                </div>
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                  <span className="text-slate-400">Cost / Acquired Lead</span>
                  <div className="text-lg font-bold text-amber-400 mt-1">₹{samplePlatformEconomics.costPerAcquiredLeadInr.toFixed(2)}</div>
                  <span className="text-[10px] text-slate-500">&lt; ₹20 CAC Threshold</span>
                </div>
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                  <span className="text-slate-400">Cost / Project Installed</span>
                  <div className="text-lg font-bold text-purple-400 mt-1">₹{samplePlatformEconomics.costPerSolarProjectInr.toFixed(2)}</div>
                  <span className="text-[10px] text-slate-500">Turnkey Digital Ops</span>
                </div>
              </div>
            </div>

            {/* UNITE SOLAR CENTRAL SOP REPOSITORY */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <h2 className="text-base font-bold text-white flex items-center gap-2 mb-4">
                <FileText className="w-5 h-5 text-amber-400" />
                Unite Solar National Standard Operating Procedures (SOP Center)
              </h2>
              <div className="space-y-4">
                {sampleUniteSOPs.map((sop) => (
                  <div key={sop.id} className="bg-slate-950 border border-slate-800 p-5 rounded-2xl space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] font-mono text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/30">
                          {sop.sopCode} • {sop.version}
                        </span>
                        <h4 className="font-bold text-base text-white mt-1.5">{sop.title}</h4>
                        <p className="text-xs text-slate-400">{sop.summary}</p>
                      </div>
                      <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/30">
                        {sop.status}
                      </span>
                    </div>

                    <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800/80 space-y-1.5 text-xs text-slate-300">
                      <span className="font-bold text-white">Execution Steps:</span>
                      {sop.keySteps.map((st, i) => (
                        <div key={i} className="text-slate-300">{st}</div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
