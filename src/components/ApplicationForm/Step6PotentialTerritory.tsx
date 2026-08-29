import React, { useEffect, useState } from "react";
import { BusinessPotentialInfo, FranchiseTerritoryInfo } from "../../types";
import { MapPin, AlertCircle } from "lucide-react";
import { api, type ApiEnvelope } from "../../lib/api";

interface Step6Props {
  potentialData: BusinessPotentialInfo;
  territoryData: FranchiseTerritoryInfo;
  onPotentialChange: (updated: Partial<BusinessPotentialInfo>) => void;
  onTerritoryChange: (updated: Partial<FranchiseTerritoryInfo>) => void;
  onNext: () => void;
  onPrev: () => void;
}

export const Step6PotentialTerritory: React.FC<Step6Props> = ({
  potentialData,
  territoryData,
  onPotentialChange,
  onTerritoryChange,
  onNext,
  onPrev,
}) => {
  const customerRanges = [
    "Below 50",
    "50–100",
    "100–250",
    "250–500",
    "500+",
  ] as const;

  const [availableTerritories, setAvailableTerritories] = useState<
    Array<{ id: string; name: string; city?: string; district: string; state: string; pincode?: string; status: string }>
  >([]);
  const [territorySearch, setTerritorySearch] = useState("");

  useEffect(() => {
    let cancelled = false;
    const handle = window.setTimeout(() => {
      void (async () => {
        try {
          const params = new URLSearchParams({
            status: "AVAILABLE",
            limit: "20",
          });
          if (territorySearch.trim()) params.set("search", territorySearch.trim());
          const response = await api.get<ApiEnvelope<any[]>>(
            `/api/territories?${params.toString()}`,
            { anonymous: true },
          );
          if (!cancelled) setAvailableTerritories(response.data ?? []);
        } catch {
          if (!cancelled) setAvailableTerritories([]);
        }
      })();
    }, territorySearch ? 300 : 0);
    return () => {
      cancelled = true;
      window.clearTimeout(handle);
    };
  }, [territorySearch]);

  return (
    <div className="space-y-6">
      <div className="border-b border-[var(--line)] pb-4">
        <h2 className="text-xl font-semibold text-slate-900">
          Step 6 — Business Potential & Franchise Territory
        </h2>
        <p className="text-xs text-[var(--ink-3)]">
          Capture local customer reach & preferred franchise territory.
        </p>
      </div>

      <div className="space-y-6">
        {/* Monthly Customers Footfall */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-900 block">
            How many customers do you currently serve every month?
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {customerRanges.map((range) => {
              const isSelected = potentialData.monthlyCustomersServed === range;
              return (
                <button
                  key={range}
                  type="button"
                  onClick={() =>
                    onPotentialChange({ monthlyCustomersServed: range })
                  }
                  className={`p-3 rounded-[var(--r)] text-xs font-semibold transition text-center ${
                    isSelected
                      ? "bg-emerald-600 text-white shadow-xs"
                      : "bg-[var(--surface-inset)] text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {range}
                </button>
              );
            })}
          </div>
        </div>

        {/* Binary Toggles for Infrastructure */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-3 bg-[var(--surface-2)] rounded-[var(--r)] border border-[var(--line)] flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-800">
              Do you currently sell electrical / energy products?
            </span>
            <input
              type="checkbox"
              checked={potentialData.sellsElectricalProducts}
              onChange={(e) =>
                onPotentialChange({ sellsElectricalProducts: e.target.checked })
              }
              className="w-4 h-4 accent-emerald-600 rounded cursor-pointer"
            />
          </div>

          <div className="p-3 bg-[var(--surface-2)] rounded-[var(--r)] border border-[var(--line)] flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-800">
              Do you have sales staff?
            </span>
            <input
              type="checkbox"
              checked={potentialData.hasSalesStaff}
              onChange={(e) =>
                onPotentialChange({ hasSalesStaff: e.target.checked })
              }
              className="w-4 h-4 accent-emerald-600 rounded cursor-pointer"
            />
          </div>

          <div className="p-3 bg-[var(--surface-2)] rounded-[var(--r)] border border-[var(--line)] flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-800">
              Do you have installation technicians?
            </span>
            <input
              type="checkbox"
              checked={potentialData.hasInstallationTechnicians}
              onChange={(e) =>
                onPotentialChange({
                  hasInstallationTechnicians: e.target.checked,
                })
              }
              className="w-4 h-4 accent-emerald-600 rounded cursor-pointer"
            />
          </div>

          <div className="p-3 bg-[var(--surface-2)] rounded-[var(--r)] border border-[var(--line)] flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-800">
              Do you have a delivery vehicle?
            </span>
            <input
              type="checkbox"
              checked={potentialData.hasDeliveryVehicle}
              onChange={(e) =>
                onPotentialChange({ hasDeliveryVehicle: e.target.checked })
              }
              className="w-4 h-4 accent-emerald-600 rounded cursor-pointer"
            />
          </div>

          <div className="p-3 bg-[var(--surface-2)] rounded-[var(--r)] border border-[var(--line)] flex items-center justify-between sm:col-span-2">
            <span className="text-xs font-semibold text-slate-800">
              Do you have prior experience with solar projects?
            </span>
            <input
              type="checkbox"
              checked={potentialData.hasSolarExperience}
              onChange={(e) =>
                onPotentialChange({ hasSolarExperience: e.target.checked })
              }
              className="w-4 h-4 accent-emerald-600 rounded cursor-pointer"
            />
          </div>
        </div>

        {/* Territory Request */}
        <div className="p-4 bg-slate-900 text-white rounded-lg space-y-4">
          <h3 className="font-semibold text-sm text-[var(--on-dark-accent)] flex items-center gap-1.5">
            <MapPin className="w-4 h-4" /> Preferred Franchise Territory
          </h3>

          <div className="space-y-1 text-slate-900">
            <label className="text-[10px] font-semibold text-slate-300 block">
              Available territory
            </label>
            <input
              value={territorySearch}
              onChange={(e) => setTerritorySearch(e.target.value)}
              placeholder="Search district, city or state…"
              className="w-full px-3 py-2 bg-[var(--surface-inset)] rounded-lg text-xs font-semibold mb-2"
            />
            <select
              value={territoryData.territoryId ?? ""}
              onChange={(e) => {
                const selected = availableTerritories.find((t) => t.id === e.target.value);
                onTerritoryChange({
                  territoryId: selected?.id,
                  preferredCity: selected?.city || selected?.name || territoryData.preferredCity,
                  district: selected?.district || territoryData.district,
                  pinCode: selected?.pincode || territoryData.pinCode,
                });
              }}
              className="w-full px-3 py-2 bg-[var(--surface-inset)] rounded-lg text-xs font-semibold"
            >
              <option value="">Select an available territory (optional)</option>
              {availableTerritories.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} — {t.district}, {t.state}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[var(--on-dark)]">
            <div>
              <label className="text-[10px] font-semibold text-slate-300 block mb-1">
                Preferred City *
              </label>
              <input
                type="text"
                required
                value={territoryData.preferredCity}
                onChange={(e) =>
                  onTerritoryChange({ preferredCity: e.target.value })
                }
                placeholder="e.g. Jaipur"
                className="w-full px-3 py-2 bg-[var(--surface-inset)] rounded-lg text-xs font-semibold"
              />
            </div>

            <div>
              <label className="text-[10px] font-semibold text-slate-300 block mb-1">
                District
              </label>
              <input
                type="text"
                value={territoryData.district}
                onChange={(e) =>
                  onTerritoryChange({ district: e.target.value })
                }
                placeholder="District Name"
                className="w-full px-3 py-2 bg-[var(--surface-inset)] rounded-lg text-xs font-semibold"
              />
            </div>

            <div>
              <label className="text-[10px] font-semibold text-slate-300 block mb-1">
                PIN Code
              </label>
              <input
                type="text"
                maxLength={6}
                value={territoryData.pinCode}
                onChange={(e) => onTerritoryChange({ pinCode: e.target.value })}
                placeholder="6 Digit PIN"
                className="w-full px-3 py-2 bg-[var(--surface-inset)] rounded-lg text-xs font-semibold"
              />
            </div>
          </div>

          <div className="space-y-1 text-slate-900">
            <label className="text-[10px] font-semibold text-slate-300 block">
              Preferred Territory Area / Local Market
            </label>
            <input
              type="text"
              value={territoryData.preferredTerritoryArea}
              onChange={(e) =>
                onTerritoryChange({ preferredTerritoryArea: e.target.value })
              }
              placeholder="e.g. Malviya Nagar & Sanganer Zone"
              className="w-full px-3 py-2 bg-[var(--surface-inset)] rounded-lg text-xs font-semibold"
            />
          </div>

          {/* Mandatory Territory Disclaimer */}
          <div className="p-3 bg-slate-800 border border-slate-700 rounded-[var(--r)] text-xs text-[var(--on-dark-amber)] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-[var(--on-dark-amber)] flex-shrink-0" />
            <span>
              Territory availability will be verified by Unite Solar.
              Exclusivity is subject to official approval.
            </span>
          </div>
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
          Next: Salesperson Qualification →
        </button>
      </div>
    </div>
  );
};
