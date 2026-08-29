import React, { useState } from "react";
import { ViewMode } from "../types";
import {
  GhostCta,
  LandingContainer,
  LandingHeader,
  LandingSection,
  PrimaryCta,
} from "./ui/landing";

interface BusinessCalculatorProps {
  onSelectView: (view: ViewMode) => void;
  franchiseFee: number;
  serviceProfitShare: number;
  billSavingsProfitShare?: number;
  districtFranchiseFee?: number;
  districtServiceProfitShare?: number;
  districtBillSavingsProfitShare?: number;
  productMarginMin: number;
  productMarginMax: number;
}

export const BusinessCalculator: React.FC<BusinessCalculatorProps> = ({
  onSelectView,
  franchiseFee = 500000,
  serviceProfitShare = 20,
  billSavingsProfitShare = 30,
  districtFranchiseFee = 1000000,
  districtServiceProfitShare = 25,
  districtBillSavingsProfitShare = 50,
  productMarginMin,
  productMarginMax,
}) => {
  const [selectedModel, setSelectedModel] = useState<"unit" | "district">(
    "district",
  );
  const [monthlyFootfall, setMonthlyFootfall] = useState(180);
  const [conversionRatePercent, setConversionRatePercent] = useState(4);
  const [avgProjectValueLakhs, setAvgProjectValueLakhs] = useState(3.0);
  const [commercialShareMode, setCommercialShareMode] = useState<
    "installation" | "bill_savings"
  >("installation");

  const activeFee =
    selectedModel === "unit" ? franchiseFee : districtFranchiseFee;
  const activeServiceProfitShare =
    selectedModel === "unit" ? serviceProfitShare : districtServiceProfitShare;
  const activeBillSavingsShare =
    selectedModel === "unit"
      ? billSavingsProfitShare
      : districtBillSavingsProfitShare;

  const monthlySolarLeads = Math.round(
    (monthlyFootfall * conversionRatePercent) / 100,
  );
  const monthlyTotalTurnoverLakhs = monthlySolarLeads * avgProjectValueLakhs;
  const avgMargin = (productMarginMin + productMarginMax) / 2;
  const monthlyProductMarginEarning =
    (monthlyTotalTurnoverLakhs * 100000 * avgMargin) / 100;
  const monthlyServiceEarning =
    commercialShareMode === "installation"
      ? monthlyTotalTurnoverLakhs *
        100000 *
        0.15 *
        (activeServiceProfitShare / 100)
      : monthlyTotalTurnoverLakhs *
        100000 *
        0.12 *
        (activeBillSavingsShare / 100);
  const totalMonthlyEarning =
    monthlyProductMarginEarning + monthlyServiceEarning;
  const annualEarning = totalMonthlyEarning * 12;
  const paybackMonths =
    totalMonthlyEarning > 0
      ? (activeFee / totalMonthlyEarning).toFixed(1)
      : "—";

  const inr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

  return (
    <LandingSection grid>
      <LandingContainer>
        <LandingHeader
          as="h1"
          kicker="Illustrative calculator"
          title={
            <>
              Run the numbers
              <br />
              before you apply.
            </>
          }
          lead="Unit store versus district master. These figures are a model, not a forecast — conversion, tariff and local effort decide the real number."
        />

        <div className="mb-8 flex max-w-xl gap-2">
          <button
            type="button"
            onClick={() => setSelectedModel("unit")}
            className={`flex-1 rounded-[var(--r)] px-4 py-3 text-left text-[13.5px] font-medium ${
              selectedModel === "unit"
                ? "bg-[var(--navy)] text-white"
                : "border border-[var(--line-strong)] bg-[var(--surface)] text-[var(--ink-2)] hover:bg-[var(--surface-inset)]"
            }`}
          >
            <span className="block">Unit store</span>
            <span className="mt-0.5 block text-[12px] opacity-80">
              ₹{(franchiseFee / 100000).toFixed(0)} L licence · {serviceProfitShare}%
              service share
            </span>
          </button>
          <button
            type="button"
            onClick={() => setSelectedModel("district")}
            className={`flex-1 rounded-[var(--r)] px-4 py-3 text-left text-[13.5px] font-medium ${
              selectedModel === "district"
                ? "bg-[var(--navy)] text-white"
                : "border border-[var(--line-strong)] bg-[var(--surface)] text-[var(--ink-2)] hover:bg-[var(--surface-inset)]"
            }`}
          >
            <span className="block">District master</span>
            <span className="mt-0.5 block text-[12px] opacity-80">
              ₹{(districtFranchiseFee / 100000).toFixed(0)} L licence ·{" "}
              {districtServiceProfitShare}% service share
            </span>
          </button>
        </div>

        <div className="grid gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          <div className="space-y-8">
            <SliderRow
              label="Monthly shop footfall"
              valueLabel={`${monthlyFootfall} customers`}
              min={30}
              max={600}
              step={10}
              value={monthlyFootfall}
              onChange={setMonthlyFootfall}
              hints={["30 small shop", "300 medium", "600 large dealer"]}
            />
            <SliderRow
              label="Solar enquiry conversion"
              valueLabel={`${conversionRatePercent}%`}
              min={1}
              max={10}
              step={0.5}
              value={conversionRatePercent}
              onChange={setConversionRatePercent}
              hints={["1% conservative", "4% moderate", "10% high demand"]}
            />
            <SliderRow
              label="Average project value"
              valueLabel={`₹${avgProjectValueLakhs} L`}
              min={1.5}
              max={10}
              step={0.5}
              value={avgProjectValueLakhs}
              onChange={setAvgProjectValueLakhs}
              hints={["₹1.5 L · 3 kW", "₹3 L · 6 kW", "₹10 L+ commercial"]}
            />

            <div className="border-t border-[var(--line)] pt-6">
              <p className="eyebrow mb-3">Commercial share</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setCommercialShareMode("installation")}
                  className={`rounded-[var(--r)] border p-4 text-left ${
                    commercialShareMode === "installation"
                      ? "border-[var(--navy)] bg-[var(--navy-50)]"
                      : "border-[var(--line)] hover:bg-[var(--surface-inset)]"
                  }`}
                >
                  <span className="eyebrow">Option A</span>
                  <span className="mt-1 block text-[14px] font-medium text-[var(--ink)]">
                    {activeServiceProfitShare}% profit share
                  </span>
                  <span className="mt-0.5 block text-[12px] text-[var(--ink-3)]">
                    On commercial installation
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setCommercialShareMode("bill_savings")}
                  className={`rounded-[var(--r)] border p-4 text-left ${
                    commercialShareMode === "bill_savings"
                      ? "border-[var(--navy)] bg-[var(--navy-50)]"
                      : "border-[var(--line)] hover:bg-[var(--surface-inset)]"
                  }`}
                >
                  <span className="eyebrow">Option B</span>
                  <span className="mt-1 block text-[14px] font-medium text-[var(--ink)]">
                    {activeBillSavingsShare}% bill savings
                  </span>
                  <span className="mt-0.5 block text-[12px] text-[var(--ink-3)]">
                    On net power-bill savings
                  </span>
                </button>
              </div>
            </div>

            <p className="text-[14px] text-[var(--ink-2)]">
              Modelled volume:{" "}
              <strong className="font-medium text-[var(--ink)]">
                ~{monthlySolarLeads} projects / month
              </strong>{" "}
              · ₹{monthlyTotalTurnoverLakhs.toFixed(1)} L turnover
            </p>
          </div>

          <div className="rounded-[var(--r)] bg-[var(--navy)] p-6 text-[var(--on-dark)] sm:p-8">
            <p className="eyebrow" style={{ color: "var(--on-dark-amber)" }}>
              Projected monthly net
            </p>
            <p className="numeral mt-3 text-[clamp(2rem,4vw,2.75rem)] leading-none text-white">
              {inr(totalMonthlyEarning)}
            </p>
            <p className="mt-1 text-[13px] text-[var(--on-dark-2)]">per month</p>

            <dl className="mt-8">
              {[
                [`Product margin (${avgMargin}% avg)`, inr(monthlyProductMarginEarning)],
                [
                  commercialShareMode === "installation"
                    ? `Service share (${activeServiceProfitShare}%)`
                    : `Bill-savings share (${activeBillSavingsShare}%)`,
                  inr(monthlyServiceEarning),
                ],
                ["Annual projection", `${inr(annualEarning)} / year`],
                ["Payback on licence", `${paybackMonths} months`],
              ].map(([label, figure]) => (
                <div
                  key={label}
                  className="flex items-baseline justify-between gap-4 border-b border-white/10 py-3"
                >
                  <dt className="text-[13px] text-[var(--on-dark-2)]">{label}</dt>
                  <dd className="numeral text-[16px] text-white">{figure}</dd>
                </div>
              ))}
            </dl>

            <p className="mt-5 text-[12px] leading-relaxed text-[var(--on-dark-2)]">
              Illustrative only. Actual revenue depends on market, conversion and
              local effort. Not a guaranteed return.
            </p>
            <div className="mt-6 flex flex-col gap-2">
              <PrimaryCta onClick={() => onSelectView("apply")}>
                Apply with this model
              </PrimaryCta>
              <GhostCta
                className="border-white/20 bg-transparent text-white hover:bg-white/10"
                onClick={() => onSelectView("benefits")}
              >
                Full commercial breakdown
              </GhostCta>
            </div>
          </div>
        </div>
      </LandingContainer>
    </LandingSection>
  );
};

const SliderRow: React.FC<{
  label: string;
  valueLabel: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (n: number) => void;
  hints: [string, string, string];
}> = ({ label, valueLabel, min, max, step, value, onChange, hints }) => (
  <div>
    <div className="mb-2 flex items-baseline justify-between gap-3">
      <label className="text-[14px] font-medium text-[var(--ink)]">{label}</label>
      <span className="numeral text-[14px] text-[var(--navy)]">{valueLabel}</span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="h-2 w-full cursor-pointer appearance-none rounded-full bg-[var(--line)] accent-[var(--navy)]"
    />
    <div className="mt-1.5 flex justify-between text-[11.5px] text-[var(--ink-4)]">
      <span>{hints[0]}</span>
      <span>{hints[1]}</span>
      <span>{hints[2]}</span>
    </div>
  </div>
);
