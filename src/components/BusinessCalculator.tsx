import React, { useState } from "react";
import { ViewMode } from "../types";
import { Calculator, TrendingUp, DollarSign, Award, Sparkles, ShieldCheck, ArrowRight, Award as Crown, CheckCircle2 } from "lucide-react";

interface BusinessCalculatorProps {
  onSelectView: (view: ViewMode) => void;
  franchiseFee: number;
  serviceProfitShare: number;
  billSavingsProfitShare?: number;
  districtFranchiseFee?: number;
  districtServiceProfitShare?: number;
  districtBillSavingsProfitShare?: number;
  productMarginMin: number;
  productMarginMax: number;
}

export const BusinessCalculator: React.FC<BusinessCalculatorProps> = ({
  onSelectView,
  franchiseFee = 500000,
  serviceProfitShare = 20,
  billSavingsProfitShare = 30,
  districtFranchiseFee = 1000000,
  districtServiceProfitShare = 25,
  districtBillSavingsProfitShare = 50,
  productMarginMin,
  productMarginMax
}) => {
  const [selectedModel, setSelectedModel] = useState<"unit" | "district">("district");
  const [monthlyFootfall, setMonthlyFootfall] = useState<number>(180);
  const [conversionRatePercent, setConversionRatePercent] = useState<number>(4);
  const [avgProjectValueLakhs, setAvgProjectValueLakhs] = useState<number>(3.0); // 3.0 Lakhs for ~6kW rooftop
  const [commercialShareMode, setCommercialShareMode] = useState<"installation" | "bill_savings">("installation");

  // Effective parameters based on selected model
  const activeFee = selectedModel === "unit" ? franchiseFee : districtFranchiseFee;
  const activeServiceProfitShare = selectedModel === "unit" ? serviceProfitShare : districtServiceProfitShare;
  const activeBillSavingsShare = selectedModel === "unit" ? billSavingsProfitShare : districtBillSavingsProfitShare;

  // Calculations
  const monthlySolarLeads = Math.round((monthlyFootfall * conversionRatePercent) / 100);
  const monthlyTotalTurnoverLakhs = monthlySolarLeads * avgProjectValueLakhs;
  
  // Product margin revenue (avg 8%)
  const avgMargin = (productMarginMin + productMarginMax) / 2;
  const monthlyProductMarginEarning = (monthlyTotalTurnoverLakhs * 100000 * avgMargin) / 100;

  // Commercial revenue calculation based on selected mode
  const monthlyServiceEarning = commercialShareMode === "installation"
    ? (monthlyTotalTurnoverLakhs * 100000 * 0.15 * (activeServiceProfitShare / 100))
    : (monthlyTotalTurnoverLakhs * 100000 * 0.12 * (activeBillSavingsShare / 100));

  const totalMonthlyEarning = monthlyProductMarginEarning + monthlyServiceEarning;
  const annualEarning = totalMonthlyEarning * 12;

  // Payback period in months
  const paybackMonths = totalMonthlyEarning > 0 ? (activeFee / totalMonthlyEarning).toFixed(1) : "N/A";

  return (
    <div className="bg-slate-50 min-h-screen py-10 px-4">
      <div className="container mx-auto max-w-5xl space-y-10">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-3.5 py-1.5 rounded-full uppercase tracking-wider">
            Financial ROI Calculator
          </span>
          <h1 className="text-3xl sm:text-4xl font-semibold text-slate-900 tracking-tight">
            Calculate Your Business Earnings & Payback
          </h1>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            Compare earnings for <strong className="text-slate-900">Unit Store Franchise (₹5 Lakhs)</strong> vs <strong className="text-slate-900">District Master Rights (₹10 Lakhs)</strong>.
          </p>
        </div>

        {/* MODEL TOGGLE SWITCHER */}
        <div className="bg-white p-2 sm:p-3 rounded-lg border border-slate-200 shadow-sm max-w-2xl mx-auto flex gap-2">
          <button
            type="button"
            onClick={() => setSelectedModel("unit")}
            className={`flex-1 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 ${
              selectedModel === "unit"
                ? "bg-slate-900 text-white shadow-md"
                : "text-[var(--ink-2)] hover:bg-slate-100"
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-[var(--navy)]" />
            <span>Unit Store (₹5 Lakhs)</span>
          </button>

          <button
            type="button"
            onClick={() => setSelectedModel("district")}
            className={`flex-1 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 ${
              selectedModel === "district"
                ? "bg-emerald-600 text-white shadow-md shadow-emerald-200"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Crown className="w-4 h-4 text-[var(--on-dark-amber)]" />
            <span>District Master Rights (₹10 Lakhs)</span>
          </button>
        </div>

        {/* CALCULATOR INTERFACE */}
        <div className="bg-white rounded-xl p-6 sm:p-10 border border-slate-200 shadow-sm space-y-8">
          
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            
            {/* Input Sliders Left */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* Active Model Indicator */}
              <div className="p-4 bg-emerald-50 rounded-lg border border-emerald-200 flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-semibold tracking-widest text-emerald-700 block">Active Model Selected:</span>
                  <span className="font-semibold text-slate-900 text-sm sm:text-base">
                    {selectedModel === "district" ? "District Master Rights (₹10 Lakhs Fee)" : "Unit Store Franchise (₹5 Lakhs Fee)"}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-orange-700 block">
                    {activeServiceProfitShare}% Net Profit Share
                  </span>
                  <span className="text-[10px] text-[var(--ink-3)]">
                    {activeBillSavingsShare}% Power Bill Share
                  </span>
                </div>
              </div>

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
                <div className="flex justify-between text-[10px] text-[var(--ink-3)]">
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
                <div className="flex justify-between text-[10px] text-[var(--ink-3)]">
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
                <div className="flex justify-between text-[10px] text-[var(--ink-3)]">
                  <span>₹1.5L (3kW Home)</span>
                  <span>₹3.0L (6kW Rooftop)</span>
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
                    <div className="text-[10px] uppercase tracking-wider text-[var(--ink-3)] font-extrabold">Option A</div>
                    <div className="text-xs font-semibold">{activeServiceProfitShare}% Profit Share</div>
                    <div className="text-[10px] text-[var(--ink-3)]">On Commercial Installation</div>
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
                    <div className="text-[10px] uppercase tracking-wider text-[var(--ink-3)] font-extrabold">Option B</div>
                    <div className="text-xs font-semibold">{activeBillSavingsShare}% Bill Savings</div>
                    <div className="text-[10px] text-[var(--ink-3)]">On Net Power Bill Savings</div>
                  </button>
                </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-600 space-y-1">
                <span className="font-bold text-slate-900">Calculated Monthly Solar Projects:</span>
                <p className="text-sm font-semibold text-emerald-800">
                  ~{monthlySolarLeads} Projects / Month (~₹{(monthlyTotalTurnoverLakhs).toFixed(1)} Lakhs Monthly Business Volume)
                </p>
              </div>

            </div>

            {/* Results Display Right Card */}
            <div className="lg:col-span-5 text-white p-6 sm:p-8 rounded-xl border border-emerald-500/30 shadow-sm space-y-6 bg-[var(--navy)]">
              
              <div className="border-b border-slate-800 pb-4">
                <span className="text-xs uppercase font-bold text-[var(--on-dark-accent)] tracking-wider">
                  Projected Monthly Net Earnings
                </span>
                <div className="text-3xl sm:text-4xl font-semibold text-white mt-1">
                  ₹{Math.round(totalMonthlyEarning).toLocaleString("en-IN")}
                  <span className="text-xs text-[var(--on-dark-accent)] font-bold block sm:inline"> / Month</span>
                </div>
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3 bg-slate-800/80 rounded-xl flex justify-between items-center border border-slate-700/60">
                  <span className="text-slate-300">Product Margins ({avgMargin}% avg):</span>
                  <span className="font-bold text-[var(--on-dark-accent)]">₹{Math.round(monthlyProductMarginEarning).toLocaleString("en-IN")}</span>
                </div>

                <div className="p-3 bg-slate-800/80 rounded-xl flex justify-between items-center border border-slate-700/60">
                  <span className="text-slate-300">Service Profit Share ({activeServiceProfitShare}%):</span>
                  <span className="font-bold text-[var(--on-dark-amber)]">₹{Math.round(monthlyServiceEarning).toLocaleString("en-IN")}</span>
                </div>

                <div className="p-3 bg-emerald-900/40 rounded-xl flex justify-between items-center border border-emerald-500/30">
                  <span className="text-[var(--on-dark-accent)] font-bold">Annual Earnings Projection:</span>
                  <span className="font-semibold text-white text-sm">₹{Math.round(annualEarning).toLocaleString("en-IN")} / Year</span>
                </div>

                <div className="p-3 bg-slate-800/80 rounded-xl flex justify-between items-center border border-slate-700/60">
                  <span className="text-slate-300">Estimated Payback Period:</span>
                  <span className="font-bold text-[var(--on-dark-amber)]">{paybackMonths} Months</span>
                </div>
              </div>

              <p className="text-[10px] text-slate-400 italic">
                *Disclaimer: Projections are illustrative based on inputs. Actual revenue depends on market conditions, customer conversions, and local effort.
              </p>

              <button
                onClick={() => onSelectView("apply")}
                className="w-full py-3.5 bg-[var(--cta)] hover:bg-orange-600 text-white rounded-xl font-bold text-xs uppercase tracking-wider shadow-sm transition flex items-center justify-center gap-2"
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
