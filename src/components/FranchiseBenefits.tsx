import React, { useState } from "react";
import { ViewMode, InvestmentRange } from "../types";
import {
  Briefcase,
  Check,
  Download,
  Headphones,
  Landmark,
  Layers,
  Percent,
  BookOpen,
  Wrench,
  FileText,
} from "lucide-react";
import {
  GhostCta,
  HairlineCard,
  LandingContainer,
  LandingHeader,
  LandingSection,
  PrimaryCta,
} from "./ui/landing";

interface FranchiseBenefitsProps {
  onSelectView: (view: ViewMode) => void;
  franchiseFee: number;
  districtFranchiseFee?: number;
  serviceProfitShare: number;
  districtServiceProfitShare?: number;
  billSavingsProfitShare?: number;
  districtBillSavingsProfitShare?: number;
  productMarginMin: number;
  productMarginMax: number;
}

const investmentOptions: InvestmentRange[] = [
  "₹5–10 Lakhs",
  "₹10–25 Lakhs",
  "₹25–50 Lakhs",
  "₹50 Lakhs–₹1 Crore",
  "₹1 Crore+",
];

const supportCards = [
  {
    title: "Sales CRM",
    subtitle: "Unite Sales CRM",
    icon: Briefcase,
    points: [
      "Leads and enquiries",
      "Customer directory",
      "Quotation generator",
      "Follow-ups",
      "Pipeline",
    ],
  },
  {
    title: "Stock CRM",
    subtitle: "Unite Inventory Engine",
    icon: Layers,
    points: [
      "Live stock",
      "Product catalogue",
      "Inventory orders",
      "Availability",
      "Dispatch tracking",
    ],
  },
  {
    title: "Customer care",
    subtitle: "Central support",
    icon: Headphones,
    points: [
      "Toll-free enquiry line",
      "Ticket escalation",
      "Warranty claims",
      "Feedback",
    ],
  },
  {
    title: "Installation",
    subtitle: "Crews from Unite",
    icon: Wrench,
    points: [
      "Site survey",
      "Certified installers",
      "Quality audits",
      "Commissioning",
    ],
  },
  {
    title: "Engineering",
    subtitle: "System design",
    icon: FileText,
    points: [
      "Sizing and design",
      "Single-line diagrams",
      "Product selection",
      "Net-metering papers",
    ],
  },
  {
    title: "MSME training",
    subtitle: "Business and solar",
    icon: BookOpen,
    points: [
      "Operations",
      "Solar technicals",
      "Sales",
      "Digital marketing and CRM",
    ],
  },
  {
    title: "Finance desk",
    subtitle: "Loan assistance",
    icon: Landmark,
    points: [
      "Bank loan guidance",
      "Customer EMI options",
      "Document checklist",
      "Lender tie-ups",
    ],
  },
  {
    title: "Subsidy desk",
    subtitle: "PM Surya Ghar",
    icon: Percent,
    points: [
      "Portal filing",
      "Eligibility",
      "State policy updates",
      "Direct subsidy credit help",
    ],
  },
];

export const FranchiseBenefits: React.FC<FranchiseBenefitsProps> = ({
  onSelectView,
  franchiseFee,
  districtFranchiseFee = 1000000,
  serviceProfitShare,
  districtServiceProfitShare = 25,
  billSavingsProfitShare = 30,
  districtBillSavingsProfitShare = 50,
  productMarginMin,
  productMarginMax,
}) => {
  const [selectedInvestment, setSelectedInvestment] =
    useState<InvestmentRange>("₹10–25 Lakhs");
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  const handleDownloadProspectus = async () => {
    setIsDownloading(true);
    try {
      const { generateProspectusPDF } = await import(
        "../utils/prospectusGenerator"
      );
      generateProspectusPDF({
        franchiseFee,
        districtFranchiseFee,
        serviceProfitShare,
        districtServiceProfitShare,
        billSavingsProfitShare,
        districtBillSavingsProfitShare,
        productMarginMin,
        productMarginMax,
      });
      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 3500);
    } catch (err) {
      console.error("Failed to generate prospectus PDF:", err);
    } finally {
      setIsDownloading(false);
    }
  };

  const terms = [
    {
      figure: `₹${franchiseFee.toLocaleString("en-IN")}`,
      label: "Unit store licence",
      note: "Five years. Board, kit, CRM and HQ leads included.",
    },
    {
      figure: `₹${districtFranchiseFee.toLocaleString("en-IN")}`,
      label: "District master rights",
      note: "Exclusive territory plus company-lead share.",
    },
    {
      figure: `${serviceProfitShare}–${districtServiceProfitShare}%`,
      label: "Service profit share",
      note: "On eligible commercial / EPC installations.",
    },
    {
      figure: `${billSavingsProfitShare}–${districtBillSavingsProfitShare}%`,
      label: "Bill-savings share",
      note: "On net power-bill savings, commercial accounts.",
    },
    {
      figure: `${productMarginMin}–${productMarginMax}%`,
      label: "Product margin",
      note: "Modules, inverters, batteries, pumps, EV charging.",
    },
  ];

  return (
    <LandingSection>
      <LandingContainer>
        <LandingHeader
          kicker="Commercial structure"
          title={
            <>
              The numbers,
              <br />
              then the support.
            </>
          }
          lead="Licence fee, two service-share options, product margin, and the HQ desk that actually runs design, stock, subsidy and training."
          action={
            <GhostCta
              onClick={handleDownloadProspectus}
              disabled={isDownloading}
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              {downloadSuccess ? "Prospectus saved" : "Download prospectus"}
            </GhostCta>
          }
        />

        <div className="grid gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          <div>
            <div className="mb-4 flex items-baseline justify-between border-b border-[var(--ink)] pb-3">
              <p className="eyebrow">Licence and share</p>
              <button
                type="button"
                onClick={() => onSelectView("calculator")}
                className="text-[12.5px] text-[var(--ink-2)] hover:text-[var(--navy)]"
              >
                Run the calculator →
              </button>
            </div>
            <dl>
              {terms.map((term) => (
                <div
                  key={term.label}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-4 border-b border-[var(--line)] py-4"
                >
                  <div>
                    <dt className="text-[14px] font-medium text-[var(--ink)]">
                      {term.label}
                    </dt>
                    <dd className="mt-0.5 text-[12.5px] text-[var(--ink-4)]">
                      {term.note}
                    </dd>
                  </div>
                  <dd className="numeral whitespace-nowrap text-[24px] leading-none text-[var(--navy)]">
                    {term.figure}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-[12.5px] leading-relaxed text-[var(--ink-4)]">
              Earnings depend on project scale, tariff, net metering and the
              commercial contract. Partner brands are subject to category terms.
              No guaranteed income.
            </p>
          </div>

          <div className="rounded-[var(--r)] bg-[var(--navy)] p-6 text-[var(--on-dark)] sm:p-7">
            <p className="eyebrow" style={{ color: "var(--on-dark-amber)" }}>
              Included with the licence
            </p>
            <ul className="mt-5 space-y-3 text-[13.5px] leading-relaxed text-[var(--on-dark-2)]">
              {[
                "Five-year territory rights",
                "Board cut to site measurements",
                "Product and solar brochures",
                "Promotional flyers",
                "Local digital marketing support",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--on-dark-amber)]"
                    strokeWidth={2.25}
                    aria-hidden="true"
                  />
                  {item}
                </li>
              ))}
            </ul>

            <p className="eyebrow mt-8" style={{ color: "var(--on-dark-2)" }}>
              Planned investment capacity
            </p>
            <div className="mt-3 grid gap-1.5">
              {investmentOptions.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setSelectedInvestment(opt)}
                  className={`flex h-10 items-center justify-between rounded-[var(--r)] px-3 text-left text-[13px] ${
                    selectedInvestment === opt
                      ? "bg-[var(--cta)] text-white"
                      : "bg-white/8 text-[var(--on-dark-2)] hover:bg-white/12"
                  }`}
                >
                  {opt}
                  {selectedInvestment === opt && (
                    <Check className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              ))}
            </div>
            <p className="mt-4 text-[12px] leading-relaxed text-[var(--on-dark-2)]">
              Do not assume you need the top band. HQ sizes store readiness and
              territory, not a maximum cheque.
            </p>
            <PrimaryCta
              className="mt-6 w-full"
              onClick={() => onSelectView("apply")}
            >
              Apply at {selectedInvestment}
            </PrimaryCta>
          </div>
        </div>

        <div className="mt-16">
          <LandingHeader
            kicker="What HQ actually runs"
            title="The desk behind the shop."
            lead="You sell locally. Design, stock, warranty, training and subsidy filing sit with Unite Solar."
          />
          <div className="grid gap-px overflow-hidden rounded-[var(--r)] border border-[var(--line)] bg-[var(--line)] sm:grid-cols-2 lg:grid-cols-4">
            {supportCards.map((card) => {
              const Icon = card.icon;
              return (
                <HairlineCard
                  key={card.title}
                  className="rounded-none border-0 p-5"
                >
                  <Icon
                    className="h-5 w-5 text-[var(--navy)]"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <h3 className="mt-4 text-[15px] font-medium text-[var(--ink)]">
                    {card.title}
                  </h3>
                  <p className="mt-0.5 text-[12.5px] text-[var(--ink-4)]">
                    {card.subtitle}
                  </p>
                  <ul className="mt-3 space-y-1">
                    {card.points.map((pt) => (
                      <li
                        key={pt}
                        className="text-[12.5px] leading-relaxed text-[var(--ink-3)]"
                      >
                        {pt}
                      </li>
                    ))}
                  </ul>
                </HairlineCard>
              );
            })}
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-[var(--ink)] pt-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-[42ch] text-[15px] leading-relaxed text-[var(--ink-2)]">
            Next step is the application. HQ reviews it; you do not log into a
            CRM until the franchise is activated.
          </p>
          <div className="flex flex-wrap gap-2">
            <GhostCta
              onClick={handleDownloadProspectus}
              disabled={isDownloading}
            >
              Download prospectus
            </GhostCta>
            <PrimaryCta onClick={() => onSelectView("apply")}>
              Start an application
            </PrimaryCta>
          </div>
        </div>
      </LandingContainer>
    </LandingSection>
  );
};
