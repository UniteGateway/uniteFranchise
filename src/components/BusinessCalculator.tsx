import React, { useState } from "react";
import { ViewMode } from "../types";
import { Calculator, TrendingUp, DollarSign, Award, Sparkles, ShieldCheck, ArrowRight } from "lucide-react";

interface BusinessCalculatorProps {
  onSelectView: (view: ViewMode) => void;
  franchiseFee: number;
  serviceProfitShare: number;
  billSavingsProfitShare?: number;
  productMarginMin: number;
  productMarginMax: number;
}

export const BusinessCalculator: React.FC<BusinessCalculatorProps> = ({
  onSelectView,
  franchiseFee,
  serviceProfitShare,
  billSavingsProfitShare = 30,
  productMarginMin,
  productMarginMax
}) => {
  const [monthlyFootfall, setMonthlyFootfall] = useState<number>(150);
  const [conversionRatePercent, setConversionRatePercent] = useState<number>(4);
  const [avgProjectValueLakhs, setAvgProjectValueLakhs] = useState<number>(2.5); // 2.5 Lakhs for ~5kW rooftop
  const [commercialShareMode, setCommercialShareMode] = useState<"installation" | "bill_savings">("installation");

  // Calculations
  const monthlySolarLeads = Math.round((monthlyFootfall * conversionRatePercent) / 100);
  const monthlyTotalTurnoverLakhs = monthlySolarLeads * avgProjectValueLakhs;
  
  // Product margin revenue (avg 8%)
  const avgMargin = (productMarginMin + productMarginMax) / 2;
  const monthlyProductMarginEarning = (monthlyTotalTurnoverLakhs * 100000 * avgMargin) / 100;

  // Commercial revenue calculation based on selected mode
  const monthlyServiceEarning = commercialShareMode === "installation"
    ? (monthlyTotalTurnoverLakhs * 100000 * 0.15 * (serviceProfitShare / 100))
    : (monthlyTotalTurnoverLakhs * 100000 * 0.12 * (billSavingsProfitShare / 100));

  const totalMonthlyEarning = monthlyProductMarginEarning + monthlyServiceEarning;
  const annualEarning = totalMonthlyEarning * 12;

  // Payback period in months
  const paybackMonths = totalMonthlyEarning > 0 ? (franchiseFee / totalMonthlyEarning).toFixed(1) : "N/A";

  return (
    <div className="bg-slate-50 min-h-screen py-10 px-4">
      <div className="container mx-auto max-w-5xl space-y-10">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-3.5 py-1.5 rounded-full uppercase tracking-wider">
            Financial Potential Tool
          </span>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Calculate Your Local Business Potential
          </h1>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            Estimate your monthly product margin and service profit share earnings based on your shop's customer footprint.
          </p>
        </div>

        {/* CALCULATOR INTERFACE */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-xl space-y-8">
          
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            
            {/* Input Sliders Left */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* Slider 1: Monthly Footfall */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold text-slate-900">
                  <span>Monthly Shop Footfall / Clients Served:</span>
                  <span className="text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">{monthlyFootfall} Customers</span>
                </div>
                <input
                  type="range"
                  min="30"
                  max="600"
                  step="10"
                  value={monthlyFootfall}
                  onChange={(e) => setMonthlyFootfall(Number(e.target.value))}
                  className="w-full accent-emerald-600 h-2 bg-slate-200 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>30 Small Shop</span>
                  <span>300 Medium Store</span>
                  <span>600+ Large Dealer</span>
                </div>
              </div>

              {/* Slider 2: Solar Interest Conversion Rate */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold text-slate-900">
                  <span>Estimated Solar Inquiry Conversion:</span>
                  <span className="text-orange-700 bg-orange-50 px-2.5 py-0.5 rounded-full">{conversionRatePercent}% Conversion</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  step="0.5"
                  value={conversionRatePercent}
                  onChange={(e) => setConversionRatePercent(Number(e.target.value))}
                  className="w-full accent-orange-500 h-2 bg-slate-200 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>1% Conservative</span>
                  <span>4% Moderate</span>
                  <span>10% High Demand</span>
                </div>
              </div>

              {/* Slider 3: Average Project Size */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold text-slate-900">
                  <span>Average Solar System Project Value:</span>
                  <span className="text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded-full">₹{avgProjectValueLakhs} Lakhs</span>
                </div>
                <input
                  type="range"
                  min="1.5"
                  max="10.0"
                  step="0.5"
                  value={avgProjectValueLakhs}
                  onChange={(e) => setAvgProjectValueLakhs(Number(e.target.value))}
                  className="w-full accent-teal-600 h-2 bg-slate-200 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>₹1.5L (3kW Home)</span>
                  <span>₹2.5L (5kW Rooftop)</span>
                  <span>₹10L+ (Commercial)</span>
                </div>
              </div>

              {/* Commercial Revenue Model Selector */}
              <div className="space-y-2 pt-2 border-t border-slate-200">
                <label className="block text-xs font-bold text-slate-900">
                  Commercial Installation Revenue Model:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setCommercialShareMode("installation")}
                    className={`p-3 rounded-xl text-left border transition ${
                      commercialShareMode === "installation"
                        ? "bg-emerald-50 border-emerald-600 text-emerald-900 font-bold shadow-xs"
                        : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <div className="text-[10px] uppercase tracking-wider text-slate-400 font-extrabold">Option A</div>
                    <div className="text-xs font-black">{serviceProfitShare}% Profit Share</div>
                    <div className="text-[10px] text-slate-500">On Commercial Installation</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setCommercialShareMode("bill_savings")}
                    className={`p-3 rounded-xl text-left border transition ${
                      commercialShareMode === "bill_savings"
                        ? "bg-emerald-50 border-emerald-600 text-emerald-900 font-bold shadow-xs"
                        : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <div className="text-[10px] uppercase tracking-wider text-slate-400 font-extrabold">Option B</div>
                    <div className="text-xs font-black">{billSavingsProfitShare}% Bill Net Savings</div>
                    <div className="text-[10px] text-slate-500">On Power Bill Savings</div>
                  </button>
                </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs text-slate-600 space-y-1">
                <span className="font-bold text-slate-900">Calculated Monthly Solar Installs:</span>
                <p className="text-sm font-black text-emerald-800">
                  ~{monthlySolarLeads} Projects / Month (~₹{(monthlyTotalTurnoverLakhs).toFixed(1)} Lakhs Monthly Business Volume)
                </p>
              </div>

            </div>

            {/* Results Display Right Card */}
            <div className="lg:col-span-5 bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-950 text-white p-6 sm:p-8 rounded-3xl border border-emerald-500/30 shadow-2xl space-y-6">
              
              <div className="border-b border-slate-800 pb-4">
                <span className="text-xs uppercase font-bold text-emerald-400 tracking-wider">
                  Projected Monthly Net Revenue
                </span>
                <div className="text-3xl sm:text-4xl font-black text-white mt-1">
                  ₹{Math.round(totalMonthlyEarning).toLocaleString("en-IN")}
                  <span className="text-xs text-emerald-300 font-bold block sm:inline"> / Month</span>
                </div>
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3 bg-slate-800/80 rounded-xl flex justify-between items-center border border-slate-700/60">
                  <span className="text-slate-300">Product Margins ({avgMargin}% avg):</span>
                  <span className="font-bold text-emerald-400">₹{Math.round(monthlyProductMarginEarning).toLocaleString("en-IN")}</span>
                </div>

                <div className="p-3 bg-slate-800/80 rounded-xl flex justify-between items-center border border-slate-700/60">
                  <span className="text-slate-300">Service Profit Share ({serviceProfitShare}%):</span>
                  <span className="font-bold text-orange-400">₹{Math.round(monthlyServiceEarning).toLocaleString("en-IN")}</span>
                </div>

                <div className="p-3 bg-emerald-900/40 rounded-xl flex justify-between items-center border border-emerald-500/30">
                  <span className="text-emerald-200 font-bold">Annual Earnings Projection:</span>
                  <span className="font-black text-white text-sm">₹{Math.round(annualEarning).toLocaleString("en-IN")} / Year</span>
                </div>

                <div className="p-3 bg-slate-800/80 rounded-xl flex justify-between items-center border border-slate-700/60">
                  <span className="text-slate-300">Estimated Payback Period:</span>
                  <span className="font-bold text-orange-400">{paybackMonths} Months</span>
                </div>
              </div>

              <p className="text-[10px] text-slate-400 italic">
                *Disclaimer: Projections are illustrative based on inputs. Actual revenue depends on market conditions, customer conversions, and local effort.
              </p>

              <button
                onClick={() => onSelectView("apply")}
                className="w-full py-3.5 bg-[#FF5D00] hover:bg-orange-600 text-white rounded-xl font-bold text-xs uppercase tracking-wider shadow-lg transition flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>APPLY WITH THIS BUSINESS POTENTIAL</span>
              </button>

            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
