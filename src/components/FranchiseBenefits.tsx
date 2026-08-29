import React, { useState } from "react";
import { ViewMode, InvestmentRange } from "../types";
import {
  Award,
  TrendingUp,
  Percent,
  ShieldCheck,
  CheckCircle2,
  HelpCircle,
  FileText,
  DollarSign,
  Briefcase,
  Users,
  Headphones,
  Wrench,
  BookOpen,
  Landmark,
  Layers,
  ArrowRight,
  Sparkles,
  Info,
  Download,
  Check
} from "lucide-react";

interface FranchiseBenefitsProps {
  onSelectView: (view: ViewMode) => void;
  franchiseFee: number;
  districtFranchiseFee?: number;
  serviceProfitShare: number;
  districtServiceProfitShare?: number;
  billSavingsProfitShare?: number;
  districtBillSavingsProfitShare?: number;
  productMarginMin: number;
  productMarginMax: number;
}

export const FranchiseBenefits: React.FC<FranchiseBenefitsProps> = ({
  onSelectView,
  franchiseFee,
  districtFranchiseFee = 1000000,
  serviceProfitShare,
  districtServiceProfitShare = 25,
  billSavingsProfitShare = 30,
  districtBillSavingsProfitShare = 50,
  productMarginMin,
  productMarginMax
}) => {
  const [selectedInvestment, setSelectedInvestment] = useState<InvestmentRange>("₹10–25 Lakhs");
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  const handleDownloadProspectus = async () => {
    setIsDownloading(true);
    try {
      // jsPDF and html2canvas are ~576 kB, and this component sits on the landing page.
      // Importing them here means a prospect on a phone downloads them only if they
      // actually ask for the prospectus, rather than on first paint.
      const { generateProspectusPDF } = await import("../utils/prospectusGenerator");

      generateProspectusPDF({
        franchiseFee,
        districtFranchiseFee,
        serviceProfitShare,
        districtServiceProfitShare,
        billSavingsProfitShare,
        districtBillSavingsProfitShare,
        productMarginMin,
        productMarginMax
      });
      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 3500);
    } catch (err) {
      console.error("Failed to generate prospectus PDF:", err);
    } finally {
      setIsDownloading(false);
    }
  };

  const investmentOptions: InvestmentRange[] = [
    "₹5–10 Lakhs",
    "₹10–25 Lakhs",
    "₹25–50 Lakhs",
    "₹50 Lakhs–₹1 Crore",
    "₹1 Crore+"
  ];

  const supportCards = [
    {
      title: "Sales CRM Provided",
      subtitle: "Unite Sales CRM App",
      icon: Briefcase,
      color: "bg-emerald-100 text-emerald-800",
      points: ["Leads & Enquiries", "Customer Directory", "Quotation Generator", "Follow-ups & Reminders", "Sales Pipeline & Conversion"]
    },
    {
      title: "Stock CRM Provided",
      subtitle: "Unite Inventory Engine",
      icon: Layers,
      color: "bg-teal-100 text-teal-800",
      points: ["Real-time Stock Tracking", "Product Catalog", "Inventory Orders", "Availability Check", "Dispatch & Logistics Tracking"]
    },
    {
      title: "Customer Care",
      subtitle: "Centralised Customer Support",
      icon: Headphones,
      color: "bg-orange-100 text-orange-800",
      points: ["Central Toll-Free Enquiry Line", "Service Ticket Escalation", "Warranty Claim Handling", "Customer Feedback Management"]
    },
    {
      title: "Technical Installation",
      subtitle: "Installation Support by Unite",
      icon: Wrench,
      color: "bg-blue-100 text-blue-800",
      points: ["Project Site Survey", "Certified Installation Teams", "Quality & Safety Audits", "Commissioning Support"]
    },
    {
      title: "Technical Support",
      subtitle: "Engineering & System Design",
      icon: FileText,
      color: "bg-purple-100 text-purple-800",
      points: ["System Sizing & Design", "Single Line Diagrams (SLD)", "Product Selection Guidance", "Net Metering Documentation"]
    },
    {
      title: "MSME Training Program",
      subtitle: "Business & Solar Knowledge",
      icon: BookOpen,
      color: "bg-indigo-100 text-indigo-800",
      points: ["Business Operations", "Solar Industry Technicals", "Sales & Negotiation", "Digital Marketing & CRM"]
    },
    {
      title: "Finance Assistance",
      subtitle: "Loan Assistance Program",
      icon: Landmark,
      color: "bg-amber-100 text-amber-800",
      points: ["Bank Loan Guidance", "EMI Options for Customers", "Documentation Checklist", "Tie-ups with Lenders"]
    },
    {
      title: "Subsidy Financing",
      subtitle: "Government Schemes (PM Surya Ghar)",
      icon: Percent,
      color: "bg-emerald-100 text-emerald-800",
      points: ["PM Surya Ghar Portal Help", "Subsidy Eligibility Guidance", "State Solar Policy Updates", "Direct Subsidy Credit Assistance"]
    }
  ];

  return (
    <div className="bg-slate-50 min-h-screen py-10 px-4">
      <div className="container mx-auto max-w-6xl space-y-12">
        
        {/* Header Title */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-3.5 py-1.5 rounded-full uppercase tracking-wider">
              Commercial Structure & Support
            </span>
            <button
              onClick={handleDownloadProspectus}
              disabled={isDownloading}
              className="bg-emerald-900 hover:bg-emerald-800 text-emerald-100 border border-emerald-700 text-xs font-bold px-3.5 py-1.5 rounded-full shadow-sm transition inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {downloadSuccess ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-100" />
                  <span>Prospectus Downloaded!</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5 text-emerald-100" />
                  <span>Download Prospectus PDF</span>
                </>
              )}
            </button>
          </div>
          <h1 className="text-3xl sm:text-4xl font-semibold text-slate-900 tracking-tight">
            Unite Solar Franchise Investment & Benefits
          </h1>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            Transparent investment options, dual revenue streams, and a complete corporate business support system designed to guarantee local success.
          </p>
        </div>

        {/* SECTION 4 & 5: FINANCIAL & EARNING OPPORTUNITY CARDS */}
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          
          {/* FRANCHISE FEE CARD */}
          <div className="lg:col-span-5 text-white rounded-xl p-6 sm:p-8 border border-emerald-500/30 shadow-sm relative overflow-hidden space-y-6 bg-[var(--navy)]">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <span className="text-xs uppercase font-bold text-[var(--on-dark-accent)] tracking-wider">
                  5-Year Franchise Licence
                </span>
                <h3 className="text-xl font-bold text-white mt-1">Franchise Licence Fee</h3>
              </div>
              <div className="p-3 bg-orange-500/20 text-[var(--accent-weak)] rounded-lg border border-orange-500/30">
                <Award className="w-8 h-8" />
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-4xl sm:text-5xl font-semibold text-white">
                ₹{(franchiseFee).toLocaleString("en-IN")}
              </div>
              <p className="text-xs text-slate-300">
                Licence fee valid for <strong>5 Years</strong>. Includes complete store branding, physical marketing kit, CRM access & corporate lead support.
              </p>
            </div>

            {/* DIRECT DELIVERABLES HIGHLIGHT BOX */}
            <div className="p-4 bg-slate-800/80 rounded-lg border border-slate-700/60 space-y-3">
              <span className="text-[11px] font-bold text-[var(--on-dark-accent)] uppercase tracking-widest block border-b border-slate-700 pb-1.5">
                Included Deliverables & Marketing Kit:
              </span>
              <ul className="space-y-2 text-xs text-slate-200">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[var(--on-dark-accent)] shrink-0" />
                  <span><strong className="text-white">Licence Fee</strong> for 5 Years territory rights</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[var(--on-dark-accent)] shrink-0" />
                  <span><strong className="text-white">Board</strong> will be given as per site measurements</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[var(--on-dark-accent)] shrink-0" />
                  <span><strong className="text-white">Brochures</strong> (Product & Solar Solutions catalog)</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[var(--on-dark-accent)] shrink-0" />
                  <span><strong className="text-white">Flyers</strong> (Promotional marketing handouts)</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[var(--on-dark-accent)] shrink-0" />
                  <span><strong className="text-white">Digital Marketing Support</strong> (Local lead ads & SEO)</span>
                </li>
              </ul>
            </div>

            {/* INVESTMENT CAPACITY SELECTION */}
            <div className="space-y-3 pt-2 border-t border-slate-800">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                  Select Planned Investment Capacity:
                </label>
              </div>

              <div className="grid grid-cols-1 gap-2">
                {investmentOptions.map((opt) => (
                  <button
                    key={opt}
                    onClick={() => setSelectedInvestment(opt)}
                    className={`p-3 rounded-xl text-xs font-bold transition flex items-center justify-between ${
                      selectedInvestment === opt
                        ? "bg-emerald-600 text-white shadow-md border border-emerald-400"
                        : "bg-slate-800/80 text-slate-300 hover:bg-slate-800 border border-slate-700/60"
                    }`}
                  >
                    <span>{opt}</span>
                    {selectedInvestment === opt && <CheckCircle2 className="w-4 h-4 text-[var(--on-dark-accent)]" />}
                  </button>
                ))}
              </div>

              <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-[11px] text-amber-200 flex items-start gap-2">
                <Info className="w-4 h-4 text-[var(--warn)] flex-shrink-0 mt-0.5" />
                <span>
                  Note: Do not automatically assume you need maximum capital. We evaluate realistic store readiness & territory requirements.
                </span>
              </div>
            </div>

            <button
              onClick={() => onSelectView("apply")}
              className="w-full py-3.5 bg-[var(--cta)] hover:bg-orange-600 text-white rounded-xl font-bold text-xs uppercase tracking-wider shadow-sm transition flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>START APPLICATION WITH THIS CAPACITY</span>
            </button>
          </div>

          {/* DUAL REVENUE OPPORTUNITIES */}
          <div className="lg:col-span-7 space-y-6">
            
            <div className="bg-white rounded-xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="p-3 bg-emerald-100 text-emerald-800 rounded-lg">
                  <TrendingUp className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-slate-900">Multiple Revenue Streams</h3>
                  <p className="text-xs text-[var(--ink-3)] font-medium">Earn from both services and high-demand solar products</p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                
                {/* Commercial Services Profit Share */}
                <div className="p-5 bg-emerald-50/80 rounded-lg border border-emerald-200 space-y-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-200 text-emerald-900 px-2.5 py-0.5 rounded-full">
                    Commercial Solar Revenue
                  </span>
                  <div className="space-y-1">
                    <div className="text-2xl font-semibold text-emerald-900">
                      {serviceProfitShare}% <span className="text-xs font-bold text-emerald-700">Commercial Installs</span>
                    </div>
                    <div className="text-xs font-semibold text-[var(--ink-3)] uppercase tracking-widest">OR</div>
                    <div className="text-2xl font-semibold text-slate-900">
                      {billSavingsProfitShare}% <span className="text-xs font-bold text-emerald-700">Power Bill Net Savings</span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    Earn <strong className="font-bold text-slate-900">{serviceProfitShare}% profit share</strong> on every commercial installation executed in your area <strong className="font-bold text-slate-900">OR {billSavingsProfitShare}% share on power bill net savings</strong> generated by the installed solar system.
                  </p>
                  <p className="text-[10px] text-[var(--ink-3)] italic border-t border-emerald-200/60 pt-2">
                    *Actual earnings depend on project scale, tariff rates, net metering, and commercial client contract structure.
                  </p>
                </div>

                {/* Product Margins */}
                <div className="p-5 bg-orange-50/60 rounded-lg border border-orange-200 space-y-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-orange-200 text-orange-900 px-2.5 py-0.5 rounded-full">
                    Product Distribution
                  </span>
                  <div className="text-3xl font-semibold text-orange-900">
                    {productMarginMin}%–{productMarginMax}% <span className="text-xs font-bold text-orange-700">Product Margins</span>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    Earn strong product margins across eligible Unite Solar product categories (Modules, Inverters, Batteries, Solar Pumps, EV Charging).
                  </p>
                  <p className="text-[10px] text-[var(--ink-3)] italic border-t border-orange-200/60 pt-2">
                    *Partner products are part of the ecosystem, including selected partner brands like Godrej, subject to category terms. No guaranteed income implied.
                  </p>
                </div>

              </div>

              {/* Summary Advantage Box */}
              <div className="p-4 bg-slate-900 text-white rounded-lg flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <ShieldCheck className="w-8 h-8 text-[var(--on-dark-accent)] flex-shrink-0" />
                  <div>
                    <h4 className="font-bold text-sm text-white">All Commercial Terms Handled Centrally</h4>
                    <p className="text-xs text-slate-300">Clean transparent payouts, invoice generation & direct CRM tracking.</p>
                  </div>
                </div>
                <button
                  onClick={() => onSelectView("calculator")}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 rounded-xl font-bold text-xs whitespace-nowrap transition"
                >
                  Calculate Potential Income
                </button>
              </div>

            </div>

          </div>

        </div>

        {/* SECTION 6: COMPLETE BUSINESS SUPPORT (8 LARGE ICON CARDS) */}
        <div className="space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
              Complete Corporate Support
            </span>
            <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900">
              Everything You Need to Build the Business
            </h2>
            <p className="text-slate-600 text-xs sm:text-sm">
              Unite Solar provides the full technical, operational, training and financing backbone so you can focus on local sales.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {supportCards.map((card, idx) => {
              const IconComp = card.icon;
              return (
                <div
                  key={idx}
                  className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-emerald-500 transition-all space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className={`w-12 h-12 rounded-lg ${card.color} flex items-center justify-center font-bold`}>
                      <IconComp className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-base leading-snug">{card.title}</h3>
                      <p className="text-xs text-emerald-700 font-semibold mt-0.5">{card.subtitle}</p>
                    </div>

                    <ul className="space-y-1.5 pt-2 border-t border-slate-100">
                      {card.points.map((pt, pIdx) => (
                        <li key={pIdx} className="flex items-center gap-2 text-xs text-slate-600">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-2">
                    <span className="text-[11px] font-bold text-[var(--ink-3)] uppercase tracking-wider">
                      Included with Franchise
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* BOTTOM CTA BAR */}
        <div className="text-white p-8 rounded-xl text-center space-y-4 shadow-sm bg-[var(--navy)]">
          <h2 className="text-2xl sm:text-3xl font-semibold">Ready to Start Your Local Solar Empire?</h2>
          <p className="text-emerald-100 text-xs sm:text-sm max-w-2xl mx-auto">
            Take the first step today. Download our comprehensive prospectus or fill out our simple store site survey and franchise application.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <button
              onClick={handleDownloadProspectus}
              disabled={isDownloading}
              className="bg-white/10 hover:bg-white/20 text-white border border-white/20 px-6 py-3.5 rounded-lg font-bold text-xs uppercase tracking-wider transition inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Download className="w-4 h-4 text-[var(--on-dark-accent)]" />
              <span>DOWNLOAD PROSPECTUS BROCHURE</span>
            </button>
            <button
              onClick={() => onSelectView("apply")}
              className="bg-[var(--cta)] hover:bg-orange-600 text-white px-8 py-3.5 rounded-lg font-bold text-xs uppercase tracking-wider shadow-sm transition inline-flex items-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>APPLY FOR UNITE SOLAR FRANCHISE NOW</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
