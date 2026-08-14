import React, { useState } from "react";
import {
  Smartphone,
  Sparkles,
  Plus,
  Send,
  FileText,
  DollarSign,
  TrendingUp,
  Package,
  CheckCircle2,
  Clock,
  ChevronRight,
  Sun,
  ShieldCheck,
  AlertTriangle,
  Award,
  Zap,
  MessageCircle,
  PhoneCall,
  Search,
  Download,
  Share2,
  Calendar,
  Layers,
  ArrowUpRight
} from "lucide-react";
import {
  PartnerLead,
  PartnerQuotationItem,
  PartnerDashboardSummary
} from "../types";
import {
  samplePartnerSummary,
  samplePartnerLeads,
  samplePartnerQuotations,
} from "../data/phase4Data";

interface PartnerAppViewProps {
  onNavigateView?: (view: any) => void;
}

export const PartnerAppView: React.FC<PartnerAppViewProps> = ({ onNavigateView }) => {
  const [activeTab, setActiveTab] = useState<"dashboard" | "leads" | "quotation" | "inventory" | "performance">("dashboard");
  const [summary] = useState<PartnerDashboardSummary>(samplePartnerSummary);
  const [leads, setLeads] = useState<PartnerLead[]>(samplePartnerLeads);
  const [quotations, setQuotations] = useState<PartnerQuotationItem[]>(samplePartnerQuotations);
  const [searchLeadQuery, setSearchLeadQuery] = useState("");
  const [selectedLead, setSelectedLead] = useState<PartnerLead | null>(samplePartnerLeads[0]);
  const [showAddLeadModal, setShowAddLeadModal] = useState(false);
  const [showQuoteModal, setShowQuoteModal] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState<string | null>(null);

  // New Lead Form State
  const [newLeadForm, setNewLeadForm] = useState({
    customerName: "",
    mobile: "",
    city: "Jaipur",
    state: "Rajasthan",
    systemCapacityInterest: "5 kW On-Grid Residential",
    budgetInr: 280000,
    source: "DIRECT_STORE" as const,
  });

  // Quotation Builder State
  const [quoteBuilder, setQuoteBuilder] = useState({
    customerName: "Gopal Agarwal",
    customerMobile: "+91 98290 11234",
    customerAddress: "Plot 42, Vaishali Nagar, Jaipur",
    systemCapacityKw: 5,
    panelModel: "Waaree 550W Mono PERC Bifacial",
    panelQty: 9,
    inverterModel: "Godrej 5kW 3-Phase Smart Inverter",
    inverterQty: 1,
    structureType: "Elevated High-Grade Galvanized GI (1.5m clearance)",
    equipmentCostInr: 215000,
    installationCostInr: 32000,
  });

  const handleCreateLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLeadForm.customerName || !newLeadForm.mobile) return;

    const newLead: PartnerLead = {
      id: `PL-00${leads.length + 1}`,
      customerName: newLeadForm.customerName,
      mobile: newLeadForm.mobile,
      city: newLeadForm.city,
      state: newLeadForm.state,
      source: newLeadForm.source,
      systemCapacityInterest: newLeadForm.systemCapacityInterest,
      budgetInr: Number(newLeadForm.budgetInr),
      stage: "NEW",
      createdDate: new Date().toISOString().split("T")[0],
      lastContactDate: new Date().toISOString().split("T")[0],
      aiRecommendedNextAction: "Newly captured store lead. Recommend sending PM Surya Ghar subsidy brochure and scheduling preliminary rooftop survey.",
      aiSuggestedChannel: "WHATSAPP",
      followUpDueDate: new Date(Date.now() + 86400000).toISOString().split("T")[0],
      assignedExecutive: summary.partnerName,
    };

    setLeads([newLead, ...leads]);
    setSelectedLead(newLead);
    setShowAddLeadModal(false);
    setNewLeadForm({
      customerName: "",
      mobile: "",
      city: "Jaipur",
      state: "Rajasthan",
      systemCapacityInterest: "5 kW On-Grid Residential",
      budgetInr: 280000,
      source: "DIRECT_STORE",
    });
    triggerToast("New Lead Created & AI Next Action Initialized!");
  };

  const handleGenerateQuotation = (e: React.FormEvent) => {
    e.preventDefault();
    const subtotal = quoteBuilder.equipmentCostInr + quoteBuilder.installationCostInr;
    const gst = Math.round(subtotal * 0.18);
    const total = subtotal + gst;
    const subsidy = quoteBuilder.systemCapacityKw <= 2 ? 60000 : quoteBuilder.systemCapacityKw >= 3 ? 78000 : 30000;
    const net = total - subsidy;

    const newQuot: PartnerQuotationItem = {
      id: `QUOT-2026-0${quotations.length + 893}`,
      quotationNumber: `US/RJ/2026/0${quotations.length + 893}`,
      customerName: quoteBuilder.customerName,
      customerMobile: quoteBuilder.customerMobile,
      customerAddress: quoteBuilder.customerAddress,
      systemCapacityKw: quoteBuilder.systemCapacityKw,
      panelModel: quoteBuilder.panelModel,
      panelQty: quoteBuilder.panelQty,
      inverterModel: quoteBuilder.inverterModel,
      inverterQty: quoteBuilder.inverterQty,
      structureType: quoteBuilder.structureType,
      equipmentCostInr: quoteBuilder.equipmentCostInr,
      installationCostInr: quoteBuilder.installationCostInr,
      gst18Inr: gst,
      subtotalInr: total,
      pmSuryaGharSubsidyInr: subsidy,
      netPayableInr: net,
      status: "SENT_TO_CUSTOMER",
      createdDate: new Date().toISOString().split("T")[0],
      validUntil: new Date(Date.now() + 14 * 86400000).toISOString().split("T")[0],
      financingOptionIncluded: true,
    };

    setQuotations([newQuot, ...quotations]);
    setShowQuoteModal(false);
    triggerToast(`PDF Quotation ${newQuot.quotationNumber} Generated & Dispatched via WhatsApp!`);
  };

  const triggerToast = (msg: string) => {
    setShowSuccessToast(msg);
    setTimeout(() => setShowSuccessToast(null), 4000);
  };

  const filteredLeads = leads.filter(
    (l) =>
      l.customerName.toLowerCase().includes(searchLeadQuery.toLowerCase()) ||
      l.mobile.includes(searchLeadQuery) ||
      l.city.toLowerCase().includes(searchLeadQuery.toLowerCase())
  );

  return (
    <div id="unite-partner-app-container" className="min-h-screen bg-slate-950 text-slate-100 pb-20">
      {/* Toast Notification */}
      {showSuccessToast && (
        <div className="fixed top-6 right-6 z-50 bg-emerald-600 text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 border border-emerald-400 animate-bounce">
          <CheckCircle2 className="w-5 h-5" />
          <span className="font-semibold text-sm">{showSuccessToast}</span>
        </div>
      )}

      {/* Mobile-First Header with Platform Switcher */}
      <header className="sticky top-0 z-40 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-4 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 font-bold shadow-inner">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-base text-white tracking-wide">Unite Solar Partner</h1>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 bg-amber-500/10 text-amber-400 border border-amber-500/30 rounded-full">
                  PWA Mobile OS
                </span>
              </div>
              <p className="text-xs text-slate-400 truncate max-w-[220px] sm:max-w-md">
                {summary.storeName} ({summary.partnerName})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              id="partner-quick-new-lead-btn"
              onClick={() => setShowAddLeadModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold rounded-lg transition-all shadow-md shadow-amber-500/20"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Add Lead</span>
            </button>
            <button
              id="partner-quick-new-quote-btn"
              onClick={() => setShowQuoteModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-semibold rounded-lg border border-amber-500/30 transition-all"
            >
              <FileText className="w-4 h-4" />
              <span className="hidden sm:inline">New Quote</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="max-w-6xl mx-auto flex items-center gap-1 mt-3 overflow-x-auto no-scrollbar border-t border-slate-800/60 pt-2">
          {[
            { id: "dashboard", label: "My Business", icon: Sun },
            { id: "leads", label: `Leads (${leads.length})`, icon: MessageCircle },
            { id: "quotation", label: `Quotations (${quotations.length})`, icon: FileText },
            { id: "inventory", label: "My Inventory", icon: Package },
            { id: "performance", label: "Performance", icon: Award },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`partner-tab-${tab.id}`}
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
        {/* ===================== TAB 1: MY BUSINESS DASHBOARD ===================== */}
        {activeTab === "dashboard" && (
          <div className="space-y-6">
            {/* Top KPI Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 relative overflow-hidden shadow-lg">
                <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-1">
                  <span>Total Revenue</span>
                  <DollarSign className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                  ₹{(summary.totalRevenueInr / 100000).toFixed(1)}L
                </div>
                <div className="text-[11px] text-emerald-400 mt-1 flex items-center gap-1 font-medium">
                  <TrendingUp className="w-3 h-3" /> +{summary.targetAchievementPct}% of monthly target
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 relative overflow-hidden shadow-lg">
                <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-1">
                  <span>20% Net Profit Share</span>
                  <Award className="w-4 h-4 text-amber-400" />
                </div>
                <div className="text-xl sm:text-2xl font-bold text-amber-400 tracking-tight">
                  ₹{(summary.earnedProfitShareInr / 100000).toFixed(2)}L
                </div>
                <div className="text-[11px] text-slate-400 mt-1">Accrued & Realized</div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 relative overflow-hidden shadow-lg">
                <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-1">
                  <span>Active Leads / Opps</span>
                  <MessageCircle className="w-4 h-4 text-blue-400" />
                </div>
                <div className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                  {summary.activeLeadsCount}
                </div>
                <div className="text-[11px] text-blue-400 mt-1">{summary.runningProjectsCount} active EPC installations</div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 relative overflow-hidden shadow-lg">
                <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-1">
                  <span>Regional Sales Rank</span>
                  <Zap className="w-4 h-4 text-purple-400" />
                </div>
                <div className="text-xl sm:text-2xl font-bold text-purple-300 tracking-tight">
                  #{summary.nationalSalesRank}
                </div>
                <div className="text-[11px] text-slate-400 mt-1">Top tier among {summary.totalFranchisesInRegion} partners</div>
              </div>
            </div>

            {/* AI Advisor Card: High Priority Next Actions */}
            <div className="bg-gradient-to-r from-amber-500/10 via-slate-900 to-slate-900 border border-amber-500/30 rounded-2xl p-5 shadow-xl">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      Unite Sales AI — Priority Action Queue
                      <span className="text-[10px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full border border-amber-500/30">
                        Advisory Only
                      </span>
                    </h3>
                  </div>
                </div>
                <span className="text-xs text-slate-400">{leads.length} Pending Tasks</span>
              </div>

              <div className="space-y-2.5">
                {leads.slice(0, 2).map((lead) => (
                  <div
                    key={lead.id}
                    className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-xs text-white">{lead.customerName}</span>
                        <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded">
                          {lead.systemCapacityInterest}
                        </span>
                        <span className="text-[10px] text-amber-400 font-mono">₹{(lead.budgetInr / 100000).toFixed(1)}L</span>
                      </div>
                      <p className="text-xs text-slate-300 flex items-start gap-1.5">
                        <span className="text-amber-400 font-bold shrink-0">AI Action:</span>
                        <span>{lead.aiRecommendedNextAction}</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                      {lead.aiSuggestedChannel === "WHATSAPP" ? (
                        <button
                          onClick={() => triggerToast(`Opening WhatsApp template for ${lead.customerName}...`)}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg transition-all"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          Send WhatsApp
                        </button>
                      ) : (
                        <button
                          onClick={() => triggerToast(`Dialing ${lead.customerName} at ${lead.mobile}...`)}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg transition-all"
                        >
                          <PhoneCall className="w-3.5 h-3.5" />
                          Call Client
                        </button>
                      )}
                      <button
                        onClick={() => {
                          setSelectedLead(lead);
                          setActiveTab("leads");
                        }}
                        className="p-1.5 text-slate-400 hover:text-white bg-slate-800 rounded-lg"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Actions & Shortcut Modules */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Quick Sizing & Quotation Generator */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4.5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-amber-400 mb-2">
                    <FileText className="w-5 h-5" />
                    <h4 className="font-bold text-sm text-white">Instant Solar Quotation</h4>
                  </div>
                  <p className="text-xs text-slate-400 mb-4">
                    Create customized 3kW to 50kW proposals with itemized BOM, 18% GST calculation, and PM Surya Ghar subsidy offset.
                  </p>
                </div>
                <button
                  id="partner-open-quote-builder"
                  onClick={() => setShowQuoteModal(true)}
                  className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg transition-all flex items-center justify-center gap-2 shadow-md shadow-amber-500/20"
                >
                  <Plus className="w-4 h-4" />
                  Launch Quotation Builder
                </button>
              </div>

              {/* Showroom Working Stock Status */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4.5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2 text-blue-400">
                      <Package className="w-5 h-5" />
                      <h4 className="font-bold text-sm text-white">Showroom Working Stock</h4>
                    </div>
                    <span className="text-[10px] bg-red-500/20 text-red-400 px-2 py-0.5 rounded border border-red-500/30 font-semibold">
                      {summary.lowStockItemsCount} Low
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mb-2">
                    Local stock valuation: <strong className="text-white">₹{(summary.localStockValuationInr / 100000).toFixed(1)} Lakhs</strong>
                  </p>
                  <div className="text-[11px] space-y-1 text-slate-300 mb-4">
                    <div className="flex justify-between">
                      <span>Waaree 550W Panels:</span>
                      <span className="font-semibold text-emerald-400">24 in Stock</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Godrej 5kW Inverters:</span>
                      <span className="font-semibold text-amber-400">2 Left (Reorder)</span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setActiveTab("inventory")}
                  className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs rounded-lg transition-all flex items-center justify-center gap-1.5"
                >
                  <Package className="w-4 h-4 text-blue-400" />
                  Manage Store Inventory
                </button>
              </div>

              {/* Support & Field Service */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4.5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2 text-emerald-400">
                      <ShieldCheck className="w-5 h-5" />
                      <h4 className="font-bold text-sm text-white">Support & Customer Care</h4>
                    </div>
                    <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/30 font-semibold">
                      CSAT {summary.csatRating}/5.0
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mb-4">
                    Direct access to HQ Technical Engineers, Warranty Claim desk, and DISCOM Net-Metering liaison officers.
                  </p>
                </div>
                <button
                  onClick={() => triggerToast("Connecting to HQ Partner Priority Helpline (2h SLA)...")}
                  className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-emerald-400 font-semibold text-xs rounded-lg transition-all flex items-center justify-center gap-2"
                >
                  <PhoneCall className="w-4 h-4" />
                  HQ Technical Support Desk
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ===================== TAB 2: PARTNER LEAD MANAGEMENT ===================== */}
        {activeTab === "leads" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-white">Partner Lead & Customer Pipeline</h2>
                <p className="text-xs text-slate-400">Capture, nurture, and convert regional solar inquiries with AI recommendations.</p>
              </div>
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchLeadQuery}
                    onChange={(e) => setSearchLeadQuery(e.target.value)}
                    placeholder="Search by name, mobile, city..."
                    className="bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500 w-48 sm:w-64"
                  />
                </div>
                <button
                  id="partner-leads-add-lead-btn"
                  onClick={() => setShowAddLeadModal(true)}
                  className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg transition-all flex items-center gap-1 shadow-md shadow-amber-500/20 shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  Add New Lead
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Leads List */}
              <div className="lg:col-span-5 space-y-3">
                {filteredLeads.map((lead) => {
                  const isSelected = selectedLead?.id === lead.id;
                  return (
                    <div
                      key={lead.id}
                      onClick={() => setSelectedLead(lead)}
                      className={`p-4 rounded-xl border transition-all cursor-pointer ${
                        isSelected
                          ? "bg-slate-900 border-amber-500 shadow-lg shadow-amber-500/10"
                          : "bg-slate-900/60 border-slate-800 hover:border-slate-700"
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-bold text-sm text-white">{lead.customerName}</h4>
                          <p className="text-xs text-slate-400">{lead.mobile} • {lead.city}, {lead.state}</p>
                        </div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/30">
                          {lead.stage}
                        </span>
                      </div>

                      <div className="mt-3 flex items-center justify-between text-xs text-slate-300">
                        <span className="font-mono text-emerald-400 font-semibold">{lead.systemCapacityInterest}</span>
                        <span className="font-bold text-white">₹{(lead.budgetInr / 100000).toFixed(1)}L</span>
                      </div>

                      <div className="mt-2.5 pt-2.5 border-t border-slate-800/80 text-[11px] text-slate-400 flex items-center justify-between">
                        <span>Due: {lead.followUpDueDate}</span>
                        <span className="text-amber-400 flex items-center gap-1 font-medium">
                          <Sparkles className="w-3 h-3" /> Next Action Ready
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Selected Lead 360 Dossier & AI Actions */}
              <div className="lg:col-span-7">
                {selectedLead ? (
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-5">
                    <div className="flex items-start justify-between border-b border-slate-800 pb-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-lg font-bold text-white">{selectedLead.customerName}</h3>
                          <span className="text-xs bg-slate-800 text-slate-300 px-2 py-0.5 rounded">
                            {selectedLead.source}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {selectedLead.mobile} • {selectedLead.city}, {selectedLead.state}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="text-xs text-slate-400">Budget Estimate</span>
                        <div className="text-base font-bold text-emerald-400">
                          ₹{selectedLead.budgetInr.toLocaleString("en-IN")}
                        </div>
                      </div>
                    </div>

                    {/* AI Advisory Box */}
                    <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-amber-400 font-bold text-xs">
                          <Sparkles className="w-4 h-4" />
                          <span>Unite Sales AI Advisor</span>
                        </div>
                        <span className="text-[10px] text-slate-400">Updated today</span>
                      </div>
                      <p className="text-xs text-slate-200 leading-relaxed">
                        {selectedLead.aiRecommendedNextAction}
                      </p>

                      <div className="pt-2 flex flex-wrap gap-2">
                        <button
                          onClick={() => triggerToast(`Opening WhatsApp with pre-filled brochure message to ${selectedLead.mobile}...`)}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg transition-all"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          Send WhatsApp Follow-up
                        </button>
                        <button
                          onClick={() => {
                            setQuoteBuilder({
                              ...quoteBuilder,
                              customerName: selectedLead.customerName,
                              customerMobile: selectedLead.mobile,
                              customerAddress: `${selectedLead.city}, ${selectedLead.state}`,
                            });
                            setShowQuoteModal(true);
                          }}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold rounded-lg transition-all"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          Generate Quotation
                        </button>
                        <button
                          onClick={() => triggerToast(`Scheduled Site Survey with Field Engineer for ${selectedLead.customerName}!`)}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg transition-all border border-slate-700"
                        >
                          <Calendar className="w-3.5 h-3.5 text-blue-400" />
                          Schedule Site Survey
                        </button>
                      </div>
                    </div>

                    {/* Lead Lifecycle Details */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                      <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                        <span className="text-slate-500">Interest</span>
                        <div className="font-semibold text-white mt-0.5">{selectedLead.systemCapacityInterest}</div>
                      </div>
                      <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                        <span className="text-slate-500">Current Stage</span>
                        <div className="font-semibold text-amber-400 mt-0.5">{selectedLead.stage}</div>
                      </div>
                      <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                        <span className="text-slate-500">Assigned To</span>
                        <div className="font-semibold text-white mt-0.5">{selectedLead.assignedExecutive}</div>
                      </div>
                      <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                        <span className="text-slate-500">Created Date</span>
                        <div className="font-semibold text-slate-300 mt-0.5">{selectedLead.createdDate}</div>
                      </div>
                      <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                        <span className="text-slate-500">Last Touchpoint</span>
                        <div className="font-semibold text-slate-300 mt-0.5">{selectedLead.lastContactDate}</div>
                      </div>
                      <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                        <span className="text-slate-500">Next Action Due</span>
                        <div className="font-semibold text-emerald-400 mt-0.5">{selectedLead.followUpDueDate}</div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-slate-500">
                    Select a lead to inspect dossier and trigger AI actions.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ===================== TAB 3: MOBILE QUOTATIONS ===================== */}
        {activeTab === "quotation" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-white">Customer Quotations & Dispatches</h2>
                <p className="text-xs text-slate-400">Pre-approved equipment rates, 18% GST engine, and direct WhatsApp PDF delivery.</p>
              </div>
              <button
                id="partner-tab-new-quote-btn"
                onClick={() => setShowQuoteModal(true)}
                className="px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg transition-all flex items-center gap-1.5 shadow-md shadow-amber-500/20 self-start sm:self-auto"
              >
                <Plus className="w-4 h-4" />
                Create New Quotation
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {quotations.map((quot) => (
                <div key={quot.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-lg">
                  <div className="flex items-start justify-between border-b border-slate-800 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-amber-400 font-bold">{quot.quotationNumber}</span>
                        <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded font-semibold">
                          {quot.status}
                        </span>
                      </div>
                      <h4 className="font-bold text-sm text-white mt-1">{quot.customerName}</h4>
                      <p className="text-xs text-slate-400">{quot.customerAddress}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-[11px] text-slate-400">System Sizing</span>
                      <div className="text-base font-bold text-amber-400">{quot.systemCapacityKw} kW</div>
                    </div>
                  </div>

                  {/* Pricing Breakdown */}
                  <div className="space-y-1.5 text-xs bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                    <div className="flex justify-between text-slate-400">
                      <span>Equipment & Structure:</span>
                      <span className="text-slate-200">₹{quot.equipmentCostInr.toLocaleString("en-IN")}</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Installation & Commissioning:</span>
                      <span className="text-slate-200">₹{quot.installationCostInr.toLocaleString("en-IN")}</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>GST (18% Standard):</span>
                      <span className="text-slate-200">₹{quot.gst18Inr.toLocaleString("en-IN")}</span>
                    </div>
                    {quot.pmSuryaGharSubsidyInr > 0 && (
                      <div className="flex justify-between text-emerald-400 font-medium">
                        <span>PM Surya Ghar Direct Subsidy:</span>
                        <span>- ₹{quot.pmSuryaGharSubsidyInr.toLocaleString("en-IN")}</span>
                      </div>
                    )}
                    <div className="pt-2 border-t border-slate-800 flex justify-between font-bold text-sm">
                      <span className="text-white">Net Customer Payable:</span>
                      <span className="text-emerald-400">₹{quot.netPayableInr.toLocaleString("en-IN")}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      onClick={() => triggerToast(`PDF Quotation ${quot.quotationNumber} downloaded to device!`)}
                      className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all"
                    >
                      <Download className="w-3.5 h-3.5 text-amber-400" />
                      Download PDF
                    </button>
                    <button
                      onClick={() => triggerToast(`Quotation sent to ${quot.customerMobile} via WhatsApp!`)}
                      className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-all shadow-md shadow-emerald-600/20"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Send to Customer
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===================== TAB 4: STORE INVENTORY ===================== */}
        {activeTab === "inventory" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-white">Store Inventory & Central Requisitions</h2>
                <p className="text-xs text-slate-400">Local showroom stock, reserved project stock, and 24-hr depot replenishment.</p>
              </div>
              <button
                onClick={() => triggerToast("Stock Requisition created and submitted to Central Jaipur Depot!")}
                className="px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-lg transition-all flex items-center gap-1.5 shadow-md shadow-blue-600/20 self-start sm:self-auto"
              >
                <Plus className="w-4 h-4" />
                Request Stock Reorder
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                <span className="text-xs text-slate-400 font-medium">Local Stock Valuation</span>
                <div className="text-2xl font-bold text-white mt-1">₹{(summary.localStockValuationInr / 100000).toFixed(2)}L</div>
                <p className="text-[11px] text-emerald-400 mt-1">Certified Tier-1 ALMM stock on premises</p>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                <span className="text-xs text-slate-400 font-medium">Allocated Project Stock</span>
                <div className="text-2xl font-bold text-amber-400 mt-1">45 kW</div>
                <p className="text-[11px] text-slate-400 mt-1">Reserved for 4 active installation sites</p>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                <span className="text-xs text-slate-400 font-medium">In-Transit from Central Depot</span>
                <div className="text-2xl font-bold text-blue-400 mt-1">80 Modules</div>
                <p className="text-[11px] text-blue-400 mt-1">Expected delivery tomorrow 2:00 PM</p>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
              <div className="px-5 py-4 border-b border-slate-800 font-bold text-sm text-white">
                Showroom Working Stock SKU Ledger
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-950 text-slate-400 border-b border-slate-800 font-medium">
                    <tr>
                      <th className="px-4 py-3">SKU & Item Name</th>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3">In Store</th>
                      <th className="px-4 py-3">Reserved</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-mono">
                    <tr>
                      <td className="px-4 py-3 font-sans">
                        <div className="font-bold text-white">Waaree 550W Mono PERC Bifacial</div>
                        <div className="text-[10px] text-slate-400 font-mono">SKU-MOD-WAAREE-550W</div>
                      </td>
                      <td className="px-4 py-3 font-sans">Solar Panels</td>
                      <td className="px-4 py-3 font-bold text-emerald-400">24 Nos</td>
                      <td className="px-4 py-3 text-slate-400">18 Nos</td>
                      <td className="px-4 py-3 font-sans">
                        <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded font-bold">
                          HEALTHY
                        </span>
                      </td>
                      <td className="px-4 py-3 font-sans">
                        <button
                          onClick={() => triggerToast("Dispatched serial scan trigger...")}
                          className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded"
                        >
                          Scan Serial
                        </button>
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 font-sans">
                        <div className="font-bold text-white">Godrej 5kW 3-Phase Smart Inverter</div>
                        <div className="text-[10px] text-slate-400 font-mono">SKU-INV-GODREJ-5KW</div>
                      </td>
                      <td className="px-4 py-3 font-sans">Inverters</td>
                      <td className="px-4 py-3 font-bold text-amber-400">2 Nos</td>
                      <td className="px-4 py-3 text-slate-400">1 No</td>
                      <td className="px-4 py-3 font-sans">
                        <span className="text-[10px] bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded font-bold">
                          LOW STOCK
                        </span>
                      </td>
                      <td className="px-4 py-3 font-sans">
                        <button
                          onClick={() => triggerToast("Reorder PO submitted for 5 units Godrej 5kW!")}
                          className="px-2 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded"
                        >
                          Reorder Now
                        </button>
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 font-sans">
                        <div className="font-bold text-white">Polycab 4 sq.mm 1500V DC Cable</div>
                        <div className="text-[10px] text-slate-400 font-mono">SKU-CAB-POLY-4SQMM</div>
                      </td>
                      <td className="px-4 py-3 font-sans">Cables</td>
                      <td className="px-4 py-3 font-bold text-emerald-400">3 Drums (1500m)</td>
                      <td className="px-4 py-3 text-slate-400">1 Drum</td>
                      <td className="px-4 py-3 font-sans">
                        <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded font-bold">
                          HEALTHY
                        </span>
                      </td>
                      <td className="px-4 py-3 font-sans">
                        <button
                          onClick={() => triggerToast("Material issue slip generated...")}
                          className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded"
                        >
                          Issue Slip
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ===================== TAB 5: PARTNER PERFORMANCE & RANKING ===================== */}
        {activeTab === "performance" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-white">Performance Scorecard & Benchmarks</h2>
                <p className="text-xs text-slate-400">Track monthly sales velocity, conversion efficiency, and 20% Net Profit payouts.</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">Current Rank:</span>
                <span className="px-3 py-1 bg-purple-500/20 text-purple-300 border border-purple-500/40 rounded-full font-bold text-xs flex items-center gap-1">
                  <Award className="w-3.5 h-3.5" /> #{summary.nationalSalesRank} in Western Region
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Target Achievement Gauge */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
                <h3 className="font-bold text-sm text-white">August 2026 Target vs Actual</h3>
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-slate-400">Revenue Realized</span>
                      <span className="font-bold text-white">
                        ₹{(summary.totalRevenueInr / 100000).toFixed(1)}L / ₹{(summary.monthlyTargetRevenueInr / 100000).toFixed(1)}L
                      </span>
                    </div>
                    <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                      <div
                        className="h-full bg-gradient-to-r from-amber-500 to-emerald-400 rounded-full"
                        style={{ width: `${Math.min(summary.targetAchievementPct, 100)}%` }}
                      ></div>
                    </div>
                    <div className="text-right text-[11px] text-emerald-400 font-bold mt-1">
                      {summary.targetAchievementPct}% Achieved (Target Exceeded)
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center pt-2">
                    <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                      <span className="text-[11px] text-slate-400">Leads Captured</span>
                      <div className="font-bold text-sm text-white mt-0.5">38</div>
                    </div>
                    <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                      <span className="text-[11px] text-slate-400">Quotes Sent</span>
                      <div className="font-bold text-sm text-amber-400 mt-0.5">14</div>
                    </div>
                    <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                      <span className="text-[11px] text-slate-400">Orders Won</span>
                      <div className="font-bold text-sm text-emerald-400 mt-0.5">9</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 20% Net Profit Share Statement */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-white">Accrued 20% Net Profit Payout</h3>
                  <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded font-bold">
                    NEFT VERIFIED
                  </span>
                </div>

                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 text-xs">
                  <div className="flex justify-between text-slate-400">
                    <span>Gross EPC Revenue (Excl GST):</span>
                    <span className="text-slate-200">₹1,05,50,000</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Direct BOM & Installation Cost:</span>
                    <span className="text-slate-200">- ₹80,60,000</span>
                  </div>
                  <div className="flex justify-between font-semibold text-slate-200 pt-1 border-t border-slate-800">
                    <span>Eligible Net Margin:</span>
                    <span className="text-white">₹24,90,000</span>
                  </div>
                  <div className="flex justify-between font-bold text-sm text-amber-400 pt-2 border-t border-slate-800">
                    <span>Franchise 20% Share:</span>
                    <span className="text-emerald-400">₹4,98,000</span>
                  </div>
                </div>

                <button
                  onClick={() => triggerToast("Statement PDF exported and sent to registered partner email!")}
                  className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg flex items-center justify-center gap-2 transition-all"
                >
                  <Download className="w-3.5 h-3.5 text-amber-400" />
                  Download Profit Share Tax Statement
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ===================== MODAL: ADD NEW LEAD ===================== */}
      {showAddLeadModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Plus className="w-5 h-5 text-amber-400" />
                Capture New Solar Lead
              </h3>
              <button
                onClick={() => setShowAddLeadModal(false)}
                className="text-slate-400 hover:text-white text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateLead} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Customer / Enterprise Name *</label>
                <input
                  type="text"
                  required
                  value={newLeadForm.customerName}
                  onChange={(e) => setNewLeadForm({ ...newLeadForm, customerName: e.target.value })}
                  placeholder="e.g. Ramesh Electricals / Dr. Gupta"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">Mobile Number *</label>
                  <input
                    type="tel"
                    required
                    value={newLeadForm.mobile}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, mobile: e.target.value })}
                    placeholder="+91 98290 00000"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">City / District</label>
                  <input
                    type="text"
                    value={newLeadForm.city}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, city: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">System Capacity Interest</label>
                <select
                  value={newLeadForm.systemCapacityInterest}
                  onChange={(e) => setNewLeadForm({ ...newLeadForm, systemCapacityInterest: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                >
                  <option value="3 kW Residential (PM Surya Ghar)">3 kW Residential (PM Surya Ghar)</option>
                  <option value="5 kW On-Grid Residential">5 kW On-Grid Residential</option>
                  <option value="10 kW Hybrid with Battery">10 kW Hybrid with Battery</option>
                  <option value="25 kW Commercial Rooftop">25 kW Commercial Rooftop</option>
                  <option value="50 kW Industrial Shed">50 kW Industrial Shed</option>
                  <option value="100 kW+ Megawatt EPC">100 kW+ Megawatt EPC</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Estimated Budget (₹ INR)</label>
                <input
                  type="number"
                  value={newLeadForm.budgetInr}
                  onChange={(e) => setNewLeadForm({ ...newLeadForm, budgetInr: Number(e.target.value) })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="pt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddLeadModal(false)}
                  className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg shadow-md shadow-amber-500/20"
                >
                  Save & Trigger AI
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================== MODAL: GENERATE QUOTATION ===================== */}
      {showQuoteModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <FileText className="w-5 h-5 text-amber-400" />
                Mobile Solar Quotation Generator
              </h3>
              <button
                onClick={() => setShowQuoteModal(false)}
                className="text-slate-400 hover:text-white text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleGenerateQuotation} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">Customer Name</label>
                  <input
                    type="text"
                    required
                    value={quoteBuilder.customerName}
                    onChange={(e) => setQuoteBuilder({ ...quoteBuilder, customerName: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Customer Mobile</label>
                  <input
                    type="text"
                    required
                    value={quoteBuilder.customerMobile}
                    onChange={(e) => setQuoteBuilder({ ...quoteBuilder, customerMobile: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Site Installation Address</label>
                <input
                  type="text"
                  value={quoteBuilder.customerAddress}
                  onChange={(e) => setQuoteBuilder({ ...quoteBuilder, customerAddress: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">System Capacity (kW)</label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={quoteBuilder.systemCapacityKw}
                    onChange={(e) => {
                      const kw = Number(e.target.value);
                      const panels = Math.ceil((kw * 1000) / 550);
                      const eqCost = kw * 43000;
                      const instCost = kw * 6400;
                      setQuoteBuilder({
                        ...quoteBuilder,
                        systemCapacityKw: kw,
                        panelQty: panels,
                        equipmentCostInr: eqCost,
                        installationCostInr: instCost,
                      });
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Panel Quantity (550W)</label>
                  <input
                    type="number"
                    value={quoteBuilder.panelQty}
                    onChange={(e) => setQuoteBuilder({ ...quoteBuilder, panelQty: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Automatic Calculations Preview */}
              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-400">
                  <span>Equipment & Structure:</span>
                  <span className="text-white">₹{quoteBuilder.equipmentCostInr.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Installation & Net-Metering:</span>
                  <span className="text-white">₹{quoteBuilder.installationCostInr.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>18% GST:</span>
                  <span className="text-white">
                    ₹{Math.round((quoteBuilder.equipmentCostInr + quoteBuilder.installationCostInr) * 0.18).toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex justify-between text-emerald-400 font-semibold">
                  <span>PM Surya Ghar Subsidy Offset:</span>
                  <span>
                    - ₹{(quoteBuilder.systemCapacityKw <= 2 ? 60000 : quoteBuilder.systemCapacityKw >= 3 ? 78000 : 30000).toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="pt-2 border-t border-slate-800 flex justify-between font-bold text-sm">
                  <span className="text-white">Estimated Net Payable:</span>
                  <span className="text-amber-400">
                    ₹{(
                      Math.round((quoteBuilder.equipmentCostInr + quoteBuilder.installationCostInr) * 1.18) -
                      (quoteBuilder.systemCapacityKw <= 2 ? 60000 : quoteBuilder.systemCapacityKw >= 3 ? 78000 : 30000)
                    ).toLocaleString("en-IN")}
                  </span>
                </div>
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowQuoteModal(false)}
                  className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg shadow-md shadow-emerald-600/20 flex items-center justify-center gap-1.5"
                >
                  <Send className="w-4 h-4" />
                  Generate & Send PDF
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
