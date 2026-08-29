import React, { useState } from "react";
import { ViewMode, BusinessType } from "../types";
import {
  Sun,
  Zap,
  Building,
  Factory,
  Home,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  ArrowRight,
  Store,
  Sparkles,
  Award,
  Users,
  ShieldAlert,
  Wrench,
  Cpu,
  Layers,
  ShoppingBag,
  HelpCircle,
  MessageSquareQuote,
  Check,
  PhoneCall,
  AlertTriangle
} from "lucide-react";

interface SalesPresentationProps {
  onSelectView: (view: ViewMode) => void;
  onSelectCategory?: (category: BusinessType) => void;
}

export const SalesPresentation: React.FC<SalesPresentationProps> = ({
  onSelectView,
  onSelectCategory
}) => {
  const [activeSlide, setActiveSlide] = useState<number>(1);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showSalesScript, setShowSalesScript] = useState<boolean>(true);

  const categories: { name: BusinessType; desc: string; icon: string; count: string }[] = [
    { name: "Electrical Store", desc: "Existing electrical shops selling wires, switches & lighting.", icon: "⚡", count: "High Synergy" },
    { name: "Electrical Dealer", desc: "Wholesale & retail electrical component distributors.", icon: "🔌", count: "High Synergy" },
    { name: "Hardware Store", desc: "Local hardware & tools dealers with contractor clientele.", icon: "🛠️", count: "Strong Reach" },
    { name: "Inverter Dealer", desc: "Home inverter & UPS shops expanding into solar hybrid.", icon: "🔋", count: "Direct Match" },
    { name: "Battery Dealer", desc: "Automotive & tubular battery dealers looking for BESS.", icon: "🪫", count: "Direct Match" },
    { name: "Pump Dealer", desc: "Agricultural & submersible water pump suppliers.", icon: "🚰", count: "Solar Pumps" },
    { name: "Building Material Dealer", desc: "Cement, steel, roofing sheet & glass suppliers.", icon: "🏗️", count: "Strong Footfall" },
    { name: "Appliance Dealer", desc: "Consumer electronics, AC & home appliance stores.", icon: "📺", count: "Growing Demand" },
    { name: "Industrial Electrical Supplier", desc: "Suppliers servicing factories & commercial buildings.", icon: "🏭", count: "Commercial" },
    { name: "Existing Solar Dealer", desc: "Independent solar vendors seeking brand & backend scale.", icon: "☀️", count: "Expert Level" },
    { name: "Contractor", desc: "Electrical, civil, rooftop & MEP contractors.", icon: "👷", count: "Project Based" },
    { name: "Other Local Business", desc: "Entrepreneurs & commercial shop owners seeking new venture.", icon: "🏢", count: "New Opportunity" }
  ];

  const handleCategoryClick = (catName: BusinessType) => {
    setSelectedCategory(catName);
    if (onSelectCategory) onSelectCategory(catName);
    onSelectView("apply");
  };

  // Sales Script & Guidance metadata for Phase 2 Pilot field sales reps
  const salesGuidance = {
    1: {
      title: "Slide 1: The Opportunity",
      whatToShow: "Rising local electricity bills, PM Surya Ghar ₹78,000 subsidy, ₹2–5 Cr annual district solar market size.",
      whatToSay: "“Sir, solar is no longer just a luxury. With rising power tariffs and Central Government rooftop subsidies, your daily customers are actively looking for reliable solar solutions right here in this market.”",
      keyQuestion: "“Do you already have customers asking about solar panels, inverters, or battery backup?”",
      recommendedAction: "Confirm the shop owner’s customer footfall and gauge their familiarity with rooftop solar demand.",
      complianceNote: "Never promise fixed returns. Highlight expanding market demand and policy tailwinds."
    },
    2: {
      title: "Slide 2: Commercial Model & Partner Ecosystem",
      whatToShow: "₹5 Lakh Unit Store Fee, 20% Net Profit Share on Eligible Services, 6–10% Product Margin range, full tech/stock/installation backend.",
      whatToSay: "“With a ₹5 Lakh franchise fee, you receive an authorized 5-year partnership, store glow signboard, CRM & Stock software, MSME certified training, consumer solar loan facilitation, and complete engineering & installation support from Unite Solar HQ.”",
      keyQuestion: "“How do we handle installation if I don't have solar engineers?” -> “Unite Solar handles the site engineering, design drawings, and technical commissioning while you close the local customer.”",
      recommendedAction: "Walk through the deliverables (Store Signboard, Brochures, CRM, Technical Team) and click 'I'm Interested' to capture lead details.",
      complianceNote: "Explain that profit sharing applies to eligible commercial/utility services as per commercial policy."
    },
    3: {
      title: "Slide 3: Who Can Become a Partner",
      whatToShow: "Category matching for Electrical, Battery, Hardware, Pump, and Appliance dealers.",
      whatToSay: "“Because you already operate a physical store with footfall and local trust, you are the ideal Unite Solar partner. You don't need to rebuild a business from scratch; solar seamlessly adds an extra high-ticket revenue stream to your existing shop.”",
      keyQuestion: "“How quickly can my store get started?” -> “Application takes 10 minutes, store survey takes 24 hours, and upon verification & fee payment, onboarding takes under 7 days.”",
      recommendedAction: "Select their specific business category card below and click 'I'M INTERESTED — START FRANCHISE APPLICATION' to initiate the 10-minute digital form.",
      complianceNote: "Confirm applicant understands that franchise fee readiness and a physical store presence are required."
    }
  }[activeSlide as 1 | 2 | 3];

  return (
    <div className="bg-slate-50 min-h-screen py-10 px-4">
      <div className="container mx-auto max-w-5xl">
        
        {/* Pitch Deck Navigation Header */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6 bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3 overflow-x-auto w-full sm:w-auto pb-2 sm:pb-0">
            <span className="text-[10px] font-bold text-[var(--ink-3)] uppercase tracking-widest px-1 shrink-0">
              Presentation Deck:
            </span>
            <button
              onClick={() => setActiveSlide(1)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 shrink-0 ${
                activeSlide === 1
                  ? "bg-emerald-600 text-white shadow-sm shadow-emerald-200"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              <span className="opacity-70">01</span>
              <span>The Opportunity</span>
            </button>
            <button
              onClick={() => setActiveSlide(2)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 shrink-0 ${
                activeSlide === 2
                  ? "bg-emerald-600 text-white shadow-sm shadow-emerald-200"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              <span className="opacity-70">02</span>
              <span>Become a Partner</span>
            </button>
            <button
              onClick={() => setActiveSlide(3)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 shrink-0 ${
                activeSlide === 3
                  ? "bg-emerald-600 text-white shadow-sm shadow-emerald-200"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              <span className="opacity-70">03</span>
              <span>Who Can Join?</span>
            </button>
          </div>

          <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
            <button
              onClick={() => setShowSalesScript(!showSalesScript)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                showSalesScript
                  ? "bg-amber-100 text-amber-900 border border-amber-300"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
              title="Toggle Field Sales Script & Guidance Panel"
            >
              <MessageSquareQuote className="w-3.5 h-3.5" />
              <span>{showSalesScript ? "Hide Sales Script" : "Show Sales Script"}</span>
            </button>

            {/* Segmented Progress Indicator */}
            <div className="flex gap-1.5 items-center">
              <div className={`w-8 h-1.5 rounded-full transition-all ${activeSlide >= 1 ? "bg-emerald-600" : "bg-slate-200"}`}></div>
              <div className={`w-8 h-1.5 rounded-full transition-all ${activeSlide >= 2 ? "bg-emerald-600" : "bg-slate-200"}`}></div>
              <div className={`w-8 h-1.5 rounded-full transition-all ${activeSlide >= 3 ? "bg-emerald-600" : "bg-slate-200"}`}></div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveSlide((prev) => Math.max(1, prev - 1))}
                disabled={activeSlide === 1}
                className="p-2 rounded-xl border border-slate-200 bg-white text-slate-600 disabled:opacity-40 hover:bg-slate-100"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <span className="text-xs font-bold text-[var(--ink-3)]">{activeSlide} / 3</span>
              <button
                onClick={() => setActiveSlide((prev) => Math.min(3, prev + 1))}
                disabled={activeSlide === 3}
                className="p-2 rounded-xl border border-slate-200 bg-white text-slate-600 disabled:opacity-40 hover:bg-slate-100"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* FIELD SALES SCRIPT & GUIDANCE PANEL (PHASE 2 REAL-WORLD PILOT) */}
        {showSalesScript && salesGuidance && (
          <div className="mb-6 rounded-xl p-5 border border-amber-200 shadow-sm space-y-3 animate-in fade-in duration-200 bg-[var(--surface-2)]">
            <div className="flex items-center justify-between border-b border-amber-200/60 pb-2">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-md bg-[var(--warn-weak)] text-[var(--warn)] font-semibold text-[10px] uppercase tracking-wider">
                  FIELD SALES SCRIPT & GUIDANCE
                </span>
                <span className="text-xs font-bold text-amber-950">{salesGuidance.title}</span>
              </div>
              <span className="text-[11px] font-semibold text-amber-700">Pilot Salesperson Companion</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div className="bg-white/80 p-3 rounded-lg border border-amber-200/60 space-y-1">
                <span className="text-[10px] font-semibold uppercase text-amber-800 tracking-wider block">1. What to Show</span>
                <p className="text-slate-700 font-medium leading-relaxed">{salesGuidance.whatToShow}</p>
              </div>

              <div className="bg-white/80 p-3 rounded-lg border border-amber-200/60 space-y-1">
                <span className="text-[10px] font-semibold uppercase text-amber-800 tracking-wider block">2. What to Say</span>
                <p className="text-slate-800 font-bold italic leading-relaxed">{salesGuidance.whatToSay}</p>
              </div>

              <div className="bg-white/80 p-3 rounded-lg border border-amber-200/60 space-y-1">
                <span className="text-[10px] font-semibold uppercase text-amber-800 tracking-wider block">3. Key Customer Question</span>
                <p className="text-slate-700 font-medium leading-relaxed">{salesGuidance.keyQuestion}</p>
              </div>

              <div className="bg-white/80 p-3 rounded-lg border border-amber-200/60 space-y-1">
                <span className="text-[10px] font-semibold uppercase text-amber-800 tracking-wider block">4. Recommended Next Action</span>
                <p className="text-emerald-800 font-bold leading-relaxed">{salesGuidance.recommendedAction}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1 text-[11px] text-amber-800 font-medium">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>Compliance Mandate: {salesGuidance.complianceNote}</span>
            </div>
          </div>
        )}

        {/* SLIDE 01: THE OPPORTUNITY */}
        {activeSlide === 1 && (
          <div className="bg-white rounded-xl p-6 sm:p-10 border border-slate-200 shadow-sm space-y-8 animate-in fade-in duration-300">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-lg bg-orange-50 text-[var(--warn)] font-semibold flex items-center justify-center text-lg">
                  01
                </span>
                <div>
                  <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900">The Opportunity</h2>
                  <p className="text-xs text-[var(--ink-3)] font-medium">Solar is the Largest Business Transformation in Local Markets</p>
                </div>
              </div>
              <span className="bg-emerald-50 text-emerald-700 text-xs font-bold px-3 py-1 rounded-full border border-emerald-200">
                Market Boom
              </span>
            </div>

            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div className="space-y-4">
                <h3 className="text-xl sm:text-2xl font-bold text-slate-900 leading-tight">
                  Solar is becoming a major local business opportunity across every town and district.
                </h3>
                <p className="text-slate-600 text-sm leading-relaxed">
                  Rising electricity tariffs, government rooftop subsidies (such as <strong className="text-slate-900">PM Surya Ghar Yojana</strong>), and falling solar tech costs have created massive demand among local shopkeepers, homeowners, factories, and farms.
                </p>

                <div className="space-y-3 pt-2">
                  <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200/80 flex items-start gap-3">
                    <div className="p-2 bg-emerald-100 text-emerald-700 rounded-xl mt-0.5">
                      <Home className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">Residential Rooftop Solar</h4>
                      <p className="text-xs text-[var(--ink-3)]">3kW to 10kW systems supported by up to ₹78,000 Govt subsidy.</p>
                    </div>
                  </div>

                  <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200/80 flex items-start gap-3">
                    <div className="p-2 bg-orange-100 text-orange-700 rounded-xl mt-0.5">
                      <Factory className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">Commercial & Industrial (C&I)</h4>
                      <p className="text-xs text-[var(--ink-3)]">20kW to 500kW rooftop projects for factories, hotels & schools.</p>
                    </div>
                  </div>

                  <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200/80 flex items-start gap-3">
                    <div className="p-2 bg-teal-100 text-teal-700 rounded-xl mt-0.5">
                      <Zap className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">Solar Water Pumps & Storage</h4>
                      <p className="text-xs text-[var(--ink-3)]">Agricultural solar pumps & Lithium BESS battery storage energy backup.</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Visual Card Side */}
              <div className="rounded-xl p-6 text-white space-y-6 relative overflow-hidden shadow-sm bg-[var(--navy)]">
                <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/20 rounded-full blur-2xl"></div>

                <div className="inline-flex items-center gap-2 bg-white/10 px-3 py-1 rounded-full text-xs font-semibold">
                  <Sun className="w-4 h-4 text-[var(--on-dark-amber)]" />
                  <span>Rapid Growth Market</span>
                </div>

                <div className="space-y-2">
                  <span className="text-xs text-slate-300 uppercase tracking-wider font-bold">Estimated Local Market Demand</span>
                  <div className="text-4xl font-semibold text-[var(--on-dark-accent)]">₹2 – 5 Crores+</div>
                  <p className="text-xs text-slate-300">Annual solar project volume in an average tier-2 or tier-3 district.</p>
                </div>

                <div className="p-4 bg-white/10 rounded-lg border border-white/15 space-y-2">
                  <span className="text-xs font-bold text-[var(--on-dark-amber)] uppercase">Why Local Dealers Win:</span>
                  <p className="text-xs text-slate-200 leading-relaxed">
                    Local customers prefer buying solar from a trusted nearby store with a physical presence rather than an unverified online vendor.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
                  <button
                    onClick={() => setActiveSlide(2)}
                    className="w-full py-3.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold text-xs uppercase tracking-wider transition flex items-center justify-center gap-2 border border-slate-700"
                  >
                    <span>Next: Partner Model</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => onSelectView("apply")}
                    className="w-full py-3.5 bg-[var(--cta)] hover:bg-orange-600 text-white rounded-xl font-bold text-xs uppercase tracking-wider transition flex items-center justify-center gap-2 shadow-sm shadow-orange-500/20"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>I'M INTERESTED</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SLIDE 02: BECOME A UNITE SOLAR FRANCHISE PARTNER */}
        {activeSlide === 2 && (
          <div className="bg-white rounded-xl p-6 sm:p-10 border border-slate-200 shadow-sm space-y-8 animate-in fade-in duration-300">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-700 font-semibold flex items-center justify-center text-lg">
                  02
                </span>
                <div>
                  <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900">Become a Partner</h2>
                  <p className="text-xs text-[var(--ink-3)] font-medium">Build Your Local Solar Business with Established Technology & Brand Ecosystem</p>
                </div>
              </div>
              <span className="bg-orange-50 text-orange-700 text-xs font-bold px-3 py-1 rounded-full border border-orange-200">
                Complete Ecosystem
              </span>
            </div>

            {/* Dual Revenue Model Highlight Banner */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="p-5 bg-emerald-700 rounded-lg text-white shadow-sm shadow-emerald-100 relative overflow-hidden">
                <div className="absolute -right-4 -bottom-4 w-20 h-20 bg-white opacity-10 rounded-full"></div>
                <p className="text-[10px] font-bold uppercase tracking-widest opacity-80 mb-1">Unit Store Franchise (₹5 Lakhs Fee)</p>
                <h3 className="text-xl font-semibold mb-1">20% Net Profit Share</h3>
                <p className="text-xs opacity-90 font-medium">Earn 20% Net Profit Share on eligible services + 6–10% product margin range.</p>
              </div>

              <div className="p-5 rounded-lg text-white shadow-sm shadow-slate-200 border-2 border-orange-500 relative overflow-hidden bg-[var(--navy)]">
                <div className="absolute top-0 right-0 bg-[var(--cta)] text-white text-[9px] font-semibold uppercase tracking-widest px-3 py-1 rounded-bl-xl">
                  MASTER RIGHTS
                </div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-[var(--on-dark-amber)] mb-1">District Master Rights (₹10 Lakhs Fee)</p>
                <h3 className="text-xl font-semibold mb-1">25% Profit + 50% Bill Savings</h3>
                <p className="text-xs text-slate-300 font-medium leading-relaxed">
                  25% Net Profit Share, 50% Power Bill Share, Company Leads Revenue Shared + 12.5% Inter-Territorial Business.
                </p>
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              
              <div className="p-6 bg-slate-50 rounded-lg border border-slate-200 space-y-3 hover:border-emerald-500 transition">
                <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                  <Cpu className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-slate-900 text-base">Technology & Systems</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Access Unite Solar’s proprietary Sales CRM, Stock Management app, solar quotation generator, and solar design tools.
                </p>
              </div>

              <div className="p-6 bg-slate-50 rounded-lg border border-slate-200 space-y-3 hover:border-emerald-500 transition">
                <div className="w-12 h-12 rounded-xl bg-orange-100 text-orange-700 flex items-center justify-center font-bold">
                  <Wrench className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-slate-900 text-base">Technical & Installation</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  You don’t need an engineering degree. Unite Solar provides installation engineering, site design, and technical execution.
                </p>
              </div>

              <div className="p-6 bg-slate-50 rounded-lg border border-slate-200 space-y-3 hover:border-emerald-500 transition">
                <div className="w-12 h-12 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center font-bold">
                  <Award className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-slate-900 text-base">Branding & Deliverables</h3>
                <p className="text-xs text-slate-600 leading-relaxed mb-2">
                  Complete store kit provided with your <strong>5-Year Licence Fee</strong>:
                </p>
                <ul className="text-xs text-slate-700 space-y-1 font-medium">
                  <li>• Official Glow Sign Board given as per site</li>
                  <li>• Sales Brochures & Technical catalogs</li>
                  <li>• Promotional Flyers for local distribution</li>
                  <li>• Digital Marketing Support & Loan Facilitation</li>
                </ul>
              </div>

            </div>

            {/* Core Value Summary Bar */}
            <div className="bg-emerald-900 text-white p-6 rounded-lg flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <p className="font-bold text-base text-white">
                  You manage local customer relationships & sales;
                </p>
                <p className="text-xs text-slate-200 mt-0.5">
                  Unite Solar backs you with supply chain, warranty, design, technical execution & loan assistance.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setActiveSlide(3)}
                  className="bg-slate-800 hover:bg-slate-700 text-white px-5 py-3 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center gap-2 border border-slate-600"
                >
                  <span>Who Can Join?</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onSelectView("apply")}
                  className="bg-[var(--cta)] hover:bg-orange-600 text-white px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-sm shadow-orange-500/20"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>I'M INTERESTED</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* SLIDE 03: WHO CAN BECOME A PARTNER? */}
        {activeSlide === 3 && (
          <div className="bg-white rounded-xl p-6 sm:p-10 border border-slate-200 shadow-sm space-y-8 animate-in fade-in duration-300">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-lg bg-teal-100 text-teal-700 font-semibold flex items-center justify-center text-lg">
                  03
                </span>
                <div>
                  <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900">Who Can Become a Partner?</h2>
                  <p className="text-xs text-[var(--ink-3)] font-medium">Existing Shop Owners & Dealers are Preferred Partners</p>
                </div>
              </div>
              <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-1 rounded-full">
                Select Your Category
              </span>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 font-normal">
              If you own or manage any of the following local businesses, you are directly eligible to become an authorised <strong className="text-slate-900 font-bold">Unite Solar Franchise Partner</strong>:
            </p>

            {/* Category Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {categories.map((cat, idx) => (
                <div
                  key={idx}
                  onClick={() => handleCategoryClick(cat.name)}
                  className="group p-4 bg-slate-50 hover:bg-emerald-50/80 rounded-lg border border-slate-200/80 hover:border-emerald-500/80 transition-all cursor-pointer flex flex-col justify-between space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <span className="text-2xl p-2 bg-white rounded-xl shadow-xs border border-slate-200/60">
                      {cat.icon}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                      {cat.count}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-bold text-slate-900 text-sm group-hover:text-emerald-800 transition">
                      {cat.name}
                    </h3>
                    <p className="text-[11px] text-[var(--ink-3)] mt-1 line-clamp-2">
                      {cat.desc}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-xs font-bold text-emerald-600 group-hover:text-emerald-700">
                    <span>Apply Now</span>
                    <ArrowRight className="w-3.5 h-3.5 transform group-hover:translate-x-1 transition" />
                  </div>
                </div>
              ))}
            </div>

            {/* CTA Section */}
            <div className="pt-6 border-t border-slate-100 text-center space-y-4">
              <div className="inline-flex items-center gap-2 text-xs text-[var(--ink-3)] font-medium bg-slate-100 px-4 py-1.5 rounded-full">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Existing business owners preferred • New entrepreneurs also welcome</span>
              </div>

              <div>
                <button
                  onClick={() => onSelectView("apply")}
                  className="bg-[var(--cta)] hover:bg-orange-600 text-white px-8 py-4 rounded-lg font-bold text-sm uppercase tracking-wider shadow-sm shadow-orange-500/20 hover:shadow-orange-500/40 transition transform active:scale-95 inline-flex items-center gap-2"
                >
                  <Sparkles className="w-5 h-5" />
                  <span>CHECK MY ELIGIBILITY & APPLY</span>
                </button>
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};

