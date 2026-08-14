import React, { useState } from "react";
import {
  Sun,
  Zap,
  TrendingUp,
  FileText,
  CreditCard,
  ShieldCheck,
  Download,
  PhoneCall,
  CheckCircle2,
  Clock,
  AlertTriangle,
  FileCheck,
  Send,
  Calendar,
  Sparkles,
  RefreshCw,
  Eye,
  Info
} from "lucide-react";
import {
  CustomerPortalProfile,
  CustomerSolarTelemetry,
  CustomerPaymentLedgerItem,
  CustomerDocumentRecord,
  CustomerServiceTicketItem
} from "../types";
import {
  sampleCustomerProfile,
  sampleCustomerTelemetry,
  sampleCustomerLedger,
  sampleCustomerDocuments,
  sampleCustomerTickets,
} from "../data/phase4Data";

interface CustomerAppViewProps {
  onNavigateView?: (view: any) => void;
}

export const CustomerAppView: React.FC<CustomerAppViewProps> = ({ onNavigateView }) => {
  const [activeTab, setActiveTab] = useState<"system" | "payments" | "services" | "documents">("system");
  const [profile] = useState<CustomerPortalProfile>(sampleCustomerProfile);
  const [telemetry, setTelemetry] = useState<CustomerSolarTelemetry>(sampleCustomerTelemetry);
  const [ledger, setLedger] = useState<CustomerPaymentLedgerItem[]>(sampleCustomerLedger);
  const [documents] = useState<CustomerDocumentRecord[]>(sampleCustomerDocuments);
  const [tickets, setTickets] = useState<CustomerServiceTicketItem[]>(sampleCustomerTickets);
  const [showNewServiceModal, setShowNewServiceModal] = useState(false);
  const [showToast, setShowToast] = useState<string | null>(null);

  // New Service Request Form
  const [newTicketForm, setNewTicketForm] = useState({
    category: "PHYSICAL_CLEANING" as const,
    priority: "MEDIUM" as const,
    subject: "",
    description: "",
  });

  const triggerToast = (msg: string) => {
    setShowToast(msg);
    setTimeout(() => setShowToast(null), 4000);
  };

  const handleCreateServiceTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTicketForm.subject) return;

    const newTicket: CustomerServiceTicketItem = {
      id: `TICK-00${tickets.length + 2}`,
      ticketNumber: `US-SRV-2026-0${tickets.length + 413}`,
      category: newTicketForm.category,
      priority: newTicketForm.priority,
      status: "OPEN",
      subject: newTicketForm.subject,
      description: newTicketForm.description,
      createdDate: new Date().toISOString().split("T")[0],
      assignedEngineerName: "Assigned within 2 Hours (SLA)",
      assignedEngineerMobile: profile.franchiseMobile,
      scheduledVisitDate: new Date(Date.now() + 86400000).toISOString().split("T")[0],
    };

    setTickets([newTicket, ...tickets]);
    setShowNewServiceModal(false);
    setNewTicketForm({
      category: "PHYSICAL_CLEANING",
      priority: "MEDIUM",
      subject: "",
      description: "",
    });
    triggerToast(`Service Request #${newTicket.ticketNumber} Logged! Engineer assigned with 8h SLA.`);
  };

  return (
    <div id="unite-customer-app-container" className="min-h-screen bg-slate-950 text-slate-100 pb-20">
      {/* Toast Notification */}
      {showToast && (
        <div className="fixed top-6 right-6 z-50 bg-emerald-600 text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 border border-emerald-400 animate-bounce">
          <CheckCircle2 className="w-5 h-5" />
          <span className="font-semibold text-sm">{showToast}</span>
        </div>
      )}

      {/* Customer Header */}
      <header className="sticky top-0 z-40 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-4 py-3">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 font-bold shadow-inner">
              <Sun className="w-6 h-6 animate-spin-slow" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-base text-white tracking-wide">Unite Solar Customer Portal</h1>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 rounded-full">
                  10 kW Plant Active
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Welcome back, <strong className="text-slate-200">{profile.customerName}</strong> (K-No: {profile.consumerKNumber})
              </p>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-2">
            <button
              id="customer-request-service-btn"
              onClick={() => setShowNewServiceModal(true)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold rounded-lg transition-all shadow-md shadow-amber-500/20"
            >
              <PhoneCall className="w-4 h-4" />
              Request Service / AMC
            </button>
          </div>
        </div>

        {/* Customer Portal Tabs */}
        <div className="max-w-5xl mx-auto flex items-center gap-1 mt-3 overflow-x-auto no-scrollbar border-t border-slate-800/60 pt-2">
          {[
            { id: "system", label: "My Solar System", icon: Zap },
            { id: "payments", label: "My Payments & Invoices", icon: CreditCard },
            { id: "services", label: `Service & AMC (${tickets.length})`, icon: ShieldCheck },
            { id: "documents", label: `My Documents (${documents.length})`, icon: FileText },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`customer-tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg whitespace-nowrap transition-all ${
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

      <main className="max-w-5xl mx-auto px-4 py-6 space-y-6">
        {/* ===================== TAB 1: MY SOLAR SYSTEM ===================== */}
        {activeTab === "system" && (
          <div className="space-y-6">
            {/* Live vs Estimated Telemetry Status Banner */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center font-bold">
                  <Zap className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold text-white">Live Solar Power Generation</h2>
                    {telemetry.telemetryMode === "LIVE_CONNECTED" ? (
                      <span className="text-[10px] font-bold px-2 py-0.5 bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 rounded-full flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                        LIVE INVERTER SYNC
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold px-2 py-0.5 bg-amber-500/20 text-amber-400 border border-amber-500/40 rounded-full flex items-center gap-1">
                        <Info className="w-3 h-3" />
                        ESTIMATED / UNAVAILABLE
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {telemetry.inverterBrand} (S/N: {telemetry.inverterSerialNumber}) • DISCOM: {profile.discomName}
                  </p>
                </div>
              </div>

              {/* Simulation / Mode Switcher for Honest Data Policy */}
              <div className="flex items-center gap-2 self-stretch md:self-auto">
                <button
                  id="customer-telemetry-toggle-btn"
                  onClick={() => {
                    const newMode = telemetry.telemetryMode === "LIVE_CONNECTED" ? "ESTIMATED_UNAVAILABLE" : "LIVE_CONNECTED";
                    setTelemetry({
                      ...telemetry,
                      telemetryMode: newMode,
                      systemStatus: newMode === "LIVE_CONNECTED" ? "OPTIMAL" : "ESTIMATING",
                    });
                    triggerToast(`Switched inverter telemetry mode to: ${newMode}`);
                  }}
                  className="w-full md:w-auto px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 font-semibold rounded-lg border border-slate-700 flex items-center justify-center gap-1.5 transition-all"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-amber-400" />
                  Toggle Telemetry Connection Mode
                </button>
              </div>
            </div>

            {/* Inverter Metrics Dashboard */}
            {telemetry.telemetryMode === "LIVE_CONNECTED" ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg">
                  <span className="text-xs text-slate-400 font-medium">Instant Power Output</span>
                  <div className="text-2xl font-bold text-emerald-400 mt-1">{telemetry.liveCurrentKw} kW</div>
                  <p className="text-[11px] text-slate-400 mt-1">78.4% of 10 kW rated peak</p>
                </div>
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg">
                  <span className="text-xs text-slate-400 font-medium">Today's Generation</span>
                  <div className="text-2xl font-bold text-amber-400 mt-1">{telemetry.todayGenerationKwh} kWh</div>
                  <p className="text-[11px] text-emerald-400 mt-1">+4.2 units above avg</p>
                </div>
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg">
                  <span className="text-xs text-slate-400 font-medium">Monthly Generation</span>
                  <div className="text-2xl font-bold text-white mt-1">1,284 kWh</div>
                  <p className="text-[11px] text-slate-400 mt-1">August 2026</p>
                </div>
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg">
                  <span className="text-xs text-slate-400 font-medium">Cumulative Savings</span>
                  <div className="text-2xl font-bold text-emerald-400 mt-1">₹{telemetry.lifetimeSavingsInr.toLocaleString("en-IN")}</div>
                  <p className="text-[11px] text-slate-400 mt-1">CO₂ Avoided: {telemetry.lifetimeCo2AvoidedKg} kg</p>
                </div>
              </div>
            ) : (
              <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-6 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-white">Live Inverter API Stream Unavailable</h3>
                <p className="text-xs text-slate-300 max-w-xl mx-auto">
                  In compliance with Unite Solar's Honest Data Policy, estimated data is never presented as live telemetry. Your local WiFi dongle is currently offline or awaiting cloud sync credentials.
                </p>
                <div className="pt-2 flex justify-center gap-3">
                  <button
                    onClick={() => triggerToast("Inverter WiFi Dongle Setup Guide sent to your WhatsApp!")}
                    className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg shadow-md"
                  >
                    WiFi Dongle Setup Instructions
                  </button>
                </div>
              </div>
            )}

            {/* Plant Specifications & Assigned Franchise Dossier */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
                <h3 className="font-bold text-sm text-white flex items-center gap-2">
                  <Sun className="w-4 h-4 text-amber-400" />
                  Installed Equipment Specifications
                </h3>
                <div className="space-y-2 text-xs divide-y divide-slate-800/60">
                  <div className="flex justify-between py-1.5">
                    <span className="text-slate-400">Total System Capacity:</span>
                    <span className="font-semibold text-white">10.0 kW Grid-Tie Rooftop</span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span className="text-slate-400">Solar PV Modules:</span>
                    <span className="font-semibold text-white">18x Waaree 550W Mono PERC Bifacial</span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span className="text-slate-400">Solar Inverter:</span>
                    <span className="font-semibold text-white">Godrej 10kW 3-Phase Smart Inverter</span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span className="text-slate-400">Mounting Structure:</span>
                    <span className="font-semibold text-white">Elevated HDG Super-Structure (2.0m)</span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span className="text-slate-400">DISCOM Net-Meter:</span>
                    <span className="font-semibold text-emerald-400">Commissioned (Bi-directional JVVNL)</span>
                  </div>
                </div>
              </div>

              {/* Assigned Franchise & Support Point */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
                <h3 className="font-bold text-sm text-white flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  Your Local Service & Franchise Hub
                </h3>
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 text-xs">
                  <div className="font-bold text-white text-sm">{profile.allocatedFranchiseStore}</div>
                  <p className="text-slate-400">Dedicated local authorized dealer for all maintenance, cleaning & warranties.</p>
                  <div className="pt-2 flex items-center justify-between text-slate-300">
                    <span>Direct Helpline:</span>
                    <span className="font-bold text-amber-400">{profile.franchiseMobile}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => triggerToast(`Dialing franchise store at ${profile.franchiseMobile}...`)}
                    className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg flex items-center justify-center gap-1.5 transition-all"
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                    Call Franchise Hub
                  </button>
                  <button
                    onClick={() => setShowNewServiceModal(true)}
                    className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs rounded-lg flex items-center justify-center gap-1.5 transition-all"
                  >
                    <Calendar className="w-3.5 h-3.5 text-amber-400" />
                    Book Free AMC Visit
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ===================== TAB 2: MY PAYMENTS & INVOICES ===================== */}
        {activeTab === "payments" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-white">Payment Milestones & Tax Invoices</h2>
                <p className="text-xs text-slate-400">Transparent GST invoices, digital payment receipts, and milestone settlements.</p>
              </div>
              <div className="text-right">
                <span className="text-xs text-slate-400">Total Project Value</span>
                <div className="text-base font-bold text-emerald-400">₹5,90,000 (100% Settled)</div>
              </div>
            </div>

            <div className="space-y-3">
              {ledger.map((item) => (
                <div key={item.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 shadow-lg">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-amber-400 font-bold">{item.invoiceNumber}</span>
                        <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded font-bold">
                          {item.paymentStatus}
                        </span>
                      </div>
                      <h4 className="font-bold text-sm text-white mt-1">{item.milestoneTitle}</h4>
                    </div>
                    <div className="text-left sm:text-right">
                      <div className="text-lg font-bold text-white">₹{item.totalAmountInr.toLocaleString("en-IN")}</div>
                      <span className="text-[11px] text-slate-400">Incl 18% GST (₹{item.taxGstInr.toLocaleString("en-IN")})</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between text-xs text-slate-400 pt-1 gap-2">
                    <div>
                      <span>Payment Mode: </span>
                      <strong className="text-slate-200">{item.paymentMode}</strong> ({item.transactionRef})
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => triggerToast(`Downloading Tax Invoice ${item.invoiceNumber}...`)}
                        className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg flex items-center gap-1.5 transition-all"
                      >
                        <Download className="w-3.5 h-3.5 text-amber-400" />
                        Invoice PDF
                      </button>
                      <button
                        onClick={() => triggerToast(`Downloading Official Payment Receipt for ${item.invoiceNumber}...`)}
                        className="px-3 py-1.5 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 rounded-lg flex items-center gap-1.5 transition-all"
                      >
                        <FileCheck className="w-3.5 h-3.5" />
                        Payment Receipt
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===================== TAB 3: SERVICES & AMC ===================== */}
        {activeTab === "services" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-white">Customer Support & Annual Maintenance (AMC)</h2>
                <p className="text-xs text-slate-400">5-Year comprehensive plant maintenance with scheduled quarterly inspections.</p>
              </div>
              <button
                id="customer-book-amc-btn"
                onClick={() => setShowNewServiceModal(true)}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg transition-all flex items-center gap-1.5 shadow-md shadow-amber-500/20 self-start sm:self-auto"
              >
                <PhoneCall className="w-4 h-4" />
                Book Service Visit
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                <span className="text-xs text-slate-400">AMC Package</span>
                <div className="text-base font-bold text-emerald-400 mt-1">5-Year Gold Free AMC</div>
                <p className="text-[11px] text-slate-400 mt-1">Valid until April 2031</p>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                <span className="text-xs text-slate-400">Next Scheduled Visit</span>
                <div className="text-base font-bold text-white mt-1">22 October 2026</div>
                <p className="text-[11px] text-amber-400 mt-1">Quarterly health check & cleaning</p>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                <span className="text-xs text-slate-400">Service SLA Guarantee</span>
                <div className="text-base font-bold text-white mt-1">Under 8 Hours</div>
                <p className="text-[11px] text-emerald-400 mt-1">Priority franchise dispatch</p>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
              <h3 className="font-bold text-sm text-white">Service History & Ticket Log</h3>
              <div className="space-y-3">
                {tickets.map((ticket) => (
                  <div key={ticket.id} className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-amber-400 font-bold">{ticket.ticketNumber}</span>
                        <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded">
                          {ticket.category}
                        </span>
                      </div>
                      <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded font-bold">
                        {ticket.status}
                      </span>
                    </div>
                    <div className="font-semibold text-white text-sm">{ticket.subject}</div>
                    <p className="text-slate-400 leading-relaxed">{ticket.description}</p>
                    {ticket.resolutionRemarks && (
                      <div className="mt-2 p-2.5 bg-emerald-950/40 border border-emerald-800/40 rounded-lg text-emerald-300">
                        <strong className="text-white">Engineer Resolution:</strong> {ticket.resolutionRemarks}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ===================== TAB 4: MY DOCUMENTS & WARRANTIES ===================== */}
        {activeTab === "documents" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-white">Centralized Digital Document Vault</h2>
                <p className="text-xs text-slate-400">Legally executed contracts, OEM warranties, and DISCOM commissioning certificates.</p>
              </div>
              <button
                onClick={() => triggerToast("All 5 documents zipped and sent to your registered email!")}
                className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs rounded-lg transition-all flex items-center gap-1.5 border border-slate-700 self-start sm:self-auto"
              >
                <Download className="w-4 h-4 text-amber-400" />
                Download Complete Vault (ZIP)
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {documents.map((doc) => (
                <div key={doc.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 shadow-lg flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/30">
                        {doc.documentCategory}
                      </span>
                      {doc.eSignStatus === "SIGNED" && (
                        <span className="text-[10px] font-bold text-emerald-400 flex items-center gap-1 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30">
                          <CheckCircle2 className="w-3 h-3" /> E-SIGNED
                        </span>
                      )}
                    </div>
                    <h4 className="font-bold text-sm text-white mt-2">{doc.title}</h4>
                    <p className="text-xs text-slate-400 font-mono mt-1">{doc.fileName} ({doc.fileSizeBytes})</p>
                  </div>

                  <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400">Date: {doc.uploadDate}</span>
                    <button
                      onClick={() => triggerToast(`Downloaded ${doc.title}!`)}
                      className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg transition-all flex items-center gap-1 shadow-md shadow-amber-500/20"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* ===================== MODAL: BOOK SERVICE REQUEST ===================== */}
      {showNewServiceModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-amber-400" />
                Book Solar Service / Inspection
              </h3>
              <button
                onClick={() => setShowNewServiceModal(false)}
                className="text-slate-400 hover:text-white text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateServiceTicket} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Service Category</label>
                <select
                  value={newTicketForm.category}
                  onChange={(e) => setNewTicketForm({ ...newTicketForm, category: e.target.value as any })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                >
                  <option value="PHYSICAL_CLEANING">Quarterly Routine Panel Dust Cleaning</option>
                  <option value="GENERATION_DROP">Generation Drop / Shading Investigation</option>
                  <option value="INVERTER_FAULT">Inverter Error Code / Red LED Alert</option>
                  <option value="GRID_METER_ISSUE">DISCOM Net-Meter Billing Discrepancy</option>
                  <option value="AMC_ROUTINE_CHECK">Comprehensive Electrical & Structure Audit</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Subject / Summary *</label>
                <input
                  type="text"
                  required
                  value={newTicketForm.subject}
                  onChange={(e) => setNewTicketForm({ ...newTicketForm, subject: e.target.value })}
                  placeholder="e.g. Requesting weekend cleaning visit"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Details & Preferred Date/Time</label>
                <textarea
                  rows={3}
                  value={newTicketForm.description}
                  onChange={(e) => setNewTicketForm({ ...newTicketForm, description: e.target.value })}
                  placeholder="Please specify any error code displayed on the inverter screen or preferred time..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowNewServiceModal(false)}
                  className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg shadow-md shadow-amber-500/20"
                >
                  Submit Request (8h SLA)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
