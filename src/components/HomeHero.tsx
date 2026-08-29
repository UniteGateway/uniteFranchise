import React from "react";
import { ViewMode } from "../types";
import { ArrowRight, ArrowUpRight } from "lucide-react";

interface HomeHeroProps {
  onSelectView: (view: ViewMode) => void;
  franchiseFee: number;
  serviceProfitShare: number;
  billSavingsProfitShare?: number;
  districtFranchiseFee?: number;
  districtServiceProfitShare?: number;
  districtBillSavingsProfitShare?: number;
  interTerritorialLeadShare?: number;
}

const lakh = (n: number) =>
  n >= 10_000_000 ? `${(n / 10_000_000).toFixed(n % 10_000_000 ? 1 : 0)} Cr` : `${Math.round(n / 100_000)} L`;

/**
 * Landing hero.
 *
 * Replaces a dark gradient panel with three competing buttons and a headline in gradient
 * text. This is set on paper instead: an editorial serif headline, a drafting grid, a
 * single orange call to action, and the commercial terms as a plain rule-separated table
 * rather than a stack of cards — the numbers are the argument, so they are typeset as
 * figures rather than decorated.
 */
export const HomeHero: React.FC<HomeHeroProps> = ({
  onSelectView,
  franchiseFee = 500000,
  serviceProfitShare = 20,
  billSavingsProfitShare = 30,
  districtFranchiseFee = 1000000,
  districtServiceProfitShare = 25
}) => {
  const terms: Array<{ figure: string; label: string; note: string }> = [
    {
      figure: `₹${lakh(franchiseFee)}`,
      label: "Unit store franchise",
      note: "Five-year licence"
    },
    {
      figure: `₹${lakh(districtFranchiseFee)}`,
      label: "District master rights",
      note: "Exclusive territory"
    },
    {
      figure: `${serviceProfitShare}–${districtServiceProfitShare}%`,
      label: "Service profit share",
      note: "On EPC installations"
    },
    {
      figure: `${billSavingsProfitShare}%`,
      label: "Bill savings share",
      note: "Commercial accounts"
    }
  ];

  return (
    <section className="relative overflow-hidden border-b border-[var(--line)] bg-[var(--surface)]">
      {/* Drafting paper, and one warm bloom where the sun would sit. Two effects, no more. */}
      <div className="paper-grid absolute inset-0" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -right-40 -top-52 h-[34rem] w-[34rem] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(239,125,32,0.16) 0%, rgba(239,125,32,0) 66%)"
        }}
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-[1240px] px-4 pb-16 pt-16 sm:px-6 sm:pt-24">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-20">
          {/* ── Argument ────────────────────────────────────────────── */}
          <div className="max-w-[34rem]">
            <p className="eyebrow rise mb-6 flex items-center gap-2">
              <span
                className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--accent)]"
                aria-hidden="true"
              />
              Authorised franchise network · India
            </p>

            <h1
              className="font-display rise text-[clamp(2.6rem,6.2vw,4.25rem)] leading-[0.98] text-[var(--ink)]"
              style={{ animationDelay: "70ms" }}
            >
              Your shop already has
              <br />
              the customers.
              <br />
              <span className="text-[var(--navy)]">Add solar to it.</span>
            </h1>

            <p
              className="rise mt-7 max-w-[38ch] text-[16px] leading-relaxed text-[var(--ink-2)]"
              style={{ animationDelay: "130ms" }}
            >
              Unite Solar turns an established electrical, hardware or inverter business
              into a full rooftop-solar franchise — stock, pricing, technical design,
              installation crews and subsidy paperwork, all supplied.
            </p>

            <div
              className="rise mt-9 flex flex-wrap items-center gap-3"
              style={{ animationDelay: "190ms" }}
            >
              <button
                onClick={() => onSelectView("apply")}
                className="group inline-flex h-11 items-center gap-2 rounded-[var(--r)] bg-[var(--cta)] px-5 text-[14px] font-medium text-white transition-colors hover:bg-[#d96410]"
              >
                Start an application
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>

              <button
                onClick={() => onSelectView("calculator")}
                className="inline-flex h-11 items-center gap-2 rounded-[var(--r)] border border-[var(--line-strong)] bg-[var(--surface)] px-5 text-[14px] font-medium text-[var(--ink)] transition-colors hover:bg-[var(--surface-inset)]"
              >
                Run the numbers
              </button>
            </div>

            <p
              className="rise mt-6 text-[13px] text-[var(--ink-4)]"
              style={{ animationDelay: "240ms" }}
            >
              No solar experience required. Talk to us on{" "}
              <a
                href="tel:+919667660773"
                className="text-[var(--navy)] underline decoration-[var(--line-strong)] underline-offset-4 hover:decoration-[var(--navy)]"
              >
                +91 96676 60773
              </a>
              .
            </p>
          </div>

          {/* ── Terms, as a typeset table rather than a card stack ──── */}
          <div className="rise lg:pt-3" style={{ animationDelay: "280ms" }}>
            <div className="mb-5 flex items-baseline justify-between border-b border-[var(--ink)] pb-3">
              <p className="eyebrow">Commercial terms</p>
              <button
                onClick={() => onSelectView("benefits")}
                className="group inline-flex items-center gap-1 text-[12.5px] text-[var(--ink-2)] transition-colors hover:text-[var(--navy)]"
              >
                Full breakdown
                <ArrowUpRight
                  className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-px group-hover:translate-x-px"
                  aria-hidden="true"
                />
              </button>
            </div>

            <dl>
              {terms.map((term) => (
                <div
                  key={term.label}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-4 border-b border-[var(--line)] py-4"
                >
                  <div className="min-w-0">
                    <dt className="text-[14px] font-medium text-[var(--ink)]">
                      {term.label}
                    </dt>
                    <dd className="mt-0.5 text-[12.5px] text-[var(--ink-4)]">{term.note}</dd>
                  </div>
                  <dd className="numeral whitespace-nowrap text-[26px] leading-none text-[var(--navy)]">
                    {term.figure}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-6 flex items-start gap-3 rounded-[var(--r)] border border-[var(--accent-line)] bg-[var(--accent-weak)] px-4 py-3">
              <span
                className="mt-1.5 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]"
                aria-hidden="true"
              />
              <p className="text-[13px] leading-relaxed text-[var(--ink-2)]">
                Rooftop systems qualify for the{" "}
                <strong className="font-medium text-[var(--ink)]">
                  PM Surya Ghar
                </strong>{" "}
                central subsidy — up to ₹78,000 per household, handled by our subsidy desk.
              </p>
            </div>
          </div>
        </div>

        {/* ── Proof strip ─────────────────────────────────────────────── */}
        <div
          className="rise mt-16 grid grid-cols-2 gap-px overflow-hidden rounded-[var(--r)] border border-[var(--line)] bg-[var(--line)] sm:grid-cols-4"
          style={{ animationDelay: "340ms" }}
        >
          {[
            ["18", "Districts mapped"],
            ["6", "Stores trading"],
            ["12", "Product categories"],
            ["25 yr", "Panel warranty"]
          ].map(([figure, label]) => (
            <div key={label} className="bg-[var(--surface)] px-5 py-5">
              <p className="numeral text-[26px] leading-none text-[var(--ink)]">{figure}</p>
              <p className="mt-1.5 text-[12.5px] text-[var(--ink-3)]">{label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
