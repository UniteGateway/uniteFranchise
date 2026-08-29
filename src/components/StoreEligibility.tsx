import React, { useState } from "react";
import { ViewMode } from "../types";
import { Check } from "lucide-react";
import {
  GhostCta,
  LandingContainer,
  LandingHeader,
  LandingSection,
  PrimaryCta,
} from "./ui/landing";

interface StoreEligibilityProps {
  onSelectView: (view: ViewMode) => void;
}

const criteriaList = [
  {
    title: "Existing shop / business owner",
    desc: "Preferred: electrical, hardware, inverter, pump or appliance dealers",
  },
  {
    title: "Good local market presence",
    desc: "An established name in the town or commercial market",
  },
  {
    title: "Suitable store location & frontage",
    desc: "A shop customers can walk into, with a board that can take the brand",
  },
  {
    title: "Active customer network",
    desc: "Footfall or contractor contacts already buying energy products",
  },
  {
    title: "Planned investment capacity",
    desc: "Licence fee plus working capital — we size this with you, not against a maximum",
  },
  {
    title: "Basic business infrastructure",
    desc: "Counter, phone or computer, some storage, and staff",
  },
  {
    title: "Interest in renewable energy",
    desc: "Willingness to sell rooftop solar, inverters and EV charging",
  },
  {
    title: "Ability to develop local sales",
    desc: "Customer visits and local marketing, not a passive counter",
  },
];

export const StoreEligibility: React.FC<StoreEligibilityProps> = ({
  onSelectView,
}) => {
  const [hasExistingShop, setHasExistingShop] = useState(true);
  const [selected, setSelected] = useState<string[]>(
    criteriaList.slice(0, 5).map((c) => c.title),
  );

  const toggle = (title: string) => {
    setSelected((prev) =>
      prev.includes(title) ? prev.filter((c) => c !== title) : [...prev, title],
    );
  };

  const score = Math.round((selected.length / criteriaList.length) * 100);

  return (
    <LandingSection>
      <LandingContainer>
        <LandingHeader
          kicker="Store readiness"
          title={
            <>
              A short check
              <br />
              before you apply.
            </>
          }
          lead="Existing shop owners are preferred. New entrepreneurs can still apply — HQ will tell you what is missing."
        />

        <div className="mb-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setHasExistingShop(true)}
            className={`h-10 rounded-[var(--r)] px-4 text-[13.5px] font-medium transition-colors ${
              hasExistingShop
                ? "bg-[var(--navy)] text-white"
                : "border border-[var(--line-strong)] bg-[var(--surface)] text-[var(--ink-2)] hover:bg-[var(--surface-inset)]"
            }`}
          >
            Existing business
          </button>
          <button
            type="button"
            onClick={() => setHasExistingShop(false)}
            className={`h-10 rounded-[var(--r)] px-4 text-[13.5px] font-medium transition-colors ${
              !hasExistingShop
                ? "bg-[var(--navy)] text-white"
                : "border border-[var(--line-strong)] bg-[var(--surface)] text-[var(--ink-2)] hover:bg-[var(--surface-inset)]"
            }`}
          >
            New entrepreneur
          </button>
        </div>

        <ul className="grid gap-px overflow-hidden rounded-[var(--r)] border border-[var(--line)] bg-[var(--line)] sm:grid-cols-2">
          {criteriaList.map((item) => {
            const on = selected.includes(item.title);
            return (
              <li key={item.title}>
                <button
                  type="button"
                  onClick={() => toggle(item.title)}
                  aria-pressed={on}
                  className={`flex h-full w-full items-start gap-3 bg-[var(--surface)] p-5 text-left transition-colors ${
                    on ? "bg-[var(--navy-50)]" : "hover:bg-[var(--surface-2)]"
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] border ${
                      on
                        ? "border-[var(--navy)] bg-[var(--navy)] text-white"
                        : "border-[var(--line-strong)] bg-[var(--surface)]"
                    }`}
                    aria-hidden="true"
                  >
                    {on && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
                  </span>
                  <span>
                    <span className="block text-[14px] font-medium text-[var(--ink)]">
                      {item.title}
                    </span>
                    <span className="mt-0.5 block text-[12.5px] text-[var(--ink-3)]">
                      {item.desc}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="mt-8 flex flex-col gap-5 border-t border-[var(--ink)] pt-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="numeral text-[36px] leading-none text-[var(--navy)]">
              {score}%
            </p>
            <p className="mt-2 max-w-[42ch] text-[13.5px] leading-relaxed text-[var(--ink-2)]">
              {score >= 60
                ? hasExistingShop
                  ? "This profile is a strong fit. Submit the application and HQ will take it from there."
                  : "A workable starting point. HQ will still want a store plan and investment capacity on the form."
                : "You can still apply. The franchise team will say what needs to be in place before a licence is issued."}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <GhostCta onClick={() => onSelectView("calculator")}>
              Run the numbers
            </GhostCta>
            <PrimaryCta onClick={() => onSelectView("apply")}>
              Proceed to application
            </PrimaryCta>
          </div>
        </div>
      </LandingContainer>
    </LandingSection>
  );
};
