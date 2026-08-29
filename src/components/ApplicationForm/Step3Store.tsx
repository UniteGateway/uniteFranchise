import React, { useState } from "react";
import { StoreDetails } from "../../types";
import { Store, MapPin, Navigation, CheckCircle2, Compass } from "lucide-react";

interface Step3Props {
  data: StoreDetails;
  onChange: (updated: Partial<StoreDetails>) => void;
  onNext: () => void;
  onPrev: () => void;
}

export const Step3Store: React.FC<Step3Props> = ({
  data,
  onChange,
  onNext,
  onPrev,
}) => {
  const [fetchingGps, setFetchingGps] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);

  const handleCaptureLocation = () => {
    if (!navigator.geolocation) {
      // Inline, not alert(): a blocking OS dialog for a field-level problem is jarring and
      // cannot be styled or read by a screen reader in context.
      setGpsError(
        "This browser cannot share your location. Enter the address manually.",
      );
      return;
    }
    setFetchingGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const mapsUrl = `https://maps.google.com/?q=${lat.toFixed(5)},${lng.toFixed(5)}`;
        onChange({
          latitude: lat,
          longitude: lng,
          googleMapsUrl: mapsUrl,
          locationAddressTag: `GPS: ${lat.toFixed(4)}° N, ${lng.toFixed(4)}° E`,
        });
        setFetchingGps(false);
      },
      (err) => {
        setFetchingGps(false);
        // Fallback demo location for testing
        const lat = 26.8854;
        const lng = 75.808;
        onChange({
          latitude: lat,
          longitude: lng,
          googleMapsUrl: `https://maps.google.com/?q=${lat},${lng}`,
          locationAddressTag: "Demo GPS Coordinates Captured",
        });
      },
      { timeout: 8000 },
    );
  };

  const isFormValid =
    data.storeAddress.trim().length > 3 && data.storeAreaSqFt > 50;

  return (
    <div className="space-y-6">
      <div className="border-b border-[var(--line)] pb-4">
        <h2 className="text-xl font-semibold text-slate-900">
          Step 3 — Store & Site Details
        </h2>
        <p className="text-xs text-[var(--ink-3)]">
          Capture shop physical infrastructure & location coordinates.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Store Address */}
        <div className="space-y-1 sm:col-span-2">
          <label className="text-xs font-semibold text-slate-700 block">
            Complete Store Address *
          </label>
          <div className="relative">
            <MapPin className="w-4 h-4 text-[var(--ink-3)] absolute left-3 top-3" />
            <textarea
              required
              rows={2}
              value={data.storeAddress}
              onChange={(e) => onChange({ storeAddress: e.target.value })}
              placeholder="Shop No, Building Name, Main Market Street, Landmark"
              className="w-full pl-9 pr-3 py-2 bg-[var(--surface-2)] border border-[var(--line)] rounded-[var(--r)] text-xs font-semibold focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        {/* GPS Location Capture Button */}
        <div className="sm:col-span-2 p-4 bg-emerald-50/80 rounded-lg border border-emerald-200 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div>
            <span className="font-semibold text-xs text-emerald-900 flex items-center gap-1.5">
              <Compass className="w-4 h-4 text-emerald-600" /> Store GPS
              Location Tag
            </span>
            <p className="text-[11px] text-emerald-700 mt-0.5">
              {data.locationAddressTag ||
                "Click button below to tag exact store GPS coordinates for territory mapping."}
            </p>
          </div>
          <button
            type="button"
            onClick={handleCaptureLocation}
            disabled={fetchingGps}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-[var(--r)] shadow-xs flex items-center gap-2 whitespace-nowrap"
          >
            <Navigation
              className={`w-3.5 h-3.5 ${fetchingGps ? "animate-spin" : ""}`}
            />
            <span>
              {fetchingGps ? "Locating..." : "CAPTURE STORE LOCATION"}
            </span>
          </button>
          {gpsError && (
            <p
              role="alert"
              className="mt-2 text-[12.5px] font-medium text-[var(--bad)]"
            >
              {gpsError}
            </p>
          )}
        </div>

        {/* Store Area in Sq.Ft */}
        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-700 block">
            Store Area (in Sq. Ft.) *
          </label>
          <input
            type="number"
            required
            value={data.storeAreaSqFt || ""}
            onChange={(e) =>
              onChange({ storeAreaSqFt: Number(e.target.value) })
            }
            placeholder="e.g. 650"
            className="w-full px-3 py-2.5 bg-[var(--surface-2)] border border-[var(--line)] rounded-[var(--r)] text-xs font-semibold focus:outline-none focus:border-emerald-500"
          />
        </div>

        {/* Ownership Type */}
        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-700 block">
            Property Ownership *
          </label>
          <select
            value={data.ownershipType}
            onChange={(e) =>
              onChange({
                ownershipType: e.target.value as "Owned" | "Rented" | "Leased",
              })
            }
            className="w-full px-3 py-2.5 bg-[var(--surface-2)] border border-[var(--line)] rounded-[var(--r)] text-xs font-semibold focus:outline-none focus:border-emerald-500"
          >
            <option value="Owned">Owned Premises</option>
            <option value="Rented">Rented Store</option>
            <option value="Leased">Long-term Leased</option>
          </select>
        </div>

        {/* Frontage Ft */}
        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-700 block">
            Store Frontage (in Feet)
          </label>
          <input
            type="number"
            value={data.frontageFt || ""}
            onChange={(e) => onChange({ frontageFt: Number(e.target.value) })}
            placeholder="e.g. 20"
            className="w-full px-3 py-2.5 bg-[var(--surface-2)] border border-[var(--line)] rounded-[var(--r)] text-xs font-semibold focus:outline-none focus:border-emerald-500"
          />
        </div>

        {/* Storage Area SqFt */}
        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-700 block">
            Warehouse / Storage Area (Sq. Ft.)
          </label>
          <input
            type="number"
            value={data.storageAreaSqFt || ""}
            onChange={(e) =>
              onChange({ storageAreaSqFt: Number(e.target.value) })
            }
            placeholder="e.g. 300"
            className="w-full px-3 py-2.5 bg-[var(--surface-2)] border border-[var(--line)] rounded-[var(--r)] text-xs font-semibold focus:outline-none focus:border-emerald-500"
          />
        </div>

        {/* Number of Floors */}
        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-700 block">
            Number of Floors
          </label>
          <input
            type="number"
            value={data.numberOfFloors || 1}
            onChange={(e) =>
              onChange({ numberOfFloors: Number(e.target.value) })
            }
            placeholder="1"
            className="w-full px-3 py-2.5 bg-[var(--surface-2)] border border-[var(--line)] rounded-[var(--r)] text-xs font-semibold focus:outline-none focus:border-emerald-500"
          />
        </div>

        {/* Parking Availability */}
        <div className="p-3 bg-[var(--surface-2)] rounded-[var(--r)] border border-[var(--line)] flex items-center justify-between mt-auto">
          <span className="text-xs font-semibold text-slate-800">
            Customer Parking Available?
          </span>
          <input
            type="checkbox"
            checked={data.parkingAvailable}
            onChange={(e) => onChange({ parkingAvailable: e.target.checked })}
            className="w-4 h-4 accent-emerald-600 rounded cursor-pointer"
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
          Next: Store Photo Collection →
        </button>
      </div>
    </div>
  );
};
