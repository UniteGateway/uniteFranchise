import React from "react";
import { SalesAssessment } from "../../types";
import { Award, ShieldAlert, Sparkles, UserCheck, Star } from "lucide-react";

interface Step7Props {
  data: SalesAssessment;
  onChange: (updated: SalesAssessment) => void;
  onNext: () => void;
  onPrev: () => void;
}

export const Step7SalesAssessment: React.FC<Step7Props> = ({
  data,
  onChange,
  onNext,
  onPrev,
}) => {
  const updateScore = (field: keyof SalesAssessment, val: number) => {
    const nextData = { ...data, [field]: val };
    const total =
      (nextData.locationQualityScore || 0) +
      (nextData.businessQualityScore || 0) +
      (nextData.investmentCapabilityScore || 0) +
      (nextData.customerNetworkScore || 0) +
      (nextData.infrastructureScore || 0) +
      (nextData.solarPotentialScore || 0);

    onChange({
      ...nextData,
      totalScore: total,
    });
  };

  const getScoreBadge = (score: number) => {
    if (score >= 85)
      return {
        label: "A+ Tier (Must Close)",
        color: "bg-emerald-600 text-white",
      };
    if (score >= 70)
      return {
        label: "A Tier (Strong Prospect)",
        color: "bg-teal-600 text-white",
      };
    if (score >= 50)
      return {
        label: "B Tier (Needs Support)",
        color: "bg-[var(--warn-weak)] text-[var(--on-dark-amber)]",
      };
    return { label: "C Tier (Low Potential)", color: "bg-rose-600 text-white" };
  };

  const scoreInfo = getScoreBadge(data.totalScore || 0);

  return (
    <div className="space-y-6">
      {/* Internal Header Badge */}
      <div className="bg-slate-900 text-white p-4 rounded-lg flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-[var(--on-dark-amber)]" />
          <div>
            <h2 className="text-sm font-semibold text-white uppercase tracking-wider">
              Internal Section — Unite Solar Sales Assessment
            </h2>
            <p className="text-[11px] text-slate-300">
              To be completed by authorised field sales representative during
              site visit.
            </p>
          </div>
        </div>
        <span className="bg-orange-500 text-white text-xs font-semibold px-2.5 py-1 rounded-md">
          Internal Only
        </span>
      </div>

      {/* AUTO CALCULATED FRANCHISE POTENTIAL SCORE CARD */}
      <div className="p-6 text-white rounded-[var(--r)] border border-emerald-500/30 flex flex-col sm:flex-row items-center justify-between gap-4 bg-[var(--navy)]">
        <div>
          <span className="text-xs uppercase font-semibold text-[var(--on-dark-accent)] tracking-wider block">
            FRANCHISE POTENTIAL SCORE
          </span>
          <div className="text-4xl font-semibold text-white mt-1">
            {data.totalScore || 0}{" "}
            <span className="text-lg text-slate-400 font-normal">/ 100</span>
          </div>
          <span
            className={`inline-block mt-2 text-xs font-semibold px-3 py-1 rounded-full ${scoreInfo.color}`}
          >
            {scoreInfo.label}
          </span>
        </div>

        <div className="text-right text-xs space-y-1 text-slate-300">
          <div>
            Location Quality:{" "}
            <strong className="text-[var(--on-dark-accent)]">
              {data.locationQualityScore}/20
            </strong>
          </div>
          <div>
            Business Record:{" "}
            <strong className="text-[var(--on-dark-accent)]">
              {data.businessQualityScore}/20
            </strong>
          </div>
          <div>
            Investment Capacity:{" "}
            <strong className="text-[var(--on-dark-accent)]">
              {data.investmentCapabilityScore}/20
            </strong>
          </div>
          <div>
            Customer Network:{" "}
            <strong className="text-[var(--on-dark-accent)]">
              {data.customerNetworkScore}/15
            </strong>
          </div>
          <div>
            Infrastructure:{" "}
            <strong className="text-[var(--on-dark-accent)]">
              {data.infrastructureScore}/10
            </strong>
          </div>
          <div>
            Solar Potential:{" "}
            <strong className="text-[var(--on-dark-accent)]">
              {data.solarPotentialScore}/15
            </strong>
          </div>
        </div>
      </div>

      {/* Basic Rep Info */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div>
          <label className="text-[10px] font-semibold text-[var(--ink-3)] block mb-1">
            Salesperson Name
          </label>
          <input
            type="text"
            value={data.salespersonName}
            onChange={(e) =>
              onChange({ ...data, salespersonName: e.target.value })
            }
            placeholder="Sales Representative"
            className="w-full px-3 py-2 bg-[var(--surface-2)] border border-[var(--line)] rounded-[var(--r)] text-xs font-semibold"
          />
        </div>

        <div>
          <label className="text-[10px] font-semibold text-[var(--ink-3)] block mb-1">
            Lead Source
          </label>
          <input
            type="text"
            value={data.leadSource}
            onChange={(e) => onChange({ ...data, leadSource: e.target.value })}
            placeholder="e.g. Shop Visit / Inquiry"
            className="w-full px-3 py-2 bg-[var(--surface-2)] border border-[var(--line)] rounded-[var(--r)] text-xs font-semibold"
          />
        </div>

        <div>
          <label className="text-[10px] font-semibold text-slate-700 block mb-1">
            Territory Zone
          </label>
          <input
            type="text"
            value={data.territoryName}
            onChange={(e) =>
              onChange({ ...data, territoryName: e.target.value })
            }
            placeholder="Zone Name"
            className="w-full px-3 py-2 bg-[var(--surface-2)] border border-[var(--line)] rounded-[var(--r)] text-xs font-semibold"
          />
        </div>

        <div>
          <label className="text-[10px] font-semibold text-slate-700 block mb-1">
            Site Visit Date
          </label>
          <input
            type="date"
            value={data.siteVisitDate}
            onChange={(e) =>
              onChange({ ...data, siteVisitDate: e.target.value })
            }
            className="w-full px-3 py-2 bg-[var(--surface-2)] border border-[var(--line)] rounded-[var(--r)] text-xs font-semibold"
          />
        </div>
      </div>

      {/* Detailed Score Sliders */}
      <div className="space-y-4 pt-2">
        <h3 className="font-semibold text-slate-900 text-sm">
          Site Visit Evaluation Scores:
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Location Score */}
          <div className="p-3 bg-[var(--surface-2)] rounded-[var(--r)] border border-[var(--line)] space-y-1">
            <div className="flex justify-between text-xs font-semibold text-slate-800">
              <span>Location & Frontage Quality:</span>
              <span className="text-emerald-700">
                {data.locationQualityScore} / 20
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="20"
              value={data.locationQualityScore}
              onChange={(e) =>
                updateScore("locationQualityScore", Number(e.target.value))
              }
              className="w-full accent-emerald-600 h-1.5"
            />
          </div>

          {/* Business Quality Score */}
          <div className="p-3 bg-[var(--surface-2)] rounded-[var(--r)] border border-[var(--line)] space-y-1">
            <div className="flex justify-between text-xs font-semibold text-slate-800">
              <span>Business Reputation & Record:</span>
              <span className="text-emerald-700">
                {data.businessQualityScore} / 20
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="20"
              value={data.businessQualityScore}
              onChange={(e) =>
                updateScore("businessQualityScore", Number(e.target.value))
              }
              className="w-full accent-emerald-600 h-1.5"
            />
          </div>

          {/* Investment Score */}
          <div className="p-3 bg-[var(--surface-2)] rounded-[var(--r)] border border-[var(--line)] space-y-1">
            <div className="flex justify-between text-xs font-semibold text-slate-800">
              <span>Investment & Fee Readiness:</span>
              <span className="text-emerald-700">
                {data.investmentCapabilityScore} / 20
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="20"
              value={data.investmentCapabilityScore}
              onChange={(e) =>
                updateScore("investmentCapabilityScore", Number(e.target.value))
              }
              className="w-full accent-emerald-600 h-1.5"
            />
          </div>

          {/* Customer Network Score */}
          <div className="p-3 bg-[var(--surface-2)] rounded-[var(--r)] border border-[var(--line)] space-y-1">
            <div className="flex justify-between text-xs font-semibold text-slate-800">
              <span>Customer Footfall & Network:</span>
              <span className="text-emerald-700">
                {data.customerNetworkScore} / 15
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="15"
              value={data.customerNetworkScore}
              onChange={(e) =>
                updateScore("customerNetworkScore", Number(e.target.value))
              }
              className="w-full accent-emerald-600 h-1.5"
            />
          </div>

          {/* Infrastructure Score */}
          <div className="p-3 bg-[var(--surface-2)] rounded-[var(--r)] border border-[var(--line)] space-y-1">
            <div className="flex justify-between text-xs font-semibold text-slate-800">
              <span>Basic Infrastructure & Staff:</span>
              <span className="text-emerald-700">
                {data.infrastructureScore} / 10
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="10"
              value={data.infrastructureScore}
              onChange={(e) =>
                updateScore("infrastructureScore", Number(e.target.value))
              }
              className="w-full accent-emerald-600 h-1.5"
            />
          </div>

          {/* Solar Potential Score */}
          <div className="p-3 bg-[var(--surface-2)] rounded-[var(--r)] border border-[var(--line)] space-y-1">
            <div className="flex justify-between text-xs font-semibold text-slate-800">
              <span>Territory Solar Demand Potential:</span>
              <span className="text-emerald-700">
                {data.solarPotentialScore} / 15
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="15"
              value={data.solarPotentialScore}
              onChange={(e) =>
                updateScore("solarPotentialScore", Number(e.target.value))
              }
              className="w-full accent-emerald-600 h-1.5"
            />
          </div>
        </div>
      </div>

      {/* Recommended Franchise Level & Remarks */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-semibold text-slate-700 block mb-1">
            Recommended Franchise Level
          </label>
          <select
            value={data.recommendedFranchiseLevel}
            onChange={(e) =>
              onChange({
                ...data,
                recommendedFranchiseLevel: e.target.value as
                  "Standard Partner" | "Master Franchise" | "Express Dealer",
              })
            }
            className="w-full px-3 py-2.5 bg-[var(--surface-2)] border border-[var(--line)] rounded-[var(--r)] text-xs font-semibold"
          >
            <option value="Standard Partner">Standard Franchise Partner</option>
            <option value="Master Franchise">Master Territory Franchise</option>
            <option value="Express Dealer">Express Micro Dealer</option>
          </select>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-700 block mb-1">
            Local Competition Details
          </label>
          <input
            type="text"
            value={data.competitionDetails}
            onChange={(e) =>
              onChange({ ...data, competitionDetails: e.target.value })
            }
            placeholder="e.g. 2 unorganized installers in 5km radius"
            className="w-full px-3 py-2.5 bg-[var(--surface-2)] border border-[var(--line)] rounded-[var(--r)] text-xs font-semibold"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="text-xs font-semibold text-slate-700 block mb-1">
            Salesperson Remarks / Notes
          </label>
          <textarea
            rows={2}
            value={data.salespersonRemarks}
            onChange={(e) =>
              onChange({ ...data, salespersonRemarks: e.target.value })
            }
            placeholder="Site visit observation notes, store owner motivation level, payment readiness..."
            className="w-full px-3 py-2 bg-[var(--surface-2)] border border-[var(--line)] rounded-[var(--r)] text-xs font-semibold"
          />
        </div>
      </div>

      {/* Buttons */}
      <div className="pt-4 border-t border-[var(--line)] flex justify-between">
        <button
          type="button"
          onClick={onPrev}
          className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-5 py-3 rounded-[var(--r)] font-semibold text-xs uppercase"
        >
          ← Back
        </button>
        <button
          type="button"
          onClick={onNext}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-[var(--r)] font-semibold text-xs uppercase tracking-wider transition"
        >
          Next: Review & Submit →
        </button>
      </div>
    </div>
  );
};
