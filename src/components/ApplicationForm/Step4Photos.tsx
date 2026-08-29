import React, { useRef, useState } from "react";
import { PhotoCollection, PhotoSlot } from "../../types";
import {
  Camera,
  Upload,
  Trash2,
  RotateCcw,
  CheckCircle2,
  Image as ImageIcon,
  MapPin,
  Clock,
} from "lucide-react";

interface Step4Props {
  data: PhotoCollection;
  onChange: (updated: PhotoCollection) => void;
  onNext: () => void;
  onPrev: () => void;
}

export const Step4Photos: React.FC<Step4Props> = ({
  data,
  onChange,
  onNext,
  onPrev,
}) => {
  const [activeSlotKey, setActiveSlotKey] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const slotDefinitions: {
    key: keyof PhotoCollection;
    title: string;
    desc: string;
    required: boolean;
  }[] = [
    {
      key: "applicantPhoto",
      title: "Applicant Photo",
      desc: "Clear face photograph of store owner / applicant",
      required: true,
    },
    {
      key: "frontElevation",
      title: "Front Elevation",
      desc: "Full shop exterior front view from street",
      required: true,
    },
    {
      key: "storeInterior",
      title: "Store Interior",
      desc: "Main shop counter & customer area inside",
      required: true,
    },
    {
      key: "signboard",
      title: "Current Signboard",
      desc: "Existing shop board / banner photograph",
      required: false,
    },
    {
      key: "productDisplay",
      title: "Product Display",
      desc: "Existing products, racks, or shelves",
      required: false,
    },
    {
      key: "storageArea",
      title: "Storage / Godown",
      desc: "Warehouse or inventory storage space",
      required: false,
    },
    {
      key: "surroundingLocation",
      title: "Surrounding Street",
      desc: "Surrounding market, street & adjacent shops",
      required: false,
    },
  ];

  const handleSelectSlotForUpload = (slotKey: keyof PhotoCollection) => {
    setActiveSlotKey(slotKey as string);
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && activeSlotKey) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        const timestamp = new Date().toLocaleString("en-IN", {
          dateStyle: "medium",
          timeStyle: "short",
        });

        const updatedSlot: PhotoSlot = {
          id: `photo-${Date.now()}`,
          title:
            slotDefinitions.find((s) => s.key === activeSlotKey)?.title ||
            "Store Photo",
          required:
            slotDefinitions.find((s) => s.key === activeSlotKey)?.required ||
            false,
          dataUrl,
          timestamp,
          locationTag: "Field Survey Tagged",
        };

        onChange({
          ...data,
          [activeSlotKey]: updatedSlot,
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDeletePhoto = (slotKey: keyof PhotoCollection) => {
    const nextData = { ...data };
    delete nextData[slotKey];
    onChange(nextData);
  };

  // Check if mandatory photos (applicant, front elevation, interior) are captured
  const mandatoryCaptured =
    Boolean(data.applicantPhoto?.dataUrl) &&
    Boolean(data.frontElevation?.dataUrl) &&
    Boolean(data.storeInterior?.dataUrl);

  return (
    <div className="space-y-6">
      <div className="border-b border-[var(--line)] pb-4">
        <h2 className="text-xl font-semibold text-slate-900">
          Step 4 — Store Photo Collection
        </h2>
        <p className="text-xs text-[var(--ink-3)]">
          Capture or upload store survey photographs directly from phone/tablet
          camera.
        </p>
      </div>

      {/* Hidden File Input for Camera/File upload */}
      <input
        type="file"
        ref={fileInputRef}
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Grid of Photo Slots */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {slotDefinitions.map((slot) => {
          const slotPhoto = data[slot.key];
          const hasImage = Boolean(slotPhoto?.dataUrl);

          return (
            <div
              key={slot.key}
              className={`p-4 rounded-lg border transition-all flex flex-col justify-between space-y-3 ${
                hasImage
                  ? "bg-emerald-50/60 border-emerald-300 shadow-xs"
                  : "bg-[var(--surface-2)] border-[var(--line)] hover:border-[var(--line-strong)]"
              }`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-xs sm:text-sm text-slate-900 flex items-center gap-1.5">
                    <span>{slot.title}</span>
                    {slot.required && (
                      <span className="text-rose-500 text-xs">*</span>
                    )}
                  </h3>
                  <p className="text-[10px] text-[var(--ink-3)] mt-0.5">
                    {slot.desc}
                  </p>
                </div>
                {hasImage ? (
                  <span className="p-1 bg-emerald-600 text-white rounded-full">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  </span>
                ) : (
                  <span className="text-[10px] font-semibold text-[var(--ink-3)] uppercase bg-slate-200 px-2 py-0.5 rounded">
                    {slot.required ? "Required" : "Optional"}
                  </span>
                )}
              </div>

              {/* Photo Preview Container */}
              {hasImage ? (
                <div className="relative rounded-[var(--r)] overflow-hidden border border-[var(--line-strong)] bg-slate-900 aspect-video group">
                  <img
                    src={slotPhoto?.dataUrl}
                    alt={slot.title}
                    className="w-full h-full object-cover"
                  />
                  {/* Metadata watermark overlay */}
                  <div className="absolute bottom-0 inset-x-0 bg-slate-950/80 p-2 text-[9px] text-white space-y-0.5 backdrop-blur-xs">
                    <div className="flex items-center gap-1 font-mono text-[var(--on-dark-accent)]">
                      <Clock className="w-3 h-3" />
                      <span>{slotPhoto?.timestamp}</span>
                    </div>
                  </div>

                  {/* Actions overlay */}
                  <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleSelectSlotForUpload(slot.key)}
                      className="p-2 bg-[var(--surface)] text-[var(--ink)] rounded-lg text-xs font-semibold hover:bg-[var(--surface-inset)] flex items-center gap-1"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Retake
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeletePhoto(slot.key)}
                      className="p-2 bg-rose-600 text-white rounded-lg text-xs font-semibold hover:bg-rose-700"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="border-2 border-dashed border-[var(--line-strong)] rounded-[var(--r)] p-4 text-center bg-[var(--surface)] space-y-2">
                  <div className="w-10 h-10 rounded-full bg-[var(--surface-inset)] text-[var(--ink-3)] mx-auto flex items-center justify-center">
                    <Camera className="w-5 h-5" />
                  </div>
                  <div className="flex justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleSelectSlotForUpload(slot.key)}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold text-[11px] shadow-xs flex items-center gap-1"
                    >
                      <Camera className="w-3 h-3" /> TAKE PHOTO
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectSlotForUpload(slot.key)}
                      className="px-3 py-1.5 bg-[var(--surface-inset)] hover:bg-slate-200 text-slate-700 rounded-lg font-semibold text-[11px] flex items-center gap-1"
                    >
                      <Upload className="w-3 h-3" /> UPLOAD
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Assurance note */}
      <p className="text-[11px] text-[var(--ink-3)] italic">
        * Mandatory survey photos: Applicant Photo, Store Front Elevation, and
        Store Interior.
      </p>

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
          disabled={!mandatoryCaptured}
          className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white px-6 py-3 rounded-[var(--r)] font-semibold text-xs uppercase tracking-wider transition"
        >
          Next: Investment Capacity →
        </button>
      </div>
    </div>
  );
};
