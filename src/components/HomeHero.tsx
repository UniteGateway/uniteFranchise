import React from "react";
import { ViewMode } from "../types";
import {
  Sparkles,
  ShieldCheck,
  Calculator,
  ArrowRight,
  Sun,
  Building2,
  TrendingUp,
  Award,
  Zap,
  Store,
  CheckCircle2,
  Users,
  MapPin,
  Layers,
  Percent,
  Check
} from "lucide-react";

interface HomeHeroProps {
  onSelectView: (view: ViewMode) => void;
  franchiseFee: number;
  serviceProfitShare: number;
  billSavingsProfitShare?: number;
  districtFranchiseFee?: number;
  districtServiceProfitShare?: number;
  districtBillSavingsProfitShare?: number;
  interTerritorialLeadShare?: number;
}

export const HomeHero: React.FC<HomeHeroProps> = ({
  onSelectView,
  franchiseFee = 500000,
  serviceProfitShare = 20,
  billSavingsProfitShare = 30,
  districtFranchiseFee = 1000000,
  districtServiceProfitShare = 25,
  districtBillSavingsProfitShare = 50,
  interTerritorialLeadShare = 12.5
}) => {
  return (
    <div className="space-y-0">
      
      {/* TOP HERO SECTION */}
      <div className="relative bg-gradient-to-b from-emerald-950 via-emerald-900 to-slate-900 text-white overflow-hidden py-12 md:py-20 px-4">
        {/* Background Solar Array Effect & Glow */}
        <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:24px_24px]"></div>
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-orange-500/20 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none"></div>

        <div className="container mx-auto max-w-6xl relative z-10">
          <div className="grid lg:grid-cols-12 gap-8 md:gap-12 items-center">
            
            {/* Left Column: Pitch & Primary Call to Actions */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              
              {/* Tagline Badge */}
              <div className="inline-flex items-center gap-2 bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 px-3.5 py-1.5 rounded-full text-xs font-semibold backdrop-blur-md">
                <Sun className="w-4 h-4 text-orange-400 animate-spin-slow" />
                <span>UNITE SOLAR AUTHORISED NETWORK</span>
              </div>

              {/* Main Headline */}
              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-none text-white">
                Become Your Area’s <br className="hidden sm:inline" />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-orange-400">
                  Solar Business Partner
                </span>
              </h1>

              {/* Core Pitch */}
              <p className="text-slate-200 text-base sm:text-lg leading-relaxed max-w-2xl font-normal">
                Start a new high-growth business opportunity with <strong className="text-white font-bold">Unite Solar</strong>. 
                Existing local electrical stores, hardware dealers, and contractors can become authorised franchise partners or district rights owners.
              </p>

              {/* Core Banner */}
              <div className="bg-emerald-800/60 border border-emerald-500/40 p-4 rounded-2xl backdrop-blur-sm shadow-xl">
                <div className="flex items-start gap-3 text-left">
                  <div className="p-2 bg-orange-500/20 rounded-xl text-orange-400 mt-0.5 flex-shrink-0">
                    <Zap className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-white font-bold text-sm sm:text-base leading-snug">
                      “You Bring the Local Market. Unite Solar Brings Technology, Products, Systems & Support.”
                    </p>
                    <p className="text-emerald-200 text-xs mt-1">
                      Turn your shop into a full-fledged solar experience hub with Unite Solar.
                    </p>
                  </div>
                </div>
              </div>

              {/* Primary Action Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                <button
                  onClick={() => onSelectView("apply")}
                  className="flex items-center justify-center gap-2.5 bg-[#FF5D00] hover:bg-[#e05200] text-white px-6 py-4 rounded-2xl font-bold text-sm sm:text-base shadow-lg shadow-orange-500/30 hover:shadow-orange-500/50 transition transform active:scale-95"
                >
                  <Sparkles className="w-5 h-5" />
                  <span>START APPLICATION</span>
                  <ArrowRight className="w-4 h-4 ml-1" />
                </button>

                <button
                  onClick={() => onSelectView("territories")}
                  className="flex items-center justify-center gap-2 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 border border-emerald-400/30 px-5 py-4 rounded-2xl font-bold text-sm transition"
                >
                  <MapPin className="w-4 h-4 text-orange-400" />
                  <span>AVAILABLE TERRITORIES</span>
                </button>

                <button
                  onClick={() => onSelectView("calculator")}
                  className="flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white border border-white/20 px-5 py-4 rounded-2xl font-bold text-sm backdrop-blur-md transition"
                >
                  <Calculator className="w-4 h-4 text-emerald-400" />
                  <span>ROI CALCULATOR</span>
                </button>
              </div>

              {/* Key Assurance Indicators */}
              <div className="pt-2 grid grid-cols-2 sm:grid-cols-3 gap-3 text-left">
                <div className="flex items-center gap-2 text-xs text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>Zero Technical Hassle</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>Sales & Stock CRM</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>Loan & Subsidy Support</span>
                </div>
              </div>

            </div>

            {/* Right Column: Financial Highlights Card */}
            <div className="lg:col-span-5 space-y-4">
              
              <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 p-6 sm:p-8 rounded-3xl border border-emerald-500/30 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full blur-2xl"></div>

                <div className="border-b border-slate-800 pb-4 mb-4">
                  <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider block">
                    Franchise Models & Fees
                  </span>
                  <div className="grid grid-cols-2 gap-3 mt-2">
                    <div className="bg-slate-800/80 p-3 rounded-2xl border border-slate-700">
                      <span className="text-[10px] text-slate-400 uppercase font-bold block">Unit Store</span>
                      <span className="text-xl font-black text-white">₹5 Lakhs</span>
                      <span className="text-[10px] text-emerald-300 block font-semibold mt-0.5">20% Profit Share</span>
                    </div>
                    <div className="bg-emerald-900/40 p-3 rounded-2xl border border-emerald-500/40">
                      <span className="text-[10px] text-orange-400 uppercase font-extrabold block">District Rights</span>
                      <span className="text-xl font-black text-white">₹10 Lakhs</span>
                      <span className="text-[10px] text-orange-300 block font-semibold mt-0.5">25% Profit Share</span>
                    </div>
                  </div>
                </div>

                {/* Deliverables Included with Licence */}
                <div className="p-4 bg-slate-800/90 rounded-2xl border border-slate-700/80 space-y-2 mb-4">
                  <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-widest block">
                    Deliverables Included with Licence:
                  </span>
                  <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-200">
                    <div className="flex items-center gap-1.5 bg-slate-900/60 p-2 rounded-xl border border-slate-700/50">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>Board as per site</span>
                    </div>
                    <div className="flex items-center gap-1.5 bg-slate-900/60 p-2 rounded-xl border border-slate-700/50">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>Sales Brochures</span>
                    </div>
                    <div className="flex items-center gap-1.5 bg-slate-900/60 p-2 rounded-xl border border-slate-700/50">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>Marketing Flyers</span>
                    </div>
                    <div className="flex items-center gap-1.5 bg-slate-900/60 p-2 rounded-xl border border-slate-700/50">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>Digital Marketing</span>
                    </div>
                  </div>
                </div>

                {/* Earnings Summary */}
                <div className="space-y-3">
                  <div className="p-3.5 bg-slate-800/80 rounded-2xl border border-slate-700/60 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase font-semibold">Service Revenue Share</span>
                      <p className="text-white font-bold text-xs sm:text-sm">Installation & Commercial Services</p>
                    </div>
                    <div className="text-right">
                      <span className="text-lg font-black text-orange-400">20% – 25%</span>
                      <p className="text-[10px] text-emerald-300 font-semibold">Net Profit Share</p>
                    </div>
                  </div>

                  <div className="p-3.5 bg-slate-800/80 rounded-2xl border border-slate-700/60 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase font-semibold">Power Bill Savings</span>
                      <p className="text-white font-bold text-xs sm:text-sm">Commercial Net Savings Share</p>
                    </div>
                    <div className="text-right">
                      <span className="text-lg font-black text-emerald-400">30% – 50%</span>
                      <p className="text-[10px] text-emerald-300 font-semibold">Net Savings Share</p>
                    </div>
                  </div>
                </div>

                {/* Call to action inside card */}
                <button
                  onClick={() => onSelectView("territories")}
                  className="w-full mt-5 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-xs uppercase tracking-wider transition flex items-center justify-center gap-2"
                >
                  <MapPin className="w-4 h-4" />
                  <span>Check Available Districts</span>
                </button>
              </div>

              {/* Quick Stats Pill */}
              <div className="p-4 bg-white/5 rounded-2xl border border-white/10 flex items-center justify-around text-center">
                <div>
                  <span className="text-lg font-extrabold text-white">500+</span>
                  <p className="text-[11px] text-slate-400">Territories Open</p>
                </div>
                <div className="w-px h-8 bg-slate-700"></div>
                <div>
                  <span className="text-lg font-extrabold text-emerald-400">12+</span>
                  <p className="text-[11px] text-slate-400">Product Categories</p>
                </div>
                <div className="w-px h-8 bg-slate-700"></div>
                <div>
                  <span className="text-lg font-extrabold text-orange-400">PM Surya Ghar</span>
                  <p className="text-[11px] text-slate-400">Subsidy Eligible</p>
                </div>
              </div>

            </div>

          </div>
        </div>
      </div>

      {/* PROMINENT REVENUE & NET PROFIT SHARE BREAKDOWN SECTION */}
      <div className="bg-slate-900 text-white py-16 px-4 border-t border-slate-800">
        <div className="container mx-auto max-w-6xl space-y-12">
          
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="bg-orange-500/20 text-orange-400 border border-orange-500/30 text-xs font-bold px-3.5 py-1 rounded-full uppercase tracking-wider">
              Transparency & Revenue Sharing
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
              Service Revenue & Net Profit Share Structure
            </h2>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              Unite Solar offers clear, industry-leading net profit share terms on installation services, power bill savings, company leads, and cross-territorial deals.
            </p>
          </div>

          {/* Side by Side Comparison Grid */}
          <div className="grid lg:grid-cols-2 gap-8">
            
            {/* CARD 1: UNIT STORE FRANCHISE (₹5 LAKHS) */}
            <div className="bg-slate-800/90 rounded-3xl p-6 sm:p-8 border border-slate-700 space-y-6 flex flex-col justify-between relative">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-700 pb-4">
                  <div>
                    <span className="text-xs text-emerald-400 font-bold uppercase tracking-wider">Unit Store Partner</span>
                    <h3 className="text-2xl font-black text-white">Unit Store Franchise</h3>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-black text-white">₹5 Lakhs</span>
                    <span className="text-[10px] text-slate-400 block">Franchise Fee</span>
                  </div>
                </div>

                <div className="space-y-3">
                  {/* Service Net Profit Share */}
                  <div className="p-4 bg-slate-900/80 rounded-2xl border border-slate-700/80 flex items-center justify-between">
                    <div>
                      <span className="text-xs text-slate-400 font-bold uppercase block">Service Revenue</span>
                      <span className="text-white font-bold text-sm">Installation & Service Work</span>
                    </div>
                    <div className="text-right">
                      <span className="text-xl font-black text-orange-400">{serviceProfitShare}%</span>
                      <span className="text-[10px] text-emerald-300 block font-bold">Net Profit Share</span>
                    </div>
                  </div>

                  {/* Power Bill Net Savings Share */}
                  <div className="p-4 bg-slate-900/80 rounded-2xl border border-slate-700/80 flex items-center justify-between">
                    <div>
                      <span className="text-xs text-slate-400 font-bold uppercase block">Power Bill Savings</span>
                      <span className="text-white font-bold text-sm">Commercial Net Bill Savings</span>
                    </div>
                    <div className="text-right">
                      <span className="text-xl font-black text-emerald-400">{billSavingsProfitShare}%</span>
                      <span className="text-[10px] text-emerald-300 block font-bold">Net Savings Share</span>
                    </div>
                  </div>

                  {/* Product Retail Margin */}
                  <div className="p-4 bg-slate-900/80 rounded-2xl border border-slate-700/80 flex items-center justify-between">
                    <div>
                      <span className="text-xs text-slate-400 font-bold uppercase block">Product Sales</span>
                      <span className="text-white font-bold text-sm">Modules, Inverters, BESS, Pumps</span>
                    </div>
                    <div className="text-right">
                      <span className="text-xl font-black text-teal-300">6% – 10%</span>
                      <span className="text-[10px] text-emerald-300 block font-bold">Product Margin</span>
                    </div>
                  </div>
                </div>

                {/* Features List */}
                <div className="space-y-2 pt-2 text-xs text-slate-300">
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Exclusive Pin-Code / Local Area Rights</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Store Branding Board & Marketing Kit Included</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Sales, Technical & CRM App Support</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => onSelectView("apply")}
                className="w-full py-3.5 bg-slate-700 hover:bg-slate-600 text-white font-bold rounded-2xl text-xs uppercase tracking-wider transition"
              >
                Apply for Unit Store (₹5L)
              </button>
            </div>

            {/* CARD 2: DISTRICT FRANCHISE RIGHTS (₹10 LAKHS) - FEATURED */}
            <div className="bg-gradient-to-b from-emerald-950 via-slate-900 to-slate-900 rounded-3xl p-6 sm:p-8 border-2 border-orange-500 shadow-2xl space-y-6 flex flex-col justify-between relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-[#FF5D00] text-white text-[10px] font-black uppercase tracking-widest px-4 py-1.5 rounded-bl-2xl">
                MOST POPULAR MASTER RIGHTS
              </div>

              <div className="space-y-4 pt-2">
                <div className="flex items-center justify-between border-b border-slate-700 pb-4">
                  <div>
                    <span className="text-xs text-orange-400 font-extrabold uppercase tracking-wider">District Master Rights</span>
                    <h3 className="text-2xl font-black text-white">District Franchise Rights</h3>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-black text-orange-400">₹10 Lakhs</span>
                    <span className="text-[10px] text-slate-400 block">Franchise Fee</span>
                  </div>
                </div>

                <div className="space-y-3">
                  {/* District Service Net Profit Share - 25% */}
                  <div className="p-4 bg-slate-900/90 rounded-2xl border border-orange-500/30 flex items-center justify-between">
                    <div>
                      <span className="text-xs text-orange-400 font-bold uppercase block">Service Revenue Share</span>
                      <span className="text-white font-bold text-sm">Commercial & EPC Net Profit Share</span>
                    </div>
                    <div className="text-right">
                      <span className="text-2xl font-black text-orange-400">{districtServiceProfitShare}%</span>
                      <span className="text-[10px] text-emerald-300 block font-bold">Highest Net Profit Share</span>
                    </div>
                  </div>

                  {/* District Power Bill Net Savings Share - 50% */}
                  <div className="p-4 bg-slate-900/90 rounded-2xl border border-orange-500/30 flex items-center justify-between">
                    <div>
                      <span className="text-xs text-orange-400 font-bold uppercase block">Power Bill Savings</span>
                      <span className="text-white font-bold text-sm">Net Power Bill Savings Share</span>
                    </div>
                    <div className="text-right">
                      <span className="text-2xl font-black text-emerald-400">{districtBillSavingsProfitShare}%</span>
                      <span className="text-[10px] text-emerald-300 block font-bold">50% Net Savings Share</span>
                    </div>
                  </div>

                  {/* Company Leads Revenue Sharing */}
                  <div className="p-4 bg-slate-900/90 rounded-2xl border border-emerald-500/30 flex items-center justify-between">
                    <div>
                      <span className="text-xs text-emerald-400 font-bold uppercase block">Company Leads Revenue</span>
                      <span className="text-white font-bold text-sm">Revenue Shared on Company Leads</span>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-black text-white bg-emerald-600 px-2.5 py-1 rounded-lg">
                        Fully Included
                      </span>
                      <span className="text-[10px] text-emerald-300 block font-bold mt-0.5">District Lead Priority</span>
                    </div>
                  </div>

                  {/* Inter-Territorial Business - 12.5% */}
                  <div className="p-4 bg-slate-900/90 rounded-2xl border border-teal-500/30 flex items-center justify-between">
                    <div>
                      <span className="text-xs text-teal-300 font-bold uppercase block">Inter-Territorial Business</span>
                      <span className="text-white font-bold text-sm">Cross-District Lead Commission</span>
                    </div>
                    <div className="text-right">
                      <span className="text-xl font-black text-teal-300">{interTerritorialLeadShare}%</span>
                      <span className="text-[10px] text-emerald-300 block font-bold">On Lead Basis</span>
                    </div>
                  </div>
                </div>

                {/* Features List */}
                <div className="space-y-2 pt-2 text-xs text-slate-200 font-medium">
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-orange-400 shrink-0" />
                    <span>Entire District Exclusive Operating Rights</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-orange-400 shrink-0" />
                    <span>Overriding Royalty on District Sub-Dealers</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-orange-400 shrink-0" />
                    <span>Direct Priority Escalation & Master Stock Access</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => onSelectView("apply")}
                className="w-full py-4 bg-[#FF5D00] hover:bg-[#e05200] text-white font-black rounded-2xl text-xs uppercase tracking-wider transition shadow-lg shadow-orange-500/30 flex items-center justify-center gap-2"
              >
                <span>APPLY FOR DISTRICT RIGHTS (₹10L)</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

          </div>

          {/* Action Row */}
          <div className="pt-6 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => onSelectView("territories")}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-8 py-4 rounded-2xl text-sm transition shadow-lg flex items-center gap-2"
            >
              <MapPin className="w-4 h-4" />
              <span>EXPLORE AVAILABLE & COMPLETED DISTRICTS LIST</span>
            </button>
            <button
              onClick={() => onSelectView("calculator")}
              className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold px-8 py-4 rounded-2xl text-sm transition flex items-center gap-2"
            >
              <Calculator className="w-4 h-4 text-orange-400" />
              <span>CALCULATE DISTRICT ROI POTENTIAL</span>
            </button>
          </div>

        </div>
      </div>

    </div>
  );
};
