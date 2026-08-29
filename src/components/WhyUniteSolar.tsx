import React from "react";
import { ViewMode } from "../types";
import {
  LandingContainer,
  LandingHeader,
  LandingSection,
  PrimaryCta,
} from "./ui/landing";

interface WhyUniteSolarProps {
  onSelectView: (view: ViewMode) => void;
}

const comparisons = [
  {
    without: "Limited product range and a single-brand dependency",
    with: "Multiple product categories and partner brands, including Godrej",
  },
  {
    without: "No central technical or solar design support",
    with: "Engineering, site sizing and SLD drawings from HQ",
  },
  {
    without: "Independent sourcing with high MOQ and inventory risk",
    with: "Central stock dispatch and a stock CRM",
  },
  {
    without: "Installation and safety handled alone",
    with: "Certified installation crews commissioned by Unite Solar",
  },
  {
    without: "Paper-based customer tracking",
    with: "Sales CRM with leads, quotations and follow-ups",
  },
  {
    without: "No industry training or business guidance",
    with: "MSME programme covering solar, sales and operations",
  },
  {
    without: "No loan or subsidy help for customers",
    with: "Loan desk and PM Surya Ghar subsidy paperwork",
  },
  {
    without: "A local signboard with no national brand",
    with: "Official Unite Solar board cut to the store frontage",
  },
  {
    without: "Customer care handled at the counter",
    with: "Central warranty and ticket support",
  },
];

export const WhyUniteSolar: React.FC<WhyUniteSolarProps> = ({ onSelectView }) => {
  return (
    <LandingSection inset>
      <LandingContainer>
        <LandingHeader
          kicker="Independent vendor vs authorised partner"
          title={
            <>
              What changes
              <br />
              when you join.
            </>
          }
          lead="The same shop, with stock, design, installation, subsidy paperwork and a national brand behind it."
        />

        <div className="overflow-hidden rounded-[var(--r)] border border-[var(--line)]">
          <div className="hidden grid-cols-2 border-b border-[var(--ink)] bg-[var(--surface)] md:grid">
            <p className="eyebrow px-5 py-3 text-[var(--ink-4)]">Without Unite Solar</p>
            <p className="eyebrow border-l border-[var(--line)] px-5 py-3 text-[var(--navy)]">
              Authorised partner
            </p>
          </div>

          <dl>
            {comparisons.map((row) => (
              <div
                key={row.with}
                className="grid grid-cols-1 border-b border-[var(--line)] last:border-b-0 md:grid-cols-2"
              >
                <div className="px-5 py-4">
                  <dt className="eyebrow mb-1.5 md:hidden">Without</dt>
                  <dd className="text-[14px] leading-relaxed text-[var(--ink-3)]">
                    {row.without}
                  </dd>
                </div>
                <div className="border-t border-[var(--line)] bg-[var(--navy-50)] px-5 py-4 md:border-t-0 md:border-l">
                  <dt className="eyebrow mb-1.5 text-[var(--navy)] md:hidden">With</dt>
                  <dd className="text-[14px] font-medium leading-relaxed text-[var(--ink)]">
                    {row.with}
                  </dd>
                </div>
              </div>
            ))}
          </dl>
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
