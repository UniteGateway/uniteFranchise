import React from "react";
import { ViewMode } from "../types";
import {
  XCircle,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  HelpCircle,
  ShieldCheck,
  TrendingUp,
  Zap
} from "lucide-react";

interface WhyUniteSolarProps {
  onSelectView: (view: ViewMode) => void;
}

export const WhyUniteSolar: React.FC<WhyUniteSolarProps> = ({ onSelectView }) => {
  const comparisons = [
    {
      without: "Limited product range & single brand dependency",
      with: "Multiple product categories & top partner brands (Godrej, etc.)"
    },
    {
      without: "No central technical or solar design support",
      with: "Dedicated engineering, site sizing & SLD technical support"
    },
    {
      without: "Independent sourcing with high MOQ & inventory risk",
      with: "Centralized stock dispatch & stock CRM integration"
    },
    {
      without: "Difficult project installation & safety hazards",
      with: "Certified installation team support by Unite Solar"
    },
    {
      without: "Limited paper-based customer tracking",
      with: "Enterprise Sales CRM app with lead conversion tools"
    },
    {
      without: "No industry training or business guidance",
      with: "MSME Business Training Program covering solar & sales"
    },
    {
      without: "No loan or subsidy support for customers",
      with: "Loan assistance & PM Surya Ghar subsidy guidance"
    },
    {
      without: "Plain local store signboard with no national trust",
      with: "Professional Unite Solar branded LED glow signboard"
    },
    {
      without: "Individual customer care handling alone",
      with: "Centralized customer care & warranty toll-free support"
    }
  ];

  return (
    <div className="bg-slate-50 py-12 px-4">
      <div className="container mx-auto max-w-5xl space-y-10">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-3.5 py-1.5 rounded-full uppercase tracking-wider">
            Competitive Advantage
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Why Join Unite Solar?
          </h2>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            See the massive operational and financial difference between operating independently versus partnering with Unite Solar.
          </p>
        </div>

        {/* COMPARISON MATRIX TABLE */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
          
          {/* Table Header */}
          <div className="grid grid-cols-1 md:grid-cols-2 bg-slate-900 text-white font-bold text-sm">
            <div className="p-4 sm:p-5 bg-slate-950 border-b md:border-b-0 md:border-r border-slate-800 flex items-center gap-2 text-rose-400">
              <XCircle className="w-5 h-5" />
              <span>Without Unite Solar (Independent Vendor)</span>
            </div>
            <div className="p-4 sm:p-5 bg-emerald-950 flex items-center gap-2 text-emerald-400">
              <CheckCircle2 className="w-5 h-5" />
              <span>With Unite Solar (Authorised Partner)</span>
            </div>
          </div>

          {/* Rows */}
          <div className="divide-y divide-slate-100">
            {comparisons.map((row, idx) => (
              <div key={idx} className="grid grid-cols-1 md:grid-cols-2 hover:bg-slate-50 transition">
                {/* Without */}
                <div className="p-4 sm:p-5 border-b md:border-b-0 md:border-r border-slate-100 flex items-start gap-3 bg-rose-50/20 text-slate-700 text-xs sm:text-sm">
                  <XCircle className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
                  <span>{row.without}</span>
                </div>

                {/* With */}
                <div className="p-4 sm:p-5 flex items-start gap-3 bg-emerald-50/30 text-slate-900 text-xs sm:text-sm font-semibold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                  <span>{row.with}</span>
                </div>
              </div>
            ))}
          </div>

        </div>

        {/* Bottom Callout */}
        <div className="text-center pt-2">
          <button
            onClick={() => onSelectView("apply")}
            className="bg-[#FF5D00] hover:bg-orange-600 text-white px-8 py-4 rounded-2xl font-bold text-sm uppercase tracking-wider shadow-lg transition inline-flex items-center gap-2"
          >
            <Sparkles className="w-5 h-5" />
            <span>JOIN UNITE SOLAR NETWORK NOW</span>
          </button>
        </div>

      </div>
    </div>
  );
};
