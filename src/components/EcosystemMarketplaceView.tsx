import React, { useState } from "react";
import {
  MapPin,
  ShoppingBag,
  CreditCard,
  Rocket,
  FileCheck,
  CheckCircle2,
  AlertTriangle,
  Building2,
  Sun,
  Zap,
  TrendingUp,
  Search,
  Filter,
  Download,
  Share2,
  Eye,
  Send,
  Sparkles,
  Layers,
  ChevronRight,
  ShieldCheck,
  Cpu,
  Clock
} from "lucide-react";
import {
  NationalMapMarker,
  EnergyMarketplaceListingItem,
  CustomerFinancingProgram,
  StoreLaunchDossier,
  ESignatureTransaction,
  IntegrationStatusType
} from "../types";
import {
  sampleNationalMapMarkers,
  sampleMarketplaceListings,
  sampleFinancingPrograms,
  sampleStoreLaunchDossiers,
  sampleESignatureTransactions,
} from "../data/phase4Data";

interface EcosystemMarketplaceViewProps {
  onNavigateView?: (view: any) => void;
}

export const EcosystemMarketplaceView: React.FC<EcosystemMarketplaceViewProps> = ({ onNavigateView }) => {
  const [activeTab, setActiveTab] = useState<"maps" | "marketplace" | "financing" | "launch" | "esign">("maps");
  const [mapMarkers] = useState<NationalMapMarker[]>(sampleNationalMapMarkers);
  const [selectedState, setSelectedState] = useState<string>("ALL");
  const [selectedMarkerType, setSelectedMarkerType] = useState<string>("ALL");
  const [selectedMarker, setSelectedMarker] = useState<NationalMapMarker | null>(sampleNationalMapMarkers[0]);
  const [marketplaceListings, setMarketplaceListings] = useState<EnergyMarketplaceListingItem[]>(sampleMarketplaceListings);
  const [financingPrograms] = useState<CustomerFinancingProgram[]>(sampleFinancingPrograms);
  const [launchDossiers, setLaunchDossiers] = useState<StoreLaunchDossier[]>(sampleStoreLaunchDossiers);
  const [selectedDossier, setSelectedDossier] = useState<StoreLaunchDossier>(sampleStoreLaunchDossiers[0]);
  const [eSignTx] = useState<ESignatureTransaction[]>(sampleESignatureTransactions);
  const [showEoiModal, setShowEoiModal] = useState<EnergyMarketplaceListingItem | null>(null);
  const [showToast, setShowToast] = useState<string | null>(null);

  // EOI Form State
  const [eoiForm, setEoiForm] = useState({
    partnerName: "Rajendra Sharma",
    partnerMobile: "+91 98290 12345",
    proposalDetails: "",
  });

  const triggerToast = (msg: string) => {
    setShowToast(msg);
    setTimeout(() => setShowToast(null), 4000);
  };

  const handleToggleLaunchTask = (stepNumber: number) => {
    const updatedTasks = selectedDossier.tasks.map((t) => {
      if (t.stepNumber === stepNumber) {
        return {
          ...t,
          isCompleted: !t.isCompleted,
          completedDate: !t.isCompleted ? new Date().toISOString().split("T")[0] : undefined,
        };
      }
      return t;
    });

    const completedCount = updatedTasks.filter((t) => t.isCompleted).length;
    const score = Math.round((completedCount / updatedTasks.length) * 100);

    const updatedDossier: StoreLaunchDossier = {
      ...selectedDossier,
      tasks: updatedTasks,
      launchScorePct: score,
      isStoreLive: score === 100,
    };

    setSelectedDossier(updatedDossier);
    setLaunchDossiers(launchDossiers.map((d) => (d.franchiseId === updatedDossier.franchiseId ? updatedDossier : d)));
    triggerToast(`Updated step ${stepNumber}. Current Store Launch Score: ${score}%`);
  };

  const handleEoiSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!showEoiModal) return;

    setMarketplaceListings(
      marketplaceListings.map((m) =>
        m.id === showEoiModal.id ? { ...m, eoiSubmissionsCount: m.eoiSubmissionsCount + 1 } : m
      )
    );
    setShowEoiModal(null);
    setEoiForm({ partnerName: "Rajendra Sharma", partnerMobile: "+91 98290 12345", proposalDetails: "" });
    triggerToast("Expression of Interest (EOI) Submitted to Corporate EPC Desk!");
  };

  const filteredMarkers = mapMarkers.filter((m) => {
    const matchState = selectedState === "ALL" || m.state === selectedState;
    const matchType = selectedMarkerType === "ALL" || m.type === selectedMarkerType;
    return matchState && matchType;
  });

  // Realistic Integration Statuses
  const integrationStatuses: { name: string; status: IntegrationStatusType; details: string }[] = [
    { name: "Aadhaar eSign (NSDL / CDSL Gateway)", status: "CONFIGURED", details: "Awaiting production HSM certificate upload" },
    { name: "DigiLocker Verification API", status: "CONNECTED", details: "Active for Customer & Franchise KYC verification" },
    { name: "Razorpay / UPI Payment Gateway", status: "CONNECTED", details: "Real-time GST settlement enabled" },
    { name: "DISCOM Net-Meter Portal Sync", status: "SANDBOX", details: "Testing JVVNL / MSEDCL K-Number verification" },
    { name: "Tally Prime ERP Connector", status: "CONNECTED", details: "Double-entry XML voucher sync operational" },
    { name: "Solar Inverter IoT Cloud Hub", status: "CONNECTED", details: "MQTT Telemetry stream active for Godrej/Growatt" },
  ];

  return (
    <div id="unite-ecosystem-marketplace-container" className="min-h-screen bg-slate-950 text-slate-100 pb-20">
      {/* Toast Notification */}
      {showToast && (
        <div className="fixed top-6 right-6 z-50 bg-emerald-600 text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 border border-emerald-400 animate-bounce">
          <CheckCircle2 className="w-5 h-5" />
          <span className="font-semibold text-sm">{showToast}</span>
        </div>
      )}

      {/* Header */}
      <header className="sticky top-0 z-40 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-4 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 font-bold shadow-inner">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-base text-white tracking-wide">National Energy Ecosystem & Marketplace</h1>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 bg-amber-500/10 text-amber-400 border border-amber-500/30 rounded-full">
                  Phase 4 National Grid
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Interactive Maps • Energy Marketplace • Clean Financing • Store Launch Center • E-Sign Hub
              </p>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="max-w-6xl mx-auto flex items-center gap-1 mt-3 overflow-x-auto no-scrollbar border-t border-slate-800/60 pt-2">
          {[
            { id: "maps", label: "National Geographic Map", icon: MapPin },
            { id: "marketplace", label: `Energy Marketplace (${marketplaceListings.length})`, icon: ShoppingBag },
            { id: "financing", label: "Green Customer Financing", icon: CreditCard },
            { id: "launch", label: "Store Launch Center (10-Step)", icon: Rocket },
            { id: "esign", label: "Digital Docs & E-Sign Hub", icon: FileCheck },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`ecosystem-tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg whitespace-nowrap transition-all ${
                  isActive
                    ? "bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/20"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        {/* ===================== TAB 1: NATIONAL INTERACTIVE MAPS ===================== */}
        {activeTab === "maps" && (
          <div className="space-y-6">
            {/* Filter Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900 border border-slate-800 p-4 rounded-xl">
              <div>
                <h2 className="text-sm font-bold text-white">National Multi-Layer Map Telemetry</h2>
                <p className="text-xs text-slate-400">Central Warehouses, Regional Hubs, Franchise Stores & Active Solar Projects.</p>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <select
                  value={selectedState}
                  onChange={(e) => setSelectedState(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-white focus:outline-none focus:border-amber-500"
                >
                  <option value="ALL">All States (India)</option>
                  <option value="Rajasthan">Rajasthan</option>
                  <option value="Maharashtra">Maharashtra</option>
                  <option value="Gujarat">Gujarat</option>
                  <option value="Madhya Pradesh">Madhya Pradesh</option>
                </select>

                <select
                  value={selectedMarkerType}
                  onChange={(e) => setSelectedMarkerType(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-white focus:outline-none focus:border-amber-500"
                >
                  <option value="ALL">All Infrastructure Types</option>
                  <option value="CENTRAL_WAREHOUSE">Central Warehouses</option>
                  <option value="REGIONAL_DEPOT">Regional Depots</option>
                  <option value="FRANCHISE_STORE">Franchise Stores</option>
                  <option value="SOLAR_PROJECT">Solar Projects</option>
                  <option value="HIGH_DENSITY_LEAD_ZONE">Unserved Lead Corridors</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Interactive Vector Map Simulation Canvas */}
              <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-2xl p-6 relative overflow-hidden shadow-2xl min-h-[420px] flex flex-col justify-between">
                {/* Visual Grid Background */}
                <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(#f59e0b_1px,transparent_1px)] [background-size:16px_16px]"></div>

                <div className="relative z-10 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
                    <span className="text-xs font-bold text-white uppercase tracking-wider">
                      Live Grid Map • {filteredMarkers.length} Nodes Active
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-[11px] text-slate-400">
                    <span className="flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span> Depot / Hub
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-full bg-blue-400"></span> Store
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span> Project
                    </span>
                  </div>
                </div>

                {/* Simulated India Map Layout with Interactive Pins */}
                <div className="relative z-10 my-8 h-64 bg-slate-950/60 rounded-xl border border-slate-800/80 p-4 relative flex items-center justify-center">
                  <div className="text-center space-y-1">
                    <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">India National Grid</div>
                    <p className="text-[11px] text-slate-500">Rajasthan • Maharashtra • Gujarat • MP • Karnataka Corridor</p>
                  </div>

                  {/* Marker Pins */}
                  {filteredMarkers.map((marker, idx) => {
                    const isSelected = selectedMarker?.id === marker.id;
                    const colors = {
                      CENTRAL_WAREHOUSE: "bg-amber-500 text-slate-950 border-amber-300",
                      REGIONAL_DEPOT: "bg-amber-600 text-white border-amber-400",
                      FRANCHISE_STORE: "bg-blue-500 text-white border-blue-300",
                      SOLAR_PROJECT: "bg-emerald-500 text-white border-emerald-300",
                      HIGH_DENSITY_LEAD_ZONE: "bg-purple-500 text-white border-purple-300",
                    }[marker.type];

                    // Fixed coordinate simulation offsets
                    const positions = [
                      { top: "35%", left: "42%" },
                      { top: "65%", left: "40%" },
                      { top: "32%", left: "45%" },
                      { top: "68%", left: "43%" },
                      { top: "28%", left: "47%" },
                      { top: "24%", left: "44%" },
                      { top: "40%", left: "35%" },
                    ];
                    const pos = positions[idx % positions.length];

                    return (
                      <button
                        key={marker.id}
                        onClick={() => setSelectedMarker(marker)}
                        style={{ top: pos.top, left: pos.left }}
                        className={`absolute -translate-x-1/2 -translate-y-1/2 p-1.5 rounded-full border-2 shadow-xl transition-all duration-300 ${colors} ${
                          isSelected ? "scale-125 ring-4 ring-amber-500/40 z-30" : "hover:scale-110 z-20"
                        }`}
                        title={marker.title}
                      >
                        {marker.type === "CENTRAL_WAREHOUSE" && <Building2 className="w-3.5 h-3.5" />}
                        {marker.type === "REGIONAL_DEPOT" && <Building2 className="w-3.5 h-3.5" />}
                        {marker.type === "FRANCHISE_STORE" && <ShoppingBag className="w-3.5 h-3.5" />}
                        {marker.type === "SOLAR_PROJECT" && <Sun className="w-3.5 h-3.5" />}
                        {marker.type === "HIGH_DENSITY_LEAD_ZONE" && <Zap className="w-3.5 h-3.5" />}
                      </button>
                    );
                  })}
                </div>

                <div className="relative z-10 text-xs text-slate-400 flex items-center justify-between border-t border-slate-800/80 pt-3">
                  <span>GIS Coordinate Projection: WGS84 Datum</span>
                  <span className="text-amber-400 font-mono">100% Franchise Boundary Isolation</span>
                </div>
              </div>

              {/* Selected Node Details */}
              <div className="lg:col-span-4">
                {selectedMarker ? (
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl">
                    <div className="flex items-start justify-between border-b border-slate-800 pb-3">
                      <div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/30">
                          {selectedMarker.type.replace(/_/g, " ")}
                        </span>
                        <h3 className="font-bold text-sm text-white mt-1.5 leading-snug">{selectedMarker.title}</h3>
                        <p className="text-xs text-slate-400 mt-0.5">{selectedMarker.city}, {selectedMarker.state}</p>
                      </div>
                    </div>

                    <div className="space-y-2 text-xs">
                      {selectedMarker.capacityKw && (
                        <div className="flex justify-between py-1 bg-slate-950 px-3 rounded-lg border border-slate-800">
                          <span className="text-slate-400">Operating Capacity:</span>
                          <span className="font-bold text-white">{selectedMarker.capacityKw} kW</span>
                        </div>
                      )}
                      {selectedMarker.revenueInr && (
                        <div className="flex justify-between py-1 bg-slate-950 px-3 rounded-lg border border-slate-800">
                          <span className="text-slate-400">Total Territory Revenue:</span>
                          <span className="font-bold text-emerald-400">₹{(selectedMarker.revenueInr / 100000).toFixed(1)}L</span>
                        </div>
                      )}
                      <div className="flex justify-between py-1 bg-slate-950 px-3 rounded-lg border border-slate-800">
                        <span className="text-slate-400">Grid Status:</span>
                        <span className="font-bold text-emerald-400">{selectedMarker.status}</span>
                      </div>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/60 p-3 rounded-lg border border-slate-800/80">
                      {selectedMarker.details}
                    </p>

                    {selectedMarker.phone && (
                      <button
                        onClick={() => triggerToast(`Contacting ${selectedMarker.title} at ${selectedMarker.phone}...`)}
                        className="w-full py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg transition-all shadow-md shadow-amber-500/20"
                      >
                        Contact Location ({selectedMarker.phone})
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-10 text-center text-slate-500">
                    Click a map pin to inspect telemetry.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ===================== TAB 2: ENERGY MARKETPLACE ===================== */}
        {activeTab === "marketplace" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-white">Unite Energy & Renewable Marketplace</h2>
                <p className="text-xs text-slate-400">B2B EPC Opportunities, OEM Equipment Batches, BESS Storage & O&M Contracts.</p>
              </div>
              <button
                onClick={() => triggerToast("Opened B2B Energy Listing Submission Form...")}
                className="px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg transition-all flex items-center gap-1.5 shadow-md shadow-amber-500/20 self-start sm:self-auto"
              >
                <ShoppingBag className="w-4 h-4" />
                Publish Commercial Listing
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {marketplaceListings.map((item) => (
                <div key={item.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between border-b border-slate-800 pb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/30">
                            {item.category.replace(/_/g, " ")}
                          </span>
                          <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded font-bold">
                            {item.commercialModel}
                          </span>
                        </div>
                        <h4 className="font-bold text-sm text-white mt-1.5 leading-snug">{item.title}</h4>
                        <p className="text-xs text-slate-400 mt-0.5">{item.locationDistrict}, {item.locationState}</p>
                      </div>
                      <div className="text-right">
                        <span className="text-[11px] text-slate-400">Capacity</span>
                        <div className="text-base font-bold text-amber-400">{item.capacityMetric}</div>
                      </div>
                    </div>

                    <p className="text-xs text-slate-300 mt-3 leading-relaxed bg-slate-950 p-3 rounded-xl border border-slate-800">
                      {item.description}
                    </p>

                    <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                      <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                        <span className="text-slate-500">Estimated Value:</span>
                        <div className="font-bold text-white mt-0.5">₹{(item.estimatedValueInr / 100000).toFixed(2)}L</div>
                      </div>
                      <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                        <span className="text-slate-500">Publisher:</span>
                        <div className="font-semibold text-slate-200 mt-0.5 truncate">{item.publisherName}</div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400">
                      {item.eoiSubmissionsCount} EOIs Submitted
                    </span>
                    <button
                      onClick={() => setShowEoiModal(item)}
                      className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg transition-all flex items-center gap-1.5 shadow-md shadow-amber-500/20"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Submit Partner EOI
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===================== TAB 3: CUSTOMER FINANCING MARKETPLACE ===================== */}
        {activeTab === "financing" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-white">Green Solar Financing Programs</h2>
                <p className="text-xs text-slate-400">Concessional PSU and private bank solar loans with PM Surya Ghar subsidy integration.</p>
              </div>
              <span className="text-xs text-amber-400 bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/30">
                Indicative Terms (Subject to Bank Credit Approval)
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {financingPrograms.map((fin) => (
                <div key={fin.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl flex flex-col justify-between">
                  <div>
                    <div className="border-b border-slate-800 pb-3">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                        {fin.supportedCustomerTypes.join(" / ")}
                      </span>
                      <h4 className="font-bold text-sm text-white mt-1.5">{fin.loanProgramName}</h4>
                      <p className="text-xs text-slate-400 mt-0.5">{fin.financialPartner}</p>
                    </div>

                    <div className="space-y-2 text-xs my-3 bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                      <div className="flex justify-between text-slate-400">
                        <span>Interest Rate:</span>
                        <span className="font-bold text-emerald-400">{fin.interestRateAnnualPct}</span>
                      </div>
                      <div className="flex justify-between text-slate-400">
                        <span>Max Tenure:</span>
                        <span className="font-semibold text-white">{fin.tenureMonthsMax} Months ({Math.round(fin.tenureMonthsMax / 12)} Years)</span>
                      </div>
                      <div className="flex justify-between text-slate-400">
                        <span>Financing Coverage:</span>
                        <span className="font-semibold text-white">Up to {fin.maxFinancingPct}%</span>
                      </div>
                      <div className="flex justify-between text-slate-400">
                        <span>Indicative EMI:</span>
                        <span className="font-bold text-amber-400">₹{fin.indicativeEmiPerLakh} / Lakh / mo</span>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[11px] font-bold text-slate-400">Required KYC & Documents:</span>
                      <ul className="text-[11px] text-slate-300 space-y-1 list-disc pl-4">
                        {fin.requiredDocuments.map((doc, i) => (
                          <li key={i}>{doc}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <button
                    onClick={() => triggerToast(`Loan eligibility application initiated for ${fin.loanProgramName}!`)}
                    className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-amber-400 font-bold text-xs rounded-lg transition-all border border-amber-500/30 flex items-center justify-center gap-1.5"
                  >
                    <CreditCard className="w-3.5 h-3.5" />
                    Apply for Customer Loan
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===================== TAB 4: STORE LAUNCH CENTER (10-STEP) ===================== */}
        {activeTab === "launch" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-white">Digital Store Launch & Onboarding Center</h2>
                <p className="text-xs text-slate-400">10-Point Readiness & Verification Protocol for new Franchise Experience Centers.</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">Select Store:</span>
                <select
                  value={selectedDossier.franchiseId}
                  onChange={(e) => {
                    const d = launchDossiers.find((x) => x.franchiseId === e.target.value);
                    if (d) setSelectedDossier(d);
                  }}
                  className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500"
                >
                  {launchDossiers.map((d) => (
                    <option key={d.franchiseId} value={d.franchiseId}>
                      {d.storeName} ({d.launchScorePct}%)
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Launch Scorecard Header */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-1 text-center md:text-left">
                <div className="flex items-center gap-2 justify-center md:justify-start">
                  <h3 className="text-base font-bold text-white">{selectedDossier.storeName}</h3>
                  {selectedDossier.isStoreLive ? (
                    <span className="text-[10px] font-bold px-2.5 py-0.5 bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 rounded-full">
                      STORE LIVE ON NATIONAL GRID
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold px-2.5 py-0.5 bg-amber-500/20 text-amber-400 border border-amber-500/40 rounded-full">
                      LAUNCH IN PROGRESS ({selectedDossier.launchScorePct}%)
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-400">
                  Partner: <strong className="text-slate-200">{selectedDossier.partnerName}</strong> • {selectedDossier.city}, {selectedDossier.state}
                </p>
              </div>

              {/* Progress Ring / Bar */}
              <div className="w-full md:w-64 space-y-1.5">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-slate-400">Store Launch Score</span>
                  <span className="text-amber-400">{selectedDossier.launchScorePct}%</span>
                </div>
                <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      selectedDossier.launchScorePct === 100
                        ? "bg-emerald-400"
                        : "bg-gradient-to-r from-amber-500 to-amber-300"
                    }`}
                    style={{ width: `${selectedDossier.launchScorePct}%` }}
                  ></div>
                </div>
                <div className="text-[10px] text-slate-500 text-right">
                  {selectedDossier.tasks.filter((t) => t.isCompleted).length} / 10 Milestones Verified
                </div>
              </div>
            </div>

            {/* 10-Step Interactive Checklist */}
            <div className="space-y-3">
              {selectedDossier.tasks.map((task) => (
                <div
                  key={task.id}
                  onClick={() => handleToggleLaunchTask(task.stepNumber)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-4 ${
                    task.isCompleted
                      ? "bg-slate-900/90 border-emerald-500/40 shadow-sm"
                      : "bg-slate-900/40 border-slate-800 hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs ${
                        task.isCompleted
                          ? "bg-emerald-500 text-slate-950"
                          : "bg-slate-800 text-slate-400 border border-slate-700"
                      }`}
                    >
                      {task.isCompleted ? <CheckCircle2 className="w-4 h-4" /> : task.stepNumber}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-sm text-white">{task.title}</h4>
                        <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded">
                          {task.category}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">{task.description}</p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    {task.isCompleted ? (
                      <span className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                      </span>
                    ) : (
                      <span className="text-[11px] text-slate-500 hover:text-amber-400 font-medium">
                        Click to Verify
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===================== TAB 5: DIGITAL DOCUMENTS & E-SIGN HUB ===================== */}
        {activeTab === "esign" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-white">Digital Documents, Contracts & E-Sign Hub</h2>
                <p className="text-xs text-slate-400">Legally binding Aadhaar eSign, DigiLocker KYC, and integration health monitors.</p>
              </div>
            </div>

            {/* Integration Statuses */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl">
              <h3 className="font-bold text-sm text-white flex items-center gap-2">
                <Cpu className="w-4 h-4 text-amber-400" />
                Integration Layer Telemetry & Health
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {integrationStatuses.map((int, i) => {
                  const colors = {
                    CONNECTED: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
                    SANDBOX: "bg-blue-500/10 text-blue-400 border-blue-500/30",
                    CONFIGURED: "bg-amber-500/10 text-amber-400 border-amber-500/30",
                    NOT_CONNECTED: "bg-slate-800 text-slate-400 border-slate-700",
                    ERROR: "bg-red-500/10 text-red-400 border-red-500/30",
                    DISABLED: "bg-slate-900 text-slate-500 border-slate-800",
                  }[int.status];

                  return (
                    <div key={i} className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-white truncate max-w-[150px]">{int.name}</span>
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded border ${colors}`}>
                          {int.status}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400">{int.details}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* E-Signature Transactions Table */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
              <div className="px-5 py-4 border-b border-slate-800 font-bold text-sm text-white">
                Recent E-Signature Transactions & Cryptographic Audit Trails
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-950 text-slate-400 border-b border-slate-800 font-medium">
                    <tr>
                      <th className="px-4 py-3">Document Title</th>
                      <th className="px-4 py-3">Signer Name</th>
                      <th className="px-4 py-3">Provider</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Audit Hash</th>
                      <th className="px-4 py-3">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-mono">
                    {eSignTx.map((tx) => (
                      <tr key={tx.id}>
                        <td className="px-4 py-3 font-sans">
                          <div className="font-bold text-white">{tx.documentTitle}</div>
                          <div className="text-[10px] text-slate-400 font-mono">{tx.documentCategory}</div>
                        </td>
                        <td className="px-4 py-3 font-sans">
                          <div>{tx.signerName}</div>
                          <div className="text-[10px] text-slate-400">{tx.signerMobile}</div>
                        </td>
                        <td className="px-4 py-3 font-sans">{tx.providerName}</td>
                        <td className="px-4 py-3 font-sans">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                              tx.status === "SIGNED"
                                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30"
                                : "bg-amber-500/10 text-amber-400 border border-amber-500/30"
                            }`}
                          >
                            {tx.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-400 truncate max-w-[120px]">{tx.auditTrailHash}</td>
                        <td className="px-4 py-3 font-sans">
                          <button
                            onClick={() => triggerToast(`Verified cryptographic hash for ${tx.id} on DigiLocker register!`)}
                            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-[11px]"
                          >
                            Verify Audit
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ===================== MODAL: SUBMIT EOI ===================== */}
      {showEoiModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Send className="w-5 h-5 text-amber-400" />
                Submit Expression of Interest (EOI)
              </h3>
              <button
                onClick={() => setShowEoiModal(null)}
                className="text-slate-400 hover:text-white text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-xs">
              <div className="font-bold text-white">{showEoiModal.title}</div>
              <div className="text-amber-400 mt-0.5">Capacity: {showEoiModal.capacityMetric} • Est: ₹{(showEoiModal.estimatedValueInr / 100000).toFixed(1)}L</div>
            </div>

            <form onSubmit={handleEoiSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Franchise Partner Name</label>
                <input
                  type="text"
                  required
                  value={eoiForm.partnerName}
                  onChange={(e) => setEoiForm({ ...eoiForm, partnerName: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Contact Mobile</label>
                <input
                  type="tel"
                  required
                  value={eoiForm.partnerMobile}
                  onChange={(e) => setEoiForm({ ...eoiForm, partnerMobile: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Execution Capability / Quotation Remarks</label>
                <textarea
                  rows={3}
                  value={eoiForm.proposalDetails}
                  onChange={(e) => setEoiForm({ ...eoiForm, proposalDetails: e.target.value })}
                  placeholder="e.g. Ready for immediate mobilization with certified local installation crew..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowEoiModal(null)}
                  className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg shadow-md shadow-amber-500/20"
                >
                  Submit EOI to HQ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
