import React from "react";
import { InvestmentDetails, InvestmentRange } from "../../types";
import { DollarSign, Landmark, CheckCircle2, ShieldCheck, Info } from "lucide-react";

interface Step5Props {
  data: InvestmentDetails;
  onChange: (updated: Partial<InvestmentDetails>) => void;
  onNext: () => void;
  onPrev: () => void;
}

export const Step5Investment: React.FC<Step5Props> = ({ data, onChange, onNext, onPrev }) => {
  const investmentOptions: InvestmentRange[] = [
    "₹5–10 Lakhs",
    "₹10–25 Lakhs",
    "₹25–50 Lakhs",
    "₹50 Lakhs–₹1 Crore",
    "₹1 Crore+"
  ];

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-100 pb-4">
        <h2 className="text-xl font-black text-slate-900">Step 5 — Planned Investment Capacity</h2>
        <p className="text-xs text-slate-500">Capture applicant's financial readiness and working capital allocation.</p>
      </div>

      <div className="space-y-6">
        
        {/* Planned Investment Capacity Options */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-900 block">
            What is your planned investment capacity? *
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {investmentOptions.map((opt) => {
              const isSelected = data.investmentRange === opt;
              return (
                <div
                  key={opt}
                  onClick={() => onChange({ investmentRange: opt })}
                  className={`p-4 rounded-2xl border transition cursor-pointer flex items-center justify-between ${
                    isSelected
                      ? "bg-emerald-50/80 border-emerald-500 text-emerald-900 font-bold shadow-xs"
                      : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <span className="text-xs">{opt}</span>
                  {isSelected && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                </div>
              );
            })}
          </div>
        </div>

        {/* Additional Fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          
          {/* Franchise Fee & Rights Selection */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
            <span className="text-xs font-bold text-slate-800 block">Preferred Franchise Rights Model</span>
            <div className="grid sm:grid-cols-2 gap-3">
              <div
                onClick={() => onChange({ franchiseFeeReadiness: true })}
                className="p-3 bg-white rounded-xl border border-emerald-300 shadow-xs cursor-pointer hover:border-emerald-500 transition"
              >
                <div className="flex items-center justify-between text-xs font-bold text-slate-900">
                  <span>Unit Store Franchise</span>
                  <span className="text-emerald-700">₹5 Lakhs</span>
                </div>
                <p className="text-[10px] text-slate-500 mt-1">20% Net Profit Share on Services + 30% Power Bill Share</p>
              </div>

              <div
                onClick={() => onChange({ franchiseFeeReadiness: true })}
                className="p-3 bg-emerald-900 text-white rounded-xl border border-emerald-600 shadow-xs cursor-pointer hover:border-orange-400 transition"
              >
                <div className="flex items-center justify-between text-xs font-black text-white">
                  <span className="text-orange-400">District Master Rights</span>
                  <span>₹10 Lakhs</span>
                </div>
                <p className="text-[10px] text-emerald-200 mt-1">25% Net Profit Share + 50% Power Bill Net Savings Share + Company Leads</p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <div>
                <span className="text-xs font-bold text-slate-800 block">Licence Fee Readiness</span>
                <span className="text-[11px] text-slate-500">Ready to pay the 5-Year Licence Fee upon approval?</span>
              </div>
              <input
                type="checkbox"
                checked={data.franchiseFeeReadiness}
                onChange={(e) => onChange({ franchiseFeeReadiness: e.target.checked })}
                className="w-5 h-5 accent-emerald-600 rounded cursor-pointer"
              />
            </div>
            <div className="text-[10px] text-emerald-800 bg-emerald-50 p-2 rounded-lg font-medium border border-emerald-100">
              ✓ Includes: Board as per site, Brochures, Flyers, and Digital Marketing Support
            </div>
          </div>

          {/* Working Capital Available */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 block">Working Capital Available</label>
            <input
              type="text"
              value={data.workingCapitalAvailable}
              onChange={(e) => onChange({ workingCapitalAvailable: e.target.value })}
              placeholder="e.g. ₹10 Lakhs"
              className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* Expected Monthly Investment */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 block">Expected Monthly Stock Investment</label>
            <input
              type="text"
              value={data.expectedMonthlyInvestment}
              onChange={(e) => onChange({ expectedMonthlyInvestment: e.target.value })}
              placeholder="e.g. ₹2 Lakhs / month"
              className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* Financing / Loan Assistance Required */}
          <div className="p-4 bg-amber-50/80 rounded-2xl border border-amber-200 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-amber-900">I need loan / financing assistance</span>
              <input
                type="checkbox"
                checked={data.financingRequired}
                onChange={(e) =>
                  onChange({
                    financingRequired: e.target.checked,
                    loanAssistanceRequested: e.target.checked
                  })
                }
                className="w-5 h-5 accent-amber-600 rounded cursor-pointer"
              />
            </div>
            <p className="text-[10px] text-amber-700">
              Unite Solar can assist eligible applicants with lender documentation and PM Surya Ghar financing.
            </p>
          </div>

        </div>

      </div>

      {/* Buttons */}
      <div className="pt-4 border-t border-slate-100 flex justify-between">
        <button
          type="button"
          onClick={onPrev}
          className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-5 py-3 rounded-xl font-bold text-xs uppercase"
        >
          ← Back
        </button>
        <button
          type="button"
          onClick={onNext}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-wider shadow-md transition"
        >
          Next: Territory & Potential →
        </button>
      </div>
    </div>
  );
};
