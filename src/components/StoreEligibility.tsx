import React, { useState } from "react";
import { ViewMode } from "../types";
import { CheckCircle2, Building2, Store, Sparkles, ArrowRight, ShieldCheck, UserCheck } from "lucide-react";

interface StoreEligibilityProps {
  onSelectView: (view: ViewMode) => void;
}

export const StoreEligibility: React.FC<StoreEligibilityProps> = ({ onSelectView }) => {
  const [hasExistingShop, setHasExistingShop] = useState<boolean>(true);
  const [selectedCriteria, setSelectedCriteria] = useState<string[]>([
    "Existing shop/business",
    "Good local market presence",
    "Suitable store location",
    "Customer network",
    "Investment capacity"
  ]);

  const criteriaList = [
    { title: "Existing shop / business owner", desc: "Preferred partner profile (Electrical, Hardware, Inverters, etc.)" },
    { title: "Good local market presence", desc: "Established reputation in your town or commercial market" },
    { title: "Suitable store location & frontage", desc: "Easily accessible retail shop or commercial premises" },
    { title: "Active customer network", desc: "Existing footfall or contractor contacts looking for energy products" },
    { title: "Planned investment capacity", desc: "Capacity to handle ₹5 Lakhs franchise fee & working capital" },
    { title: "Basic business infrastructure", desc: "Store counter, computer/smartphone, storage space & staff" },
    { title: "Interest in renewable energy", desc: "Enthusiasm to promote solar rooftop, inverters & EV charging" },
    { title: "Ability to develop local sales", desc: "Willingness to handle customer visits and local marketing" }
  ];

  const toggleCriteria = (item: string) => {
    if (selectedCriteria.includes(item)) {
      setSelectedCriteria(selectedCriteria.filter((c) => c !== item));
    } else {
      setSelectedCriteria([...selectedCriteria, item]);
    }
  };

  const score = Math.round((selectedCriteria.length / criteriaList.length) * 100);

  return (
    <div className="bg-slate-50 py-12 px-4">
      <div className="container mx-auto max-w-4xl space-y-8">
        
        {/* Header */}
        <div className="text-center space-y-3">
          <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-3.5 py-1.5 rounded-full uppercase tracking-wider">
            Eligibility Checklist
          </span>
          <h2 className="text-3xl font-semibold text-slate-900">Store Eligibility Diagnostic</h2>
          <p className="text-slate-600 text-xs sm:text-sm">
            Check your business readiness to become an authorised Unite Solar franchise.
          </p>
        </div>

        <div className="bg-white rounded-xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
          
          {/* Owner Type Selector */}
          <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Select Applicant Profile:</h3>
              <p className="text-xs text-[var(--ink-3)]">Existing business owners are preferred, but ambitious new entrepreneurs can also apply.</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setHasExistingShop(true)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                  hasExistingShop ? "bg-emerald-600 text-white shadow-xs" : "bg-slate-200 text-slate-700"
                }`}
              >
                Existing Business Owner
              </button>
              <button
                onClick={() => setHasExistingShop(false)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                  !hasExistingShop ? "bg-emerald-600 text-white shadow-xs" : "bg-slate-200 text-slate-700"
                }`}
              >
                New Entrepreneur
              </button>
            </div>
          </div>

          {/* Criteria Checklist */}
          <div className="space-y-3">
            <h3 className="font-bold text-slate-900 text-sm">Select all that apply to your business:</h3>
            <div className="grid sm:grid-cols-2 gap-3">
              {criteriaList.map((item, idx) => {
                const isSelected = selectedCriteria.includes(item.title);
                return (
                  <div
                    key={idx}
                    onClick={() => toggleCriteria(item.title)}
                    className={`p-4 rounded-lg border transition cursor-pointer flex items-start gap-3 ${
                      isSelected
                        ? "bg-emerald-50/80 border-emerald-500 text-emerald-900"
                        : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <div className={`p-1 rounded-lg mt-0.5 ${isSelected ? "bg-emerald-600 text-white" : "bg-slate-200 text-slate-500"}`}>
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-bold text-xs sm:text-sm">{item.title}</h4>
                      <p className="text-[11px] text-[var(--ink-3)] mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Diagnostic Result */}
          <div className="p-6 bg-slate-900 text-white rounded-lg flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-semibold text-[var(--on-dark-accent)]">{score}% Eligibility Score</span>
                <span className="text-xs bg-emerald-500/20 text-[var(--on-dark-accent)] font-bold px-2 py-0.5 rounded">
                  {score >= 60 ? "High Qualification" : "Moderate Qualification"}
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1">
                {score >= 60
                  ? "Your business profile is highly suitable for a Unite Solar franchise partner."
                  : "You can proceed with application. Our franchise team will assist in fulfilling requirements."}
              </p>
            </div>

            <button
              onClick={() => onSelectView("apply")}
              className="bg-[var(--cta)] hover:bg-orange-600 text-white px-6 py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider shadow-md transition flex items-center gap-2 whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4" />
              <span>PROCEED TO APPLICATION</span>
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
