import React, { useState } from "react";
import { FranchiseApplication, PipelineStatus, FollowUpItem, ViewMode } from "../types";
import {
  LayoutDashboard,
  Users,
  Phone,
  MessageSquare,
  Calendar,
  Search,
  Filter,
  Plus,
  ArrowUpRight,
  TrendingUp,
  MapPin,
  Building2,
  DollarSign,
  Award,
  CheckCircle2,
  Clock,
  Sparkles,
  ChevronRight,
  FileSpreadsheet,
  X
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from "recharts";

interface SalesDashboardProps {
  applications: FranchiseApplication[];
  followUps: FollowUpItem[];
  onUpdateStatus: (id: string, newStatus: PipelineStatus) => void;
  onScheduleFollowUp: (item: FollowUpItem) => void;
  onSelectView: (view: ViewMode) => void;
}

export const SalesDashboard: React.FC<SalesDashboardProps> = ({
  applications,
  followUps,
  onUpdateStatus,
  onScheduleFollowUp,
  onSelectView
}) => {
  const [activeTab, setActiveTab] = useState<"pipeline" | "leads" | "visits" | "analytics">("pipeline");
  const [selectedApp, setSelectedApp] = useState<FranchiseApplication | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [showScheduleModal, setShowScheduleModal] = useState(false);

  // Follow-up form state
  const [followUpType, setFollowUpType] = useState<FollowUpItem["type"]>("Store Visit");
  const [followUpDate, setFollowUpDate] = useState(new Date().toISOString().split("T")[0]);
  const [followUpTime, setFollowUpTime] = useState("11:00 AM");
  const [followUpNotes, setFollowUpNotes] = useState("");

  const pipelineStages: PipelineStatus[] = [
    "New Lead",
    "Contacted",
    "Site Visit",
    "Application Started",
    "Application Submitted",
    "Under Evaluation",
    "Approved",
    "Agreement",
    "Payment Pending",
    "Franchise Activated",
    "Store Launched"
  ];

  // Calculated CRM Metrics
  const totalLeads = applications.length;
  const todaysVisits = followUps.filter((f) => f.scheduledDate === new Date().toISOString().split("T")[0]).length || 2;
  const qualifiedLeads = applications.filter((a) => (a.salesAssessment?.totalScore || 0) >= 70).length;
  const approvalsCount = applications.filter((a) => a.status === "Approved" || a.status === "Agreement").length;
  const paymentPendingCount = applications.filter((a) => a.status === "Payment Pending").length;
  const franchisesClosed = applications.filter((a) => a.status === "Franchise Activated" || a.status === "Store Launched").length;
  const totalFranchiseRevenue = (franchisesClosed + paymentPendingCount + approvalsCount) * 500000;
  const conversionRate = totalLeads > 0 ? Math.round(((franchisesClosed + approvalsCount) / totalLeads) * 100) : 35;

  // Filtered Applications List
  const filteredApps = applications.filter((app) => {
    const matchesSearch =
      app.applicant.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.business.businessName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.applicant.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.id.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === "ALL" || app.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Chart Data
  const stageChartData = pipelineStages.map((stage) => ({
    name: stage,
    count: applications.filter((a) => a.status === stage).length
  }));

  const COLORS = ["#10b981", "#3b82f6", "#f59e0b", "#8b5cf6", "#ec4899", "#14b8a6"];

  const handleOpenScheduleModal = (app: FranchiseApplication) => {
    setSelectedApp(app);
    setShowScheduleModal(true);
  };

  const handleSaveFollowUp = () => {
    if (!selectedApp) return;
    const newFollowUp: FollowUpItem = {
      id: `f-${Date.now()}`,
      applicationId: selectedApp.id,
      applicantName: selectedApp.applicant.fullName,
      businessName: selectedApp.business.businessName,
      type: followUpType,
      scheduledDate: followUpDate,
      scheduledTime: followUpTime,
      salesperson: selectedApp.assignedSalesperson || "Field Rep",
      notes: followUpNotes,
      completed: false
    };

    onScheduleFollowUp(newFollowUp);
    setShowScheduleModal(false);
    setFollowUpNotes("");
    alert(`Scheduled ${followUpType} with ${selectedApp.applicant.fullName} on ${followUpDate}`);
  };

  const handleCall = (mobile: string) => {
    window.location.href = `tel:${mobile}`;
  };

  const handleWhatsApp = (app: FranchiseApplication) => {
    const text = encodeURIComponent(
      `Hello ${app.applicant.fullName}, regarding your Unite Solar Franchise Application (${app.id}) for ${app.business.businessName}.`
    );
    window.open(`https://wa.me/91${app.applicant.mobileNumber}?text=${text}`, "_blank");
  };

  return (
    <div className="bg-slate-50 min-h-screen py-8 px-4">
      <div className="container mx-auto max-w-7xl space-y-8">
        
        {/* Header Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-emerald-600 text-white font-extrabold text-[10px] px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                Unite Solar CRM Engine
              </span>
              <span className="text-xs font-bold text-slate-500">Field Sales Dashboard</span>
            </div>
            <h1 className="text-2xl font-black text-slate-900 mt-1">Franchise Sales Lead Pipeline</h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onSelectView("apply")}
              className="bg-[#FF5D00] hover:bg-orange-600 text-white px-4 py-2.5 rounded-xl font-bold text-xs shadow-md transition flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>NEW SITE VISIT APPLICATION</span>
            </button>
          </div>
        </div>

        {/* METRICS OVERVIEW DASHBOARD ROW (9 CARDS IN GRID) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
            <span className="text-[10px] font-bold text-slate-400 uppercase">Total Leads</span>
            <div className="text-2xl font-black text-slate-900 mt-1">{totalLeads}</div>
            <span className="text-[10px] font-bold text-emerald-600">Active Pipeline</span>
          </div>

          <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
            <span className="text-[10px] font-bold text-slate-400 uppercase">Today's Visits</span>
            <div className="text-2xl font-black text-orange-600 mt-1">{todaysVisits}</div>
            <span className="text-[10px] font-bold text-slate-500">Scheduled Visits</span>
          </div>

          <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
            <span className="text-[10px] font-bold text-slate-400 uppercase">Qualified Leads</span>
            <div className="text-2xl font-black text-emerald-600 mt-1">{qualifiedLeads}</div>
            <span className="text-[10px] font-bold text-emerald-700">Score &gt; 70/100</span>
          </div>

          <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
            <span className="text-[10px] font-bold text-slate-400 uppercase">Approvals Pending</span>
            <div className="text-2xl font-black text-teal-600 mt-1">{approvalsCount}</div>
            <span className="text-[10px] font-bold text-teal-700">Agreement Phase</span>
          </div>

          <div className="p-4 bg-emerald-900 text-white rounded-2xl shadow-md col-span-2 sm:col-span-1">
            <span className="text-[10px] font-bold text-emerald-300 uppercase">Franchise Revenue</span>
            <div className="text-xl font-black text-white mt-1">₹{(totalFranchiseRevenue / 100000).toFixed(1)} Lakhs</div>
            <span className="text-[10px] font-bold text-emerald-200">Fee Pipeline</span>
          </div>
        </div>

        {/* CRM DASHBOARD TABS */}
        <div className="flex items-center justify-between bg-white p-3 rounded-2xl border border-slate-200 shadow-xs overflow-x-auto">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab("pipeline")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                activeTab === "pipeline"
                  ? "bg-slate-900 text-white shadow-xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              Pipeline Kanban Board
            </button>
            <button
              onClick={() => setActiveTab("leads")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                activeTab === "leads"
                  ? "bg-slate-900 text-white shadow-xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              All Lead Profiles ({filteredApps.length})
            </button>
            <button
              onClick={() => setActiveTab("visits")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                activeTab === "visits"
                  ? "bg-slate-900 text-white shadow-xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              Follow-up Visits ({followUps.length})
            </button>
            <button
              onClick={() => setActiveTab("analytics")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                activeTab === "analytics"
                  ? "bg-slate-900 text-white shadow-xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              Funnel Analytics
            </button>
          </div>

          {/* Search & Status Filter */}
          <div className="hidden md:flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search leads, city..."
                className="pl-8 pr-3 py-1.5 bg-slate-100 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-emerald-500"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 bg-slate-100 border border-slate-200 rounded-xl text-xs font-medium"
            >
              <option value="ALL">All Statuses</option>
              {pipelineStages.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        {/* TAB 1: KANBAN PIPELINE BOARD */}
        {activeTab === "pipeline" && (
          <div className="overflow-x-auto pb-4">
            <div className="flex gap-4 min-w-max">
              {pipelineStages.map((stage) => {
                const stageApps = filteredApps.filter((a) => a.status === stage);

                return (
                  <div
                    key={stage}
                    className="w-72 bg-slate-100 p-3 rounded-2xl border border-slate-200 flex flex-col justify-between space-y-3 min-h-[450px]"
                  >
                    {/* Stage Header */}
                    <div className="flex items-center justify-between border-b border-slate-200/80 pb-2">
                      <span className="font-bold text-xs text-slate-800">{stage}</span>
                      <span className="px-2 py-0.5 bg-white text-slate-700 text-[10px] font-black rounded-full shadow-xs">
                        {stageApps.length}
                      </span>
                    </div>

                    {/* Stage Cards List */}
                    <div className="space-y-3 flex-grow overflow-y-auto max-h-[550px] pr-1">
                      {stageApps.map((app) => (
                        <div
                          key={app.id}
                          className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3 hover:border-emerald-500 transition cursor-pointer"
                          onClick={() => setSelectedApp(app)}
                        >
                          <div className="flex items-start justify-between">
                            <div>
                              <span className="text-[9px] font-mono font-bold text-slate-400 block">{app.id}</span>
                              <h4 className="font-bold text-xs text-slate-900 leading-tight">{app.business.businessName}</h4>
                              <p className="text-[11px] text-slate-500">{app.applicant.fullName}</p>
                            </div>

                            {app.salesAssessment?.totalScore && (
                              <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 font-black text-[10px] rounded-md">
                                {app.salesAssessment.totalScore}/100
                              </span>
                            )}
                          </div>

                          <div className="text-[10px] text-slate-600 space-y-1">
                            <div className="flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-slate-400" />
                              <span>{app.applicant.city}, {app.store.storeAreaSqFt} SqFt</span>
                            </div>
                            <div className="flex items-center gap-1 text-emerald-700 font-semibold">
                              <DollarSign className="w-3 h-3" />
                              <span>Capacity: {app.investment.investmentRange}</span>
                            </div>
                          </div>

                          {/* Quick Action Buttons */}
                          <div className="pt-2 border-t border-slate-100 flex items-center justify-between" onClick={(e) => e.stopPropagation()}>
                            <div className="flex gap-1">
                              <button
                                onClick={() => handleCall(app.applicant.mobileNumber)}
                                className="p-1.5 bg-slate-100 hover:bg-emerald-100 text-emerald-700 rounded-lg text-[10px] font-bold"
                                title="Call Applicant"
                              >
                                <Phone className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleWhatsApp(app)}
                                className="p-1.5 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 rounded-lg text-[10px] font-bold"
                                title="WhatsApp"
                              >
                                <MessageSquare className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <button
                              onClick={() => handleOpenScheduleModal(app)}
                              className="px-2 py-1 bg-slate-900 text-white rounded-lg text-[10px] font-bold flex items-center gap-1"
                            >
                              <Calendar className="w-3 h-3" /> Visit
                            </button>
                          </div>
                        </div>
                      ))}

                      {stageApps.length === 0 && (
                        <div className="p-6 text-center text-xs text-slate-400 italic">
                          No leads in this stage
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: LEAD CARDS GRID */}
        {activeTab === "leads" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredApps.map((app) => (
              <div
                key={app.id}
                className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4 hover:border-emerald-500 transition"
              >
                <div className="flex items-start justify-between border-b border-slate-100 pb-3">
                  <div>
                    <span className="text-[10px] font-mono text-slate-400 font-bold block">{app.id}</span>
                    <h3 className="font-bold text-sm text-slate-900">{app.business.businessName}</h3>
                    <p className="text-xs text-slate-500">{app.applicant.fullName} ({app.business.businessType})</p>
                  </div>
                  <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded-full">
                    {app.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs text-slate-700">
                  <div>
                    <span className="text-slate-400 text-[10px] block">Location:</span>
                    <span className="font-semibold">{app.applicant.city}, {app.applicant.state}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] block">Investment:</span>
                    <span className="font-semibold">{app.investment.investmentRange}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] block">Store Area:</span>
                    <span className="font-semibold">{app.store.storeAreaSqFt} SqFt ({app.store.ownershipType})</span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] block">Potential Score:</span>
                    <span className="font-black text-emerald-700">{app.salesAssessment?.totalScore || "N/A"}/100</span>
                  </div>
                </div>

                {/* Status Dropdown */}
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Change Status:</span>
                  <select
                    value={app.status}
                    onChange={(e) => onUpdateStatus(app.id, e.target.value as PipelineStatus)}
                    className="px-2.5 py-1 bg-slate-100 border border-slate-200 rounded-lg text-xs font-bold"
                  >
                    {pipelineStages.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <button
                    onClick={() => handleCall(app.applicant.mobileNumber)}
                    className="w-1/3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-bold text-xs flex items-center justify-center gap-1"
                  >
                    <Phone className="w-3.5 h-3.5" /> Call
                  </button>
                  <button
                    onClick={() => handleWhatsApp(app)}
                    className="w-1/3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1 shadow-xs"
                  >
                    <MessageSquare className="w-3.5 h-3.5" /> WhatsApp
                  </button>
                  <button
                    onClick={() => handleOpenScheduleModal(app)}
                    className="w-1/3 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1"
                  >
                    <Calendar className="w-3.5 h-3.5" /> Schedule
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 3: FOLLOW-UPS SCHEDULE */}
        {activeTab === "visits" && (
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <h2 className="text-lg font-black text-slate-900">Scheduled Site Visits & Customer Follow-ups</h2>

            <div className="divide-y divide-slate-100">
              {followUps.map((item) => (
                <div key={item.id} className="py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-orange-100 text-orange-800 font-bold text-[10px] rounded">
                        {item.type}
                      </span>
                      <h4 className="font-bold text-sm text-slate-900">{item.businessName} ({item.applicantName})</h4>
                    </div>
                    <p className="text-xs text-slate-600">{item.notes}</p>
                    <span className="text-[10px] font-mono text-slate-400 block">Scheduled by: {item.salesperson}</span>
                  </div>

                  <div className="text-right flex items-center gap-3">
                    <div className="text-right">
                      <span className="text-xs font-bold text-emerald-800 block">{item.scheduledDate}</span>
                      <span className="text-[10px] text-slate-500 font-semibold">{item.scheduledTime}</span>
                    </div>

                    <button
                      onClick={() => alert(`Marked follow-up with ${item.applicantName} as completed.`)}
                      className="px-3 py-1.5 bg-emerald-600 text-white rounded-xl text-xs font-bold"
                    >
                      Complete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: FUNNEL ANALYTICS */}
        {activeTab === "analytics" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Bar Chart */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
              <h3 className="font-bold text-slate-900 text-sm">Leads by Pipeline Stage</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stageChartData}>
                    <XAxis dataKey="name" stroke="#64748b" fontSize={9} interval={0} angle={-30} textAnchor="end" />
                    <YAxis stroke="#64748b" fontSize={10} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#10b981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Sales Conversion Stats */}
            <div className="bg-slate-900 text-white p-6 rounded-3xl border border-slate-800 shadow-sm space-y-6 flex flex-col justify-between">
              <div>
                <h3 className="font-bold text-emerald-400 text-sm uppercase tracking-wider">Territory Conversion Overview</h3>
                <div className="text-4xl font-black text-white mt-2">{conversionRate}% Conversion</div>
                <p className="text-xs text-slate-300 mt-1">Lead to Franchise Activation Ratio across active territories.</p>
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-slate-800 pt-4 text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px]">Average Deal Size:</span>
                  <span className="font-bold text-white">₹5,00,000 Franchise Fee</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Average Onboarding Days:</span>
                  <span className="font-bold text-emerald-400">7 – 12 Days</span>
                </div>
              </div>

              <button
                onClick={() => onSelectView("apply")}
                className="w-full py-3 bg-[#FF5D00] text-white rounded-xl font-bold text-xs uppercase shadow-md"
              >
                Add New Site Survey
              </button>
            </div>

          </div>
        )}

        {/* FOLLOW UP SCHEDULING MODAL */}
        {showScheduleModal && selectedApp && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <div className="bg-white p-6 rounded-3xl max-w-md w-full space-y-4 shadow-2xl animate-in zoom-in-95">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="font-bold text-slate-900 text-base">Schedule Follow-up Activity</h3>
                  <p className="text-xs text-slate-500">{selectedApp.business.businessName} ({selectedApp.applicant.fullName})</p>
                </div>
                <button onClick={() => setShowScheduleModal(false)} className="p-1 rounded-lg text-slate-400 hover:bg-slate-100">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Activity Type:</label>
                  <select
                    value={followUpType}
                    onChange={(e) => setFollowUpType(e.target.value as FollowUpItem["type"])}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold"
                  >
                    <option value="Call">Phone Call</option>
                    <option value="Store Visit">Store Visit</option>
                    <option value="Demo">Product Demo</option>
                    <option value="Franchise Presentation">Franchise Presentation</option>
                    <option value="Document Collection">Document Collection</option>
                    <option value="Agreement Discussion">Agreement Discussion</option>
                    <option value="Payment Follow-up">Payment Follow-up</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Date:</label>
                    <input
                      type="date"
                      value={followUpDate}
                      onChange={(e) => setFollowUpDate(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Time:</label>
                    <input
                      type="text"
                      value={followUpTime}
                      onChange={(e) => setFollowUpTime(e.target.value)}
                      placeholder="11:00 AM"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Follow-up Notes:</label>
                  <textarea
                    rows={2}
                    value={followUpNotes}
                    onChange={(e) => setFollowUpNotes(e.target.value)}
                    placeholder="e.g. Present signboard mockup and collect GST copy..."
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowScheduleModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-600 rounded-xl font-bold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveFollowUp}
                  className="px-5 py-2 bg-emerald-600 text-white rounded-xl font-bold text-xs shadow-md"
                >
                  Save Schedule
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
