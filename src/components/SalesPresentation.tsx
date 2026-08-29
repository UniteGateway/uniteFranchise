import React, { useState } from "react";
import { ViewMode, BusinessType } from "../types";
import { AlertTriangle, MessageSquareQuote } from "lucide-react";
import { useAuth } from "../lib/authContext";
import {
  GhostCta,
  LandingContainer,
  LandingHeader,
  LandingSection,
  PrimaryCta,
} from "./ui/landing";

interface SalesPresentationProps {
  onSelectView: (view: ViewMode) => void;
  onSelectCategory?: (category: BusinessType) => void;
}

const categories: {
  name: BusinessType;
  desc: string;
  fit: string;
}[] = [
  { name: "Electrical Store", desc: "Wires, switches and lighting already on the counter.", fit: "High synergy" },
  { name: "Electrical Dealer", desc: "Wholesale and retail electrical distributors.", fit: "High synergy" },
  { name: "Hardware Store", desc: "Tools and contractor clientele.", fit: "Strong reach" },
  { name: "Inverter Dealer", desc: "Home inverter and UPS shops moving into hybrid solar.", fit: "Direct match" },
  { name: "Battery Dealer", desc: "Automotive and tubular batteries looking at BESS.", fit: "Direct match" },
  { name: "Pump Dealer", desc: "Agricultural and submersible pump suppliers.", fit: "Solar pumps" },
  { name: "Building Material Dealer", desc: "Cement, steel, roofing and glass.", fit: "Footfall" },
  { name: "Appliance Dealer", desc: "Electronics, AC and home appliances.", fit: "Growing demand" },
  { name: "Industrial Electrical Supplier", desc: "Factories and commercial buildings.", fit: "Commercial" },
  { name: "Existing Solar Dealer", desc: "Independent vendors who want brand and backend.", fit: "Expert" },
  { name: "Contractor", desc: "Electrical, civil, rooftop and MEP contractors.", fit: "Project" },
  { name: "Other Local Business", desc: "Shop owners adding a solar counter.", fit: "New line" },
];

const TABS = [
  { id: 1, label: "The market" },
  { id: 2, label: "The partnership" },
  { id: 3, label: "Who can join" },
] as const;

const salesGuidance: Record<
  1 | 2 | 3,
  {
    title: string;
    whatToShow: string;
    whatToSay: string;
    keyQuestion: string;
    recommendedAction: string;
    complianceNote: string;
  }
> = {
  1: {
    title: "The market",
    whatToShow:
      "Rising local electricity bills, PM Surya Ghar ₹78,000 subsidy, ₹2–5 Cr annual district solar market size.",
    whatToSay:
      "“Sir, solar is no longer just a luxury. With rising power tariffs and Central Government rooftop subsidies, your daily customers are actively looking for reliable solar solutions right here in this market.”",
    keyQuestion:
      "“Do you already have customers asking about solar panels, inverters, or battery backup?”",
    recommendedAction:
      "Confirm the shop owner’s customer footfall and gauge their familiarity with rooftop solar demand.",
    complianceNote:
      "Never promise fixed returns. Highlight expanding market demand and policy tailwinds.",
  },
  2: {
    title: "The partnership",
    whatToShow:
      "₹5 Lakh Unit Store Fee, 20% Net Profit Share on Eligible Services, 6–10% Product Margin range, full tech/stock/installation backend.",
    whatToSay:
      "“With a ₹5 Lakh franchise fee, you receive an authorized 5-year partnership, store glow signboard, CRM & Stock software, MSME certified training, consumer solar loan facilitation, and complete engineering & installation support from Unite Solar HQ.”",
    keyQuestion:
      "“How do we handle installation if I don't have solar engineers?” → “Unite Solar handles the site engineering, design drawings, and technical commissioning while you close the local customer.”",
    recommendedAction:
      "Walk through the deliverables (store signboard, brochures, CRM, technical team) and start an application.",
    complianceNote:
      "Explain that profit sharing applies to eligible commercial/utility services as per commercial policy.",
  },
  3: {
    title: "Who can join",
    whatToShow:
      "Category matching for Electrical, Battery, Hardware, Pump, and Appliance dealers.",
    whatToSay:
      "“Because you already operate a physical store with footfall and local trust, you are the ideal Unite Solar partner. You don't need to rebuild a business from scratch; solar adds a high-ticket line to the existing shop.”",
    keyQuestion:
      "“How quickly can my store get started?” → “Application takes about 10 minutes. HQ reviews the file, then agreement and fee, then activation.”",
    recommendedAction:
      "Select their business category and start the franchise application.",
    complianceNote:
      "Confirm the applicant understands that franchise fee readiness and a physical store presence are required.",
  },
};

export const SalesPresentation: React.FC<SalesPresentationProps> = ({
  onSelectView,
  onSelectCategory,
}) => {
  const { user, hasRole } = useAuth();
  const isStaff = Boolean(user) && !hasRole("FRANCHISE_PARTNER");
  const [activeSlide, setActiveSlide] = useState<1 | 2 | 3>(1);
  const [showSalesScript, setShowSalesScript] = useState(false);
  const script = salesGuidance[activeSlide];

  const handleCategoryClick = (catName: BusinessType) => {
    onSelectCategory?.(catName);
    onSelectView("apply");
  };

  return (
    <LandingSection inset>
      <LandingContainer>
        <LandingHeader
          kicker="The argument"
          as="h2"
          title={
            <>
              Solar is already
              <br />
              walking into the shop.
            </>
          }
          lead="Tariffs, the rooftop subsidy, and a physical counter that people already trust. The franchise is the backend those customers need."
          action={
            <div className="flex flex-wrap gap-2">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveSlide(tab.id)}
                  aria-current={activeSlide === tab.id ? "true" : undefined}
                  className={`h-10 rounded-[var(--r)] px-3.5 text-[13px] font-medium transition-colors ${
                    activeSlide === tab.id
                      ? "bg-[var(--navy)] text-white"
                      : "border border-[var(--line-strong)] bg-[var(--surface)] text-[var(--ink-2)] hover:bg-[var(--surface-inset)]"
                  }`}
                >
                  <span className="numeral mr-1.5 text-[12px] opacity-70">
                    0{tab.id}
                  </span>
                  {tab.label}
                </button>
              ))}
            </div>
          }
        />

        {isStaff && (
          <div className="mb-6 flex justify-end">
            <button
              type="button"
              onClick={() => setShowSalesScript((v) => !v)}
              className={`inline-flex h-9 items-center gap-1.5 rounded-[var(--r)] px-3 text-[12.5px] font-medium ${
                showSalesScript
                  ? "border border-[var(--accent-line)] bg-[var(--accent-weak)] text-[var(--warn)]"
                  : "border border-[var(--line-strong)] text-[var(--ink-2)] hover:bg-[var(--surface)]"
              }`}
            >
              <MessageSquareQuote className="h-3.5 w-3.5" aria-hidden="true" />
              {showSalesScript ? "Hide field script" : "Field sales script"}
            </button>
          </div>
        )}

        {isStaff && showSalesScript && script && (
          <aside className="mb-8 rounded-[var(--r)] border border-[var(--accent-line)] bg-[var(--accent-weak)] p-5">
            <p className="eyebrow mb-3 text-[var(--warn)]">
              Field sales script · {script.title}
            </p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                ["Show", script.whatToShow],
                ["Say", script.whatToSay],
                ["Ask", script.keyQuestion],
                ["Next", script.recommendedAction],
              ].map(([label, body]) => (
                <div key={label}>
                  <p className="eyebrow mb-1.5">{label}</p>
                  <p className="text-[13px] leading-relaxed text-[var(--ink-2)]">
                    {body}
                  </p>
                </div>
              ))}
            </div>
            <p className="mt-4 flex items-start gap-2 text-[12.5px] text-[var(--warn)]">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {script.complianceNote}
            </p>
          </aside>
        )}

        {activeSlide === 1 && (
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
            <div>
              <h3 className="font-display text-[clamp(1.4rem,2.6vw,1.85rem)] leading-tight text-[var(--ink)]">
                Demand is already local. The gap is a shop that can fulfil it.
              </h3>
              <p className="mt-4 max-w-[48ch] text-[15px] leading-relaxed text-[var(--ink-2)]">
                Rising tariffs, PM Surya Ghar (up to ₹78,000 per household) and
                cheaper hardware have made rooftop solar a counter conversation
                in every district — homes, factories, hotels and farms.
              </p>

              <dl className="mt-8">
                {[
                  ["Residential rooftop", "3–10 kW systems. Subsidy desk handled by HQ."],
                  ["Commercial & industrial", "20–500 kW for factories, hotels and schools."],
                  ["Pumps and storage", "Agricultural solar pumps and lithium BESS backup."],
                ].map(([label, note]) => (
                  <div
                    key={label}
                    className="border-b border-[var(--line)] py-4 first:border-t first:border-[var(--ink)]"
                  >
                    <dt className="text-[14px] font-medium text-[var(--ink)]">
                      {label}
                    </dt>
                    <dd className="mt-0.5 text-[13px] text-[var(--ink-3)]">{note}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="rounded-[var(--r)] bg-[var(--navy)] p-6 text-[var(--on-dark)] sm:p-8">
              <p className="eyebrow" style={{ color: "var(--on-dark-amber)" }}>
                District demand, typical
              </p>
              <p className="numeral mt-4 text-[40px] leading-none text-white">
                ₹2–5 Cr
              </p>
              <p className="mt-2 text-[13px] text-[var(--on-dark-2)]">
                Annual solar project volume in an average tier-2 or tier-3 district.
              </p>
              <p className="mt-6 border-t border-white/10 pt-5 text-[13.5px] leading-relaxed text-[var(--on-dark-2)]">
                Local buyers prefer a trusted nearby store over an unverified
                online vendor. The franchise puts stock, design and installation
                behind that store.
              </p>
              <div className="mt-8 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setActiveSlide(2)}
                  className="inline-flex h-11 items-center rounded-[var(--r)] border border-white/20 px-5 text-[14px] font-medium text-white hover:bg-white/10"
                >
                  The partnership
                </button>
                <PrimaryCta onClick={() => onSelectView("apply")}>
                  Start an application
                </PrimaryCta>
              </div>
            </div>
          </div>
        )}

        {activeSlide === 2 && (
          <div className="space-y-8">
            <dl className="grid gap-px overflow-hidden rounded-[var(--r)] border border-[var(--line)] bg-[var(--line)] sm:grid-cols-2">
              <div className="bg-[var(--surface)] p-6">
                <p className="eyebrow">Unit store · ₹5 L licence</p>
                <p className="numeral mt-3 text-[32px] leading-none text-[var(--navy)]">
                  20%
                </p>
                <p className="mt-2 text-[13.5px] text-[var(--ink-2)]">
                  Net profit share on eligible services, plus 6–10% product
                  margin. Five-year licence, board, CRM and HQ installation.
                </p>
              </div>
              <div className="bg-[var(--navy)] p-6 text-[var(--on-dark)]">
                <p className="eyebrow" style={{ color: "var(--on-dark-amber)" }}>
                  District master · ₹10 L licence
                </p>
                <p className="numeral mt-3 text-[32px] leading-none text-white">
                  25% + 50%
                </p>
                <p className="mt-2 text-[13.5px] text-[var(--on-dark-2)]">
                  25% service profit, 50% bill-savings share, company-lead
                  revenue shared, and 12.5% on inter-territorial work.
                </p>
              </div>
            </dl>

            <div className="grid gap-px overflow-hidden rounded-[var(--r)] border border-[var(--line)] bg-[var(--line)] md:grid-cols-3">
              {[
                [
                  "Technology",
                  "Sales CRM, stock app, quotation generator and design tools — issued on activation.",
                ],
                [
                  "Installation",
                  "You close the customer. HQ does site engineering, drawings and commissioning.",
                ],
                [
                  "Store kit",
                  "Glow board cut to site, brochures, flyers, and local digital marketing support.",
                ],
              ].map(([title, body]) => (
                <div key={title} className="bg-[var(--surface)] p-6">
                  <h3 className="text-[15px] font-medium text-[var(--ink)]">
                    {title}
                  </h3>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-[var(--ink-3)]">
                    {body}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <PrimaryCta onClick={() => onSelectView("apply")}>
                Start an application
              </PrimaryCta>
              <GhostCta onClick={() => setActiveSlide(3)}>Who can join</GhostCta>
            </div>
          </div>
        )}

        {activeSlide === 3 && (
          <div>
            <p className="mb-6 max-w-[54ch] text-[15px] leading-relaxed text-[var(--ink-2)]">
              If you already run one of these businesses, you are the intended
              partner. New entrepreneurs can apply; HQ will still want a store
              and investment capacity.
            </p>
            <ul className="grid gap-px overflow-hidden rounded-[var(--r)] border border-[var(--line)] bg-[var(--line)] sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((cat) => (
                <li key={cat.name}>
                  <button
                    type="button"
                    onClick={() => handleCategoryClick(cat.name)}
                    className="group flex h-full w-full flex-col bg-[var(--surface)] p-5 text-left transition-colors hover:bg-[var(--navy-50)]"
                  >
                    <span className="eyebrow text-[var(--ink-4)]">{cat.fit}</span>
                    <span className="mt-3 text-[15px] font-medium text-[var(--ink)] group-hover:text-[var(--navy)]">
                      {cat.name}
                    </span>
                    <span className="mt-1 text-[12.5px] leading-relaxed text-[var(--ink-3)]">
                      {cat.desc}
                    </span>
                    <span className="mt-4 text-[12.5px] font-medium text-[var(--navy)]">
                      Apply with this category →
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <PrimaryCta onClick={() => onSelectView("apply")}>
                Check eligibility and apply
              </PrimaryCta>
            </div>
          </div>
        )}
      </LandingContainer>
    </LandingSection>
  );
};
