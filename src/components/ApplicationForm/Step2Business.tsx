import React from "react";
import { BusinessDetails, BusinessType } from "../../types";
import {
  Building2,
  Briefcase,
  FileCheck,
  Users,
  ShoppingBag,
} from "lucide-react";

interface Step2Props {
  data: BusinessDetails;
  onChange: (updated: Partial<BusinessDetails>) => void;
  onNext: () => void;
  onPrev: () => void;
}

export const Step2Business: React.FC<Step2Props> = ({
  data,
  onChange,
  onNext,
  onPrev,
}) => {
  const businessTypes: BusinessType[] = [
    "Electrical Store",
    "Electrical Dealer",
    "Hardware Store",
    "Inverter Dealer",
    "Battery Dealer",
    "Pump Dealer",
    "Building Material Dealer",
    "Appliance Dealer",
    "Industrial Electrical Supplier",
    "Existing Solar Dealer",
    "Contractor",
    "Other Local Business",
  ];

  const turnoverOptions = [
    "Below ₹25 Lakhs",
    "₹25 Lakhs - ₹50 Lakhs",
    "₹50 Lakhs - ₹1 Crore",
    "₹1 Crore - ₹5 Crores",
    "₹5 Crores+",
  ];

  const isFormValid = data.businessName.trim().length > 1;

  return (
    <div className="space-y-6">
      <div className="border-b border-[var(--line)] pb-4">
        <h2 className="text-xl font-semibold text-slate-900">
          Step 2 — Business Details
        </h2>
        <p className="text-xs text-[var(--ink-3)]">
          Provide information about your existing shop or commercial business.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Business Name */}
        <div className="space-y-1 sm:col-span-2">
          <label className="text-xs font-semibold text-slate-700 block">
            Business / Firm Name *
          </label>
          <div className="relative">
            <Building2 className="w-4 h-4 text-[var(--ink-3)] absolute left-3 top-3" />
            <input
              type="text"
              required
              value={data.businessName}
              onChange={(e) => onChange({ businessName: e.target.value })}
              placeholder="e.g. Sharma Electricals & Inverters"
              className="w-full pl-9 pr-3 py-2.5 bg-[var(--surface-2)] border border-[var(--line)] rounded-[var(--r)] text-xs font-semibold focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        {/* Business Type Dropdown */}
        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-700 block">
            Business Type *
          </label>
          <select
            value={data.businessType}
            onChange={(e) =>
              onChange({ businessType: e.target.value as BusinessType })
            }
            className="w-full px-3 py-2.5 bg-[var(--surface-2)] border border-[var(--line)] rounded-[var(--r)] text-xs font-semibold focus:outline-none focus:border-emerald-500"
          >
            {businessTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        {/* Years in Business */}
        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-700 block">
            Years in Business
          </label>
          <input
            type="text"
            value={data.yearsInBusiness}
            onChange={(e) => onChange({ yearsInBusiness: e.target.value })}
            placeholder="e.g. 10 Years"
            className="w-full px-3 py-2.5 bg-[var(--surface-2)] border border-[var(--line)] rounded-[var(--r)] text-xs font-semibold focus:outline-none focus:border-emerald-500"
          />
        </div>

        {/* Annual Turnover Range */}
        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-700 block">
            Existing Annual Turnover
          </label>
          <select
            value={data.annualTurnoverRange}
            onChange={(e) => onChange({ annualTurnoverRange: e.target.value })}
            className="w-full px-3 py-2.5 bg-[var(--surface-2)] border border-[var(--line)] rounded-[var(--r)] text-xs font-semibold focus:outline-none focus:border-emerald-500"
          >
            {turnoverOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        {/* Number of Employees */}
        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-700 block">
            Number of Staff / Employees
          </label>
          <input
            type="text"
            value={data.numberOfEmployees}
            onChange={(e) => onChange({ numberOfEmployees: e.target.value })}
            placeholder="e.g. 4 Staff"
            className="w-full px-3 py-2.5 bg-[var(--surface-2)] border border-[var(--line)] rounded-[var(--r)] text-xs font-semibold focus:outline-none focus:border-emerald-500"
          />
        </div>

        {/* GST Toggle */}
        <div className="p-3 bg-[var(--surface-2)] rounded-[var(--r)] border border-[var(--line)] space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-800">
              GST Registration Available?
            </span>
            <input
              type="checkbox"
              checked={data.gstAvailable}
              onChange={(e) => onChange({ gstAvailable: e.target.checked })}
              className="w-4 h-4 accent-emerald-600 rounded cursor-pointer"
            />
          </div>
          {data.gstAvailable && (
            <input
              type="text"
              value={data.gstNumber || ""}
              onChange={(e) =>
                onChange({ gstNumber: e.target.value.toUpperCase() })
              }
              placeholder="15-digit GST Number"
              className="w-full px-3 py-1.5 bg-[var(--surface)] border border-[var(--line-strong)] rounded-lg text-xs font-semibold uppercase"
            />
          )}
        </div>

        {/* PAN Toggle */}
        <div className="p-3 bg-[var(--surface-2)] rounded-[var(--r)] border border-[var(--line)] space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-800">
              PAN Card Available?
            </span>
            <input
              type="checkbox"
              checked={data.panAvailable}
              onChange={(e) => onChange({ panAvailable: e.target.checked })}
              className="w-4 h-4 accent-emerald-600 rounded cursor-pointer"
            />
          </div>
          {data.panAvailable && (
            <input
              type="text"
              value={data.panNumber || ""}
              onChange={(e) =>
                onChange({ panNumber: e.target.value.toUpperCase() })
              }
              placeholder="10-character PAN Number"
              className="w-full px-3 py-1.5 bg-[var(--surface)] border border-[var(--line-strong)] rounded-lg text-xs font-semibold uppercase"
            />
          )}
        </div>

        {/* Existing Dealerships */}
        <div className="space-y-1 sm:col-span-2">
          <label className="text-xs font-semibold text-slate-700 block">
            Existing Brand Dealerships Held
          </label>
          <input
            type="text"
            value={data.existingDealerships}
            onChange={(e) => onChange({ existingDealerships: e.target.value })}
            placeholder="e.g. Havells, Luminous, Exide, Polycab"
            className="w-full px-3 py-2.5 bg-[var(--surface-2)] border border-[var(--line)] rounded-[var(--r)] text-xs font-semibold focus:outline-none focus:border-emerald-500"
          />
        </div>

        {/* Customer Base Estimate */}
        <div className="space-y-1 sm:col-span-2">
          <label className="text-xs font-semibold text-slate-700 block">
            Customer Base Estimate
          </label>
          <input
            type="text"
            value={data.customerBaseEstimate}
            onChange={(e) => onChange({ customerBaseEstimate: e.target.value })}
            placeholder="e.g. 300+ monthly repeat shop clients & contractors"
            className="w-full px-3 py-2.5 bg-[var(--surface-2)] border border-[var(--line)] rounded-[var(--r)] text-xs font-semibold focus:outline-none focus:border-emerald-500"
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
          disabled={!isFormValid}
          className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white px-6 py-3 rounded-[var(--r)] font-semibold text-xs uppercase tracking-wider transition"
        >
          Next: Store Survey Details →
        </button>
      </div>
    </div>
  );
};
