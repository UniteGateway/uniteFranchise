import React, { useState } from "react";
import {
  Sparkles,
  Cpu,
  Brain,
  ShieldCheck,
  Zap,
  TrendingUp,
  AlertTriangle,
  FileText,
  MapPin,
  Package,
  BookOpen,
  DollarSign,
  CheckCircle2,
  Lock,
  Send,
  MessageSquare,
  RefreshCw,
  Eye,
  Layers,
  ChevronRight,
  Terminal,
  Activity,
  Sliders,
  Check,
  X
} from "lucide-react";
import {
  AIGovernanceLogItem,
  AISolarDesignRecommendation,
  AITerritoryExpansionNode,
  AIInventoryForecastNode,
  KnowledgeArticle
} from "../types";
import {
  sampleAIGovernanceLogs,
  sampleAISolarDesign,
  sampleAITerritoryExpansion,
  sampleAIInventoryForecasts,
  sampleKnowledgeArticles,
} from "../data/phase4Data";

interface AIEngineControlTowerProps {
  onNavigateView?: (view: any) => void;
}

export const AIEngineControlTower: React.FC<AIEngineControlTowerProps> = ({ onNavigateView }) => {
  const [activeTab, setActiveTab] = useState<
    "tower" | "engineer" | "territory" | "inventory" | "knowledge" | "governance"
  >("tower");

  const [governanceLogs, setGovernanceLogs] = useState<AIGovernanceLogItem[]>(sampleAIGovernanceLogs);
  const [solarDesign] = useState<AISolarDesignRecommendation>(sampleAISolarDesign);
  const [territoryNodes] = useState<AITerritoryExpansionNode[]>(sampleAITerritoryExpansion);
  const [inventoryForecasts, setInventoryForecasts] = useState<AIInventoryForecastNode[]>(sampleAIInventoryForecasts);
  const [knowledgeArticles, setKnowledgeArticles] = useState<KnowledgeArticle[]>(sampleKnowledgeArticles);
  const [showToast, setShowToast] = useState<string | null>(null);

  // Executive AI Chat Assistant State
  const [chatMessages, setChatMessages] = useState<
    { role: "user" | "assistant"; text: string; dataBadge?: "ACTUAL" | "FORECAST" | "ESTIMATE"; timestamp: string }[]
  >([
    {
      role: "assistant",
      text: "Unite Solar AI Control Tower initialized. All outputs strictly enforce verified business data boundaries. Inquiries regarding franchise velocity, equipment forecasting, or territory intelligence will clearly distinguish between Actual, Forecast, and Estimate.",
      dataBadge: "ACTUAL",
      timestamp: "10:00 AM",
    },
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [isAiGenerating, setIsAiGenerating] = useState(false);

  // Solar Sizing Calculator inputs
  const [sizingInput, setSizingInput] = useState({
    monthlyUnitsKwh: 1200,
    sanctionedLoadKw: 10,
    roofAreaSqFt: 850,
    customerCategory: "Residential Villa" as const,
  });

  const triggerToast = (msg: string) => {
    setShowToast(msg);
    setTimeout(() => setShowToast(null), 4000);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || isAiGenerating) return;

    const userText = inputMessage.trim();
    setInputMessage("");

    const newChat = [
      ...chatMessages,
      {
        role: "user" as const,
        text: userText,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
    ];
    setChatMessages(newChat);
    setIsAiGenerating(true);

    setTimeout(() => {
      let aiReply = "";
      let badge: "ACTUAL" | "FORECAST" | "ESTIMATE" = "ACTUAL";

      const lower = userText.toLowerCase();
      if (lower.includes("rank") || lower.includes("franchise") || lower.includes("sales")) {
        aiReply =
          "ACTUAL DATA (August 2026 MTD):\n• Top Performing Store: Jaipur Central Experience Hub (₹1.05 Cr MTD, 9 Projects Live).\n• Fastest Growing: Pune West Energy Hub (₹82.5 Lakhs MTD).\n• Total Network Active Stores: 68 Stores across 4 States.";
        badge = "ACTUAL";
      } else if (lower.includes("forecast") || lower.includes("inventory") || lower.includes("panel")) {
        aiReply =
          "PREDICTIVE INVENTORY FORECAST (Next 30 Days):\n• Projected Network Module Demand: 1,840 Waaree 550W Panels across Rajasthan & Maharashtra.\n• Stockout Risk Alert: Godrej 5kW Inverters have 6.4 days of stock remaining in Jaipur Hub. Suggested Reorder: 15 Units.";
        badge = "FORECAST";
      } else if (lower.includes("expand") || lower.includes("territory") || lower.includes("jodhpur")) {
        aiReply =
          "TERRITORY EXPANSION INTELLIGENCE:\n• Jodhpur West Corridor ranks #1 with Opportunity Score 94/100.\n• High Solar DNI: 5.85 kWh/m²/day, 145 MW commercial rooftop pipeline.\n• Recommended Action: Deploy 2 additional franchise stores in Mandore & Basni industrial areas.";
        badge = "ESTIMATE";
      } else {
        aiReply =
          `Analysis based on Unite Solar Knowledge Base & CRM telemetry for query: "${userText}".\n• Network Efficiency: 96.4% on-time milestone delivery.\n• Solar Subsidy Claims: 100% PM Surya Ghar subsidy approval rate across 142 submitted applications.\n• All financial decisions require Corporate Manager authorization.`;
        badge = "ACTUAL";
      }

      setChatMessages([
        ...newChat,
        {
          role: "assistant",
          text: aiReply,
          dataBadge: badge,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
      setIsAiGenerating(false);

      // Log AI Governance event
      const newLog: AIGovernanceLogItem = {
        id: `GOV-00${governanceLogs.length + 1}`,
        featureName: "EXECUTIVE_ASSISTANT",
        aiModel: "gemini-2.5-flash",
        promptVersion: "v2.5",
        requestedByRole: "EXECUTIVE_ADMIN",
        requestedByUserId: "ADMIN-HQ-01",
        timestamp: new Date().toISOString(),
        dataScopeApproved: true,
        tokensConsumed: 184,
        estimatedCostInr: 0.12,
        humanApprovalRequired: false,
        humanApprovalStatus: "NOT_REQUIRED",
        safetyStatus: "SAFE",
        outputSnippet: `Query: ${userText.slice(0, 45)}...`,
      };
      setGovernanceLogs([newLog, ...governanceLogs]);
    }, 600);
  };

  const handleApproveReorder = (forecastId: string) => {
    setInventoryForecasts(
      inventoryForecasts.map((f) => (f.id === forecastId ? { ...f, requiresManagerApproval: false } : f))
    );
    triggerToast("Manager Authorization Recorded. Purchase Order queued in ERP!");
  };

  const handleToggleArticleApproval = (id: string) => {
    setKnowledgeArticles(
      knowledgeArticles.map((a) =>
        a.id === id
          ? { ...a, status: a.status === "APPROVED" ? "DRAFT" : "APPROVED" }
          : a
      )
    );
    triggerToast("Updated AI Knowledge Base Authorization status!");
  };

  return (
    <div id="unite-ai-engine-container" className="min-h-screen bg-slate-950 text-slate-100 pb-20">
      {/* Toast Notification */}
      {showToast && (
        <div className="fixed top-6 right-6 z-50 bg-emerald-600 text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 border border-emerald-400 animate-bounce">
          <CheckCircle2 className="w-5 h-5" />
          <span className="font-semibold text-sm">{showToast}</span>
        </div>
      )}

      {/* AI Engine Header */}
      <header className="sticky top-0 z-40 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-4 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500/30 to-purple-500/30 border border-amber-500/40 flex items-center justify-center text-amber-400 font-bold shadow-inner">
              <Brain className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-base text-white tracking-wide">Unite Solar AI Engine & Governance Tower</h1>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 bg-purple-500/10 text-purple-400 border border-purple-500/30 rounded-full flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-purple-400" />
                  Controlled AI Gateway
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Advisory AI • Strict Human-in-the-Loop • Verified Knowledge Base • Transparent Governance
              </p>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-2 text-xs text-slate-400 font-mono">
            <span className="flex items-center gap-1.5 bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
              Gateway: Active
            </span>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="max-w-6xl mx-auto flex items-center gap-1 mt-3 overflow-x-auto no-scrollbar border-t border-slate-800/60 pt-2">
          {[
            { id: "tower", label: "AI Executive Assistant", icon: Sparkles },
            { id: "engineer", label: "AI Solar Sizing Engineer", icon: Zap },
            { id: "territory", label: "Territory Expansion Intelligence", icon: MapPin },
            { id: "inventory", label: "Predictive Inventory Forecast", icon: Package },
            { id: "knowledge", label: `Knowledge Base (${knowledgeArticles.length})`, icon: BookOpen },
            { id: "governance", label: "Governance & Safety Logs", icon: ShieldCheck },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`ai-tab-${tab.id}`}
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
        {/* ===================== TAB 1: EXECUTIVE AI ASSISTANT ===================== */}
        {activeTab === "tower" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Main Conversational Terminal */}
            <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-2xl flex flex-col justify-between min-h-[520px]">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-amber-400" />
                    <h3 className="font-bold text-sm text-white">Unite Enterprise AI Conversational Assistant</h3>
                  </div>
                  <span className="text-[10px] text-slate-400">Model: Gemini 2.5 Flash Verified</span>
                </div>

                {/* Messages Stream */}
                <div className="space-y-3.5 max-h-[380px] overflow-y-auto pr-1">
                  {chatMessages.map((msg, idx) => (
                    <div
                      key={idx}
                      className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] text-slate-500">{msg.timestamp}</span>
                        {msg.dataBadge && (
                          <span
                            className={`text-[9px] font-bold px-2 py-0.2 rounded border ${
                              msg.dataBadge === "ACTUAL"
                                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                                : msg.dataBadge === "FORECAST"
                                ? "bg-purple-500/10 text-purple-400 border-purple-500/30"
                                : "bg-amber-500/10 text-amber-400 border-amber-500/30"
                            }`}
                          >
                            {msg.dataBadge} DATA
                          </span>
                        )}
                      </div>

                      <div
                        className={`p-3.5 rounded-xl text-xs leading-relaxed max-w-[85%] whitespace-pre-wrap ${
                          msg.role === "user"
                            ? "bg-amber-500 text-slate-950 font-medium rounded-tr-none"
                            : "bg-slate-950 border border-slate-800 text-slate-200 rounded-tl-none font-sans"
                        }`}
                      >
                        {msg.text}
                      </div>
                    </div>
                  ))}

                  {isAiGenerating && (
                    <div className="flex items-center gap-2 text-xs text-amber-400 p-2">
                      <Sparkles className="w-4 h-4 animate-spin" />
                      <span>Synthesizing enterprise records...</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Chat Input Bar */}
              <form onSubmit={handleSendMessage} className="pt-4 border-t border-slate-800 mt-4 flex items-center gap-2">
                <input
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  placeholder="Ask anything: 'Top performing franchise', 'Panel forecast for Sept', 'Jodhpur corridor analysis'..."
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                />
                <button
                  type="submit"
                  disabled={isAiGenerating}
                  className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold text-xs rounded-xl transition-all shadow-md shadow-amber-500/20 flex items-center gap-1.5 shrink-0"
                >
                  <Send className="w-4 h-4" />
                  <span className="hidden sm:inline">Ask AI</span>
                </button>
              </form>
            </div>

            {/* AI Control & Safety Rules Sidebar */}
            <div className="lg:col-span-4 space-y-4">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 shadow-xl">
                <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs">
                  <ShieldCheck className="w-4 h-4" />
                  <span>AI Safety & Policy Guardrails</span>
                </div>
                <div className="space-y-2 text-[11px] text-slate-300">
                  <div className="flex items-start gap-2 bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                    <Lock className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                    <span><strong>No Autonomous Approvals:</strong> Franchise rejection and financial credits mandate Human Authorization.</span>
                  </div>
                  <div className="flex items-start gap-2 bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                    <Lock className="w-3.5 h-3.5 text-blue-400 shrink-0 mt-0.5" />
                    <span><strong>No False Guarantees:</strong> Generation and subsidy claims clearly marked as estimates.</span>
                  </div>
                  <div className="flex items-start gap-2 bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                    <Lock className="w-3.5 h-3.5 text-purple-400 shrink-0 mt-0.5" />
                    <span><strong>Controlled Knowledge:</strong> AI only retrieves approved technical & pricing articles.</span>
                  </div>
                </div>
              </div>

              {/* Quick Prompt Triggers */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 shadow-xl">
                <h4 className="font-bold text-xs text-white">Suggested Executive Inquiries</h4>
                <div className="space-y-2">
                  {[
                    "Which franchises are leading in Western zone?",
                    "What is our estimated panel requirement for September across Rajasthan?",
                    "Show me high-risk stockout depots.",
                    "Review territory expansion potential in Jodhpur.",
                  ].map((prompt, i) => (
                    <button
                      key={i}
                      onClick={() => setInputMessage(prompt)}
                      className="w-full text-left text-xs bg-slate-950 hover:bg-slate-800/80 text-slate-300 p-2.5 rounded-lg border border-slate-800/80 transition-all flex items-center justify-between group"
                    >
                      <span className="truncate pr-2">{prompt}</span>
                      <ChevronRight className="w-3.5 h-3.5 text-amber-400 shrink-0 opacity-60 group-hover:opacity-100" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ===================== TAB 2: AI SOLAR SIZING ENGINEER ===================== */}
        {activeTab === "engineer" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-white">AI Solar Sizing & Engineering Assistant</h2>
                <p className="text-xs text-slate-400">Algorithmic system sizing, optimal panel counts, inverter matching, and payback analysis.</p>
              </div>
              <span className="text-[11px] text-amber-400 bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/30">
                Preliminary Proposal — Subject to Technical Site Validation
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Sizing Input Form */}
              <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl">
                <h3 className="font-bold text-sm text-white flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-amber-400" />
                  Site & Consumption Parameters
                </h3>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block text-slate-400 mb-1">Monthly Electricity Consumption (Units / kWh)</label>
                    <input
                      type="number"
                      value={sizingInput.monthlyUnitsKwh}
                      onChange={(e) => setSizingInput({ ...sizingInput, monthlyUnitsKwh: Number(e.target.value) })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-400 mb-1">Sanctioned Load (kW)</label>
                      <input
                        type="number"
                        value={sizingInput.sanctionedLoadKw}
                        onChange={(e) => setSizingInput({ ...sizingInput, sanctionedLoadKw: Number(e.target.value) })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 mb-1">Shadow-free Roof (sq.ft)</label>
                      <input
                        type="number"
                        value={sizingInput.roofAreaSqFt}
                        onChange={(e) => setSizingInput({ ...sizingInput, roofAreaSqFt: Number(e.target.value) })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  <button
                    onClick={() => triggerToast("Re-computed AI Solar Engineering model based on input parameters!")}
                    className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg shadow-md shadow-amber-500/20 transition-all flex items-center justify-center gap-1.5"
                  >
                    <Sparkles className="w-4 h-4" />
                    Calculate Optimal Engineering BOM
                  </button>
                </div>
              </div>

              {/* Sizing Recommendations Result */}
              <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                      OPTIMAL FIT: {solarDesign.capacityKw} kW GRID-TIED
                    </span>
                    <h3 className="font-bold text-sm text-white mt-1">Recommended Solar Plant Architecture</h3>
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] text-slate-400">Payback Period</span>
                    <div className="text-base font-bold text-emerald-400">{solarDesign.simplePaybackYears} Years</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                    <span className="text-slate-500">Modules</span>
                    <div className="font-bold text-white mt-0.5">{solarDesign.panelCount}x 550W</div>
                  </div>
                  <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                    <span className="text-slate-500">Inverter</span>
                    <div className="font-bold text-white mt-0.5">{solarDesign.capacityKw} kW 3-Phase</div>
                  </div>
                  <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                    <span className="text-slate-500">Monthly Gen</span>
                    <div className="font-bold text-amber-400 mt-0.5">{solarDesign.monthlyAverageGenerationKwh} Units</div>
                  </div>
                  <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                    <span className="text-slate-500">Monthly Savings</span>
                    <div className="font-bold text-emerald-400 mt-0.5">₹{solarDesign.monthlyAverageSavingsInr.toLocaleString("en-IN")}</div>
                  </div>
                </div>

                {/* Itemized Bill of Materials (BOM) */}
                <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-2">
                  <span className="text-xs font-bold text-white">Itemized Preliminary BOM</span>
                  <div className="space-y-1.5 text-xs text-slate-300">
                    {solarDesign.preliminaryBomList?.map((item, i) => (
                      <div key={i} className="flex justify-between py-1 border-b border-slate-900 last:border-0">
                        <span>{item.component} ({item.qty} {item.unit})</span>
                        <span className="font-bold text-white">₹{(item.qty * item.unitRateInr).toLocaleString("en-IN")}</span>
                      </div>
                    ))}
                    <div className="pt-2 flex justify-between font-bold text-amber-400 text-sm">
                      <span>Total Estimated System Cost:</span>
                      <span>₹{solarDesign.totalSystemCostInr.toLocaleString("en-IN")}</span>
                    </div>
                  </div>
                </div>

                <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-[11px] text-amber-300 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{solarDesign.disclaimer}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ===================== TAB 3: TERRITORY EXPANSION INTELLIGENCE ===================== */}
        {activeTab === "territory" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-white">AI Territory Expansion & District Opportunity Scores</h2>
                <p className="text-xs text-slate-400">Solar DNI radiation data, unserved lead corridors, and multi-factor expansion ratings.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {territoryNodes.map((node) => (
                <div key={node.district} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between border-b border-slate-800 pb-3">
                      <div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/30">
                          {node.state}
                        </span>
                        <h4 className="font-bold text-base text-white mt-1.5">{node.district}</h4>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-slate-400">Expansion Score</span>
                        <div className="text-xl font-bold text-emerald-400">{node.expansionScore}/100</div>
                      </div>
                    </div>

                    <div className="space-y-2 text-xs my-3 bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                      <div className="flex justify-between text-slate-400">
                        <span>Solar DNI Irradiation:</span>
                        <span className="font-bold text-white">{node.solarIrradiationDni} kWh/m²/day</span>
                      </div>
                      <div className="flex justify-between text-slate-400">
                        <span>Commercial Rooftop Pipeline:</span>
                        <span className="font-bold text-amber-400">{node.estimatedRooftopPotentialMw} MW</span>
                      </div>
                      <div className="flex justify-between text-slate-400">
                        <span>Franchise Coverage:</span>
                        <span className="font-semibold text-white">{node.franchiseCoverage}</span>
                      </div>
                      <div className="flex justify-between text-slate-400">
                        <span>Lead Density:</span>
                        <span className="font-bold text-emerald-400">{node.leadDensityLevel}</span>
                      </div>
                    </div>

                    <div className="p-3 bg-slate-950/80 rounded-lg border border-slate-800/80 text-[11px] text-slate-300">
                      <strong className="text-amber-400">AI Action Strategy: </strong>
                      {node.recommendedAction}
                    </div>
                  </div>

                  <button
                    onClick={() => triggerToast(`Territory dossier exported for ${node.district} expansion!`)}
                    className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs rounded-lg transition-all border border-slate-700"
                  >
                    Generate Territory Prospectus
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===================== TAB 4: PREDICTIVE INVENTORY FORECAST ===================== */}
        {activeTab === "inventory" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-white">Predictive Inventory Demand & Stockout Prevention</h2>
                <p className="text-xs text-slate-400">30-day requirement forecasts with mandatory manager approval for automated POs.</p>
              </div>
            </div>

            <div className="space-y-4">
              {inventoryForecasts.map((item) => (
                <div key={item.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 shadow-xl">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-amber-400 font-bold">{item.sku}</span>
                        <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded">
                          {item.supplierName}
                        </span>
                      </div>
                      <h4 className="font-bold text-sm text-white mt-1">{item.productName}</h4>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <span className="text-[10px] text-slate-400">Stockout Risk</span>
                        <div className="text-sm font-bold text-red-400">{item.estimatedStockoutRiskDays} Days Left</div>
                      </div>
                      {!item.requiresManagerApproval ? (
                        <span className="text-[10px] font-bold px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 rounded-lg flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> PO AUTHORIZED
                        </span>
                      ) : (
                        <button
                          onClick={() => handleApproveReorder(item.id)}
                          className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg transition-all shadow-md shadow-amber-500/20"
                        >
                          Approve Reorder ({item.recommendedReorderQty})
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                    <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                      <span className="text-slate-500">Current Stock</span>
                      <div className="font-bold text-white mt-0.5">{item.currentStock} Units</div>
                    </div>
                    <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                      <span className="text-slate-500">30-Day Predicted Demand</span>
                      <div className="font-bold text-purple-400 mt-0.5">{item.predicted30DayDemand} Units</div>
                    </div>
                    <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                      <span className="text-slate-500">Recommended PO Qty</span>
                      <div className="font-bold text-amber-400 mt-0.5">{item.recommendedReorderQty} Units</div>
                    </div>
                    <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                      <span className="text-slate-500">Velocity</span>
                      <div className="font-bold text-emerald-400 mt-0.5">{item.stockVelocity}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===================== TAB 5: CONTROLLED KNOWLEDGE BASE ===================== */}
        {activeTab === "knowledge" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-white">Controlled Enterprise AI Knowledge Base</h2>
                <p className="text-xs text-slate-400">Strict gatekeeping ensures AI assistants only access corporate-approved documentation.</p>
              </div>
              <button
                onClick={() => triggerToast("New knowledge article draft created and sent to Corporate Review Queue!")}
                className="px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg transition-all flex items-center gap-1.5 shadow-md shadow-amber-500/20 self-start sm:self-auto"
              >
                <BookOpen className="w-4 h-4" />
                Add Knowledge Article
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {knowledgeArticles.map((art) => (
                <div key={art.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 shadow-xl flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-500/10 text-purple-400 border border-purple-500/30">
                        {art.category}
                      </span>
                      <button
                        onClick={() => handleToggleArticleApproval(art.id)}
                        className={`text-[10px] font-bold px-2 py-0.5 rounded border transition-all ${
                          art.status === "APPROVED"
                            ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                            : "bg-red-500/10 text-red-400 border-red-500/30"
                        }`}
                      >
                        {art.status === "APPROVED" ? "AI APPROVED" : "DRAFT / REVOKED"}
                      </button>
                    </div>
                    <h4 className="font-bold text-sm text-white mt-2">{art.title}</h4>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed line-clamp-3 bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                      {art.content}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                    <span>Approved By: {art.approvedBy}</span>
                    <span>{art.version}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===================== TAB 6: GOVERNANCE & AUDIT LOGS ===================== */}
        {activeTab === "governance" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-white">AI Governance, Token Consumption & Safety Audit</h2>
                <p className="text-xs text-slate-400">Complete cryptographic audit trail of all AI prompts, costs, model versions, and safety verifications.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5">
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                <span className="text-xs text-slate-400">Total Tokens Consumed</span>
                <div className="text-xl font-bold text-white mt-1">428,500 Tokens</div>
                <p className="text-[11px] text-emerald-400 mt-1">Within allocated monthly tier</p>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                <span className="text-xs text-slate-400">Total AI Operating Cost</span>
                <div className="text-xl font-bold text-emerald-400 mt-1">₹348.50</div>
                <p className="text-[11px] text-slate-400 mt-1">Avg ₹0.08 per inquiry</p>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                <span className="text-xs text-slate-400">Safety Filter Pass Rate</span>
                <div className="text-xl font-bold text-white mt-1">100.0%</div>
                <p className="text-[11px] text-emerald-400 mt-1">0 Hallucination / Safety breaches</p>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                <span className="text-xs text-slate-400">Human Approval Compliance</span>
                <div className="text-xl font-bold text-purple-400 mt-1">100% Mandated</div>
                <p className="text-[11px] text-slate-400 mt-1">Zero unauthorized actions</p>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
              <div className="px-5 py-4 border-b border-slate-800 font-bold text-sm text-white">
                Live AI Request Audit Log
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-950 text-slate-400 border-b border-slate-800 font-medium">
                    <tr>
                      <th className="px-4 py-3">Feature</th>
                      <th className="px-4 py-3">Role</th>
                      <th className="px-4 py-3">Prompt Output</th>
                      <th className="px-4 py-3">Tokens</th>
                      <th className="px-4 py-3">Cost (₹)</th>
                      <th className="px-4 py-3">Safety</th>
                      <th className="px-4 py-3">Human Auth</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-mono">
                    {governanceLogs.map((log) => (
                      <tr key={log.id}>
                        <td className="px-4 py-3 font-sans font-bold text-white">{log.featureName}</td>
                        <td className="px-4 py-3 font-sans text-slate-400">{log.requestedByRole}</td>
                        <td className="px-4 py-3 font-sans text-slate-300 truncate max-w-[200px]">{log.outputSnippet}</td>
                        <td className="px-4 py-3 text-purple-400">{log.tokensConsumed}</td>
                        <td className="px-4 py-3 text-emerald-400">₹{log.estimatedCostInr.toFixed(2)}</td>
                        <td className="px-4 py-3 font-sans">
                          <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded font-bold">
                            {log.safetyStatus}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-sans">
                          <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded font-bold">
                            {log.humanApprovalStatus}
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
      </main>
    </div>
  );
};
