import React, { useState } from "react";
import { ViewMode } from "../types";
import { FileText, Layers, Megaphone, Palette, Store } from "lucide-react";
import { Logo } from "./Logo";
import {
  LandingContainer,
  LandingHeader,
  LandingSection,
  PrimaryCta,
} from "./ui/landing";

interface StoreBrandingMockupProps {
  onSelectView: (view: ViewMode) => void;
}

const brandingAssets = [
  {
    title: "Official signboard",
    desc: "LED glow board cut to the actual frontage, not a stock size.",
    icon: Store,
    tag: "Board as per site",
  },
  {
    title: "Brochures and catalogues",
    desc: "Printed product and rooftop-solar sales material for client meetings.",
    icon: FileText,
    tag: "Print kit",
  },
  {
    title: "Marketing flyers",
    desc: "Handouts for newspaper inserts and counter distribution.",
    icon: FileText,
    tag: "Local print",
  },
  {
    title: "Digital marketing",
    desc: "Meta and Google lead ads, local SEO, and social campaigns.",
    icon: Megaphone,
    tag: "HQ ads",
  },
  {
    title: "Sales deck",
    desc: "Pitch folder and tablet presentation for the counter.",
    icon: Layers,
    tag: "Sales tool",
  },
  {
    title: "Store layout",
    desc: "Floorplan and rack placement so the board and stock read as one shop.",
    icon: Palette,
    tag: "Fit-out",
  },
];

export const StoreBrandingMockup: React.FC<StoreBrandingMockupProps> = ({
  onSelectView,
}) => {
  const [storeName, setStoreName] = useState("SHARMA ELECTRICALS");
  const [townName, setTownName] = useState("JAIPUR");

  return (
    <LandingSection inset>
      <LandingContainer>
        <LandingHeader
          kicker="Store identity"
          title={
            <>
              The board on your
              <br />
              existing shop.
            </>
          }
          lead="Type the business name. This is a preview of the authorised-partner fascia — the real board is measured on site after activation."
        />

        <div className="mb-6 flex flex-wrap gap-4">
          <label className="block">
            <span className="eyebrow mb-1.5 block">Shop name</span>
            <input
              type="text"
              value={storeName}
              onChange={(e) => setStoreName(e.target.value.toUpperCase())}
              className="h-11 w-64 max-w-full rounded-[var(--r)] border border-[var(--line-strong)] bg-[var(--surface)] px-3.5 text-[14px] text-[var(--ink)] focus:border-[var(--navy)] focus:outline-none focus:ring-4 focus:ring-[var(--navy-50)]"
              placeholder="YOUR STORE NAME"
            />
          </label>
          <label className="block">
            <span className="eyebrow mb-1.5 block">City</span>
            <input
              type="text"
              value={townName}
              onChange={(e) => setTownName(e.target.value.toUpperCase())}
              className="h-11 w-48 max-w-full rounded-[var(--r)] border border-[var(--line-strong)] bg-[var(--surface)] px-3.5 text-[14px] text-[var(--ink)] focus:border-[var(--navy)] focus:outline-none focus:ring-4 focus:ring-[var(--navy-50)]"
              placeholder="CITY"
            />
          </label>
        </div>

        <div className="overflow-hidden rounded-[var(--r)] border border-[var(--line)] bg-[var(--ground)]">
          <div className="bg-[var(--navy)] px-5 py-6 text-white sm:px-8 sm:py-8">
            <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
              <div className="rounded-[var(--r)] bg-white p-2">
                <Logo size="sm" variant="dark" />
              </div>
              <div className="sm:text-right">
                <p className="eyebrow" style={{ color: "var(--on-dark-amber)" }}>
                  Authorised franchise partner
                </p>
                <p className="font-display mt-1 text-[clamp(1.35rem,3vw,2rem)] leading-tight">
                  {storeName || "YOUR STORE NAME"}
                </p>
                <p className="mt-1 text-[12px] tracking-wide text-[var(--on-dark-2)]">
                  Solar products · hybrid inverters · pumps · rooftop
                </p>
              </div>
            </div>
            <div className="mt-5 flex flex-wrap justify-between gap-2 border-t border-white/10 pt-3 text-[11.5px] text-[var(--on-dark-2)]">
              <span>{townName || "LOCAL TERRITORY"}</span>
              <span>Powered by Unite Solar</span>
            </div>
          </div>

          <div className="grid grid-cols-12 gap-px bg-[var(--line)]">
            <div className="col-span-5 bg-[var(--surface)] p-4 sm:p-5">
              <p className="eyebrow">Window</p>
              <p className="mt-3 text-[13px] font-medium text-[var(--ink)]">
                Unite TOPCon 550W
              </p>
              <p className="mt-1 text-[12.5px] text-[var(--ink-3)]">
                22.8% efficiency · tier-1 module display
              </p>
            </div>
            <div className="col-span-2 flex items-end justify-center bg-[var(--surface-inset)] py-6 text-[11px] font-medium text-[var(--ink-3)]">
              Entrance
            </div>
            <div className="col-span-5 bg-[var(--surface)] p-4 sm:p-5">
              <p className="eyebrow">Window</p>
              <p className="mt-3 text-[13px] font-medium text-[var(--ink)]">
                5 kVA hybrid inverter
              </p>
              <p className="mt-1 text-[12.5px] text-[var(--ink-3)]">
                Lithium BESS · 10-year warranty line
              </p>
            </div>
          </div>
        </div>
        <p className="mt-3 text-[12.5px] text-[var(--ink-4)]">
          Preview only. The physical board is measured after the store survey in
          onboarding.
        </p>

        <div className="mt-12 grid gap-px overflow-hidden rounded-[var(--r)] border border-[var(--line)] bg-[var(--line)] sm:grid-cols-2 lg:grid-cols-3">
          {brandingAssets.map((asset) => {
            const Icon = asset.icon;
            return (
              <article key={asset.title} className="bg-[var(--surface)] p-5">
                <p className="eyebrow">{asset.tag}</p>
                <Icon
                  className="mt-4 h-5 w-5 text-[var(--navy)]"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <h3 className="mt-3 text-[15px] font-medium text-[var(--ink)]">
                  {asset.title}
                </h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--ink-3)]">
                  {asset.desc}
                </p>
              </article>
            );
          })}
        </div>

        <div className="mt-10">
          <PrimaryCta onClick={() => onSelectView("apply")}>
            Start an application
          </PrimaryCta>
        </div>
      </LandingContainer>
    </LandingSection>
  );
};
