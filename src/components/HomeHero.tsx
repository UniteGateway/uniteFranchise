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
  Users
} from "lucide-react";

interface HomeHeroProps {
  onSelectView: (view: ViewMode) => void;
  franchiseFee: number;
  serviceProfitShare: number;
}

export const HomeHero: React.FC<HomeHeroProps> = ({
  onSelectView,
  franchiseFee,
  serviceProfitShare
}) => {
  return (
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
              <span>UNITE SOLAR FRANCHISE NETWORK</span>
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
              Existing local electrical stores, hardware dealers, and contractors can become authorised franchise partners and offer solar products, solutions, and services directly to customers in their territory.
            </p>

            {/* Prominent Core Message Banner */}
            <div className="bg-emerald-800/60 border border-emerald-500/40 p-4 rounded-2xl backdrop-blur-sm shadow-xl">
              <div className="flex items-start gap-3 text-left">
                <div className="p-2 bg-orange-500/20 rounded-xl text-orange-400 mt-0.5 flex-shrink-0">
                  <Zap className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-white font-bold text-sm sm:text-base leading-snug">
                    “You Bring the Local Market. Unite Solar Brings the Technology, Products, Systems & Support.”
                  </p>
                  <p className="text-emerald-200 text-xs mt-1">
                    Turn your existing shop into a complete, full-fledged solar business with Unite Solar.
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
                <span>START FRANCHISE APPLICATION</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </button>

              <button
                onClick={() => onSelectView("benefits")}
                className="flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white border border-white/20 px-5 py-4 rounded-2xl font-bold text-sm backdrop-blur-md transition"
              >
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>VIEW FRANCHISE BENEFITS</span>
              </button>

              <button
                onClick={() => onSelectView("calculator")}
                className="flex items-center justify-center gap-2 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 border border-emerald-400/30 px-5 py-4 rounded-2xl font-bold text-sm transition"
              >
                <Calculator className="w-4 h-4 text-orange-400" />
                <span>CALCULATE POTENTIAL</span>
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

          {/* Right Column: Financial Card & Business Snapshot */}
          <div className="lg:col-span-5 space-y-4">
            
            {/* Financial Highlight Card */}
            <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 p-6 sm:p-8 rounded-3xl border border-emerald-500/30 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full blur-2xl"></div>

              <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
                <div>
                  <span className="text-xs uppercase font-bold text-emerald-400 tracking-wider">
                    5-Year Franchise Licence Fee
                  </span>
                  <div className="text-3xl sm:text-4xl font-black text-white mt-1">
                    ₹{(franchiseFee).toLocaleString("en-IN")}
                  </div>
                  <span className="text-xs text-slate-400">5 Years Licence Validity Term</span>
                </div>
                <div className="p-3 bg-emerald-500/20 text-emerald-400 rounded-2xl border border-emerald-500/30">
                  <Award className="w-8 h-8" />
                </div>
              </div>

              {/* Deliverables Provided by HQ */}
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

              {/* Earnings Split */}
              <div className="space-y-4">
                <div className="p-4 bg-slate-800/80 rounded-2xl border border-slate-700/60 flex items-center justify-between">
                  <div>
                    <span className="text-xs text-slate-400 uppercase font-semibold">Service Revenue</span>
                    <p className="text-white font-bold text-sm">Installation & Solar Services</p>
                  </div>
                  <div className="text-right">
                    <span className="text-xl font-black text-orange-400">{serviceProfitShare}%</span>
                    <p className="text-[10px] text-emerald-300 font-semibold">Net Profit Share</p>
                  </div>
                </div>

                <div className="p-4 bg-slate-800/80 rounded-2xl border border-slate-700/60 flex items-center justify-between">
                  <div>
                    <span className="text-xs text-slate-400 uppercase font-semibold">Product Sales</span>
                    <p className="text-white font-bold text-sm">Panels, Inverters, BESS, Pumps</p>
                  </div>
                  <div className="text-right">
                    <span className="text-xl font-black text-emerald-400">6% – 10%</span>
                    <p className="text-[10px] text-emerald-300 font-semibold">Product Margins</p>
                  </div>
                </div>
              </div>

              {/* Support Included */}
              <div className="mt-6 pt-4 border-t border-slate-800 space-y-2">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                  Complete Business Package
                </span>
                <div className="grid grid-cols-2 gap-2 text-xs text-slate-300 font-medium">
                  <div className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full"></div>
                    <span>Sales & Stock CRM</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full"></div>
                    <span>Tech & Site Support</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full"></div>
                    <span>MSME Training</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full"></div>
                    <span>Store Branding Board</span>
                  </div>
                </div>
              </div>

              {/* Call to action inside card */}
              <button
                onClick={() => onSelectView("presentation")}
                className="w-full mt-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-xs uppercase tracking-wider transition flex items-center justify-center gap-2"
              >
                <Store className="w-4 h-4" />
                <span>Explore Interactive Presentation</span>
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
  );
};
