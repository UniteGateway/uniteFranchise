import React from "react";
import { ArrowRight } from "lucide-react";
import type { ViewMode } from "../../types";

/**
 * Public-site primitives that match HomeHero.
 *
 * The landing used to be a stack of independent mini-pages: centred uppercase pills,
 * emerald cards, drop shadows, and a dark footer. Hero is paper, left-aligned type,
 * hairline rules, navy numerals, and one orange CTA. These wrappers keep every
 * subsequent band on that system.
 */

export const LandingSection: React.FC<{
  children: React.ReactNode;
  className?: string;
  /** Drafting grid behind the content — use on the first band after the hero. */
  grid?: boolean;
  /** Cool ground instead of white paper, for alternating bands. */
  inset?: boolean;
}> = ({ children, className = "", grid = false, inset = false }) => (
  <section
    className={`relative overflow-hidden border-b border-[var(--line)] ${
      inset ? "bg-[var(--ground)]" : "bg-[var(--surface)]"
    } ${className}`}
  >
    {grid && <div className="paper-grid absolute inset-0" aria-hidden="true" />}
    {children}
  </section>
);

export const LandingContainer: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = "" }) => (
  <div className={`relative mx-auto max-w-[1240px] px-4 py-16 sm:px-6 sm:py-20 ${className}`}>
    {children}
  </div>
);

export const LandingKicker: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => (
  <p className="eyebrow mb-5 flex items-center gap-2">
    <span
      className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--accent)]"
      aria-hidden="true"
    />
    {children}
  </p>
);

export const LandingTitle: React.FC<{
  children: React.ReactNode;
  as?: "h1" | "h2";
  className?: string;
}> = ({ children, as: Tag = "h2", className = "" }) => (
  <Tag
    className={`font-display text-[clamp(1.85rem,4.2vw,3.1rem)] leading-[1.02] text-[var(--ink)] ${className}`}
  >
    {children}
  </Tag>
);

export const LandingLead: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = "" }) => (
  <p
    className={`mt-5 max-w-[52ch] text-[16px] leading-relaxed text-[var(--ink-2)] ${className}`}
  >
    {children}
  </p>
);

export const LandingHeader: React.FC<{
  kicker: React.ReactNode;
  title: React.ReactNode;
  lead?: React.ReactNode;
  action?: React.ReactNode;
  as?: "h1" | "h2";
}> = ({ kicker, title, lead, action, as = "h2" }) => (
  <div className="mb-10 flex flex-col gap-6 sm:mb-12 sm:flex-row sm:items-end sm:justify-between">
    <div className="min-w-0 max-w-[40rem]">
      <LandingKicker>{kicker}</LandingKicker>
      <LandingTitle as={as}>{title}</LandingTitle>
      {lead && <LandingLead>{lead}</LandingLead>}
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </div>
);

export const PrimaryCta: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & { arrow?: boolean }
> = ({ children, className = "", arrow = true, ...rest }) => (
  <button
    className={`group inline-flex h-11 items-center justify-center gap-2 rounded-[var(--r)] bg-[var(--cta)] px-5 text-[14px] font-medium text-white transition-colors hover:bg-[var(--cta-hover)] disabled:cursor-not-allowed disabled:opacity-55 ${className}`}
    {...rest}
  >
    {children}
    {arrow && (
      <ArrowRight
        className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
        aria-hidden="true"
      />
    )}
  </button>
);

export const GhostCta: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({
  children,
  className = "",
  ...rest
}) => (
  <button
    className={`inline-flex h-11 items-center justify-center gap-2 rounded-[var(--r)] border border-[var(--line-strong)] bg-[var(--surface)] px-5 text-[14px] font-medium text-[var(--ink)] transition-colors hover:bg-[var(--surface-inset)] disabled:cursor-not-allowed disabled:opacity-55 ${className}`}
    {...rest}
  >
    {children}
  </button>
);

export const HairlineCard: React.FC<{
  children: React.ReactNode;
  className?: string;
  as?: "div" | "article" | "section";
}> = ({ children, className = "", as: Tag = "div" }) => (
  <Tag
    className={`rounded-[var(--r)] border border-[var(--line)] bg-[var(--surface)] ${className}`}
  >
    {children}
  </Tag>
);

const AWARD_STEPS: Array<{ n: string; title: string; body: string }> = [
  {
    n: "01",
    title: "Apply",
    body: "Eight-step form from the public site. No account is created. You receive an application number on submit.",
  },
  {
    n: "02",
    title: "HQ reviews",
    body: "Sales, admin or compliance own the file, check documents and the store, and move the status. HQ contacts you — there is no applicant login yet.",
  },
  {
    n: "03",
    title: "Agreement & fee",
    body: "Staff send the franchise agreement and collect the licence fee. Signing is handled offline today, not as in-app e-sign.",
  },
  {
    n: "04",
    title: "Activate & onboard",
    body: "HQ activates the franchise. That creates the partner login, allots the territory, and opens a 12-point onboarding checklist (CRM, branding, training, launch).",
  },
];

/** Honest pipeline strip — what the product actually does, not the intended portal. */
export const AwardPipeline: React.FC<{
  onSelectView: (view: ViewMode) => void;
}> = ({ onSelectView }) => (
  <LandingSection grid>
    <LandingContainer>
      <LandingHeader
        kicker="How a franchise is awarded"
        title={
          <>
            Four steps from
            <br />
            application to store.
          </>
        }
        lead="The public form is anonymous. Status lives with HQ until they activate you — then you get a partner login and the onboarding list."
        action={
          <PrimaryCta onClick={() => onSelectView("apply")}>
            Start an application
          </PrimaryCta>
        }
      />

      <ol className="grid gap-px overflow-hidden rounded-[var(--r)] border border-[var(--line)] bg-[var(--line)] sm:grid-cols-2 lg:grid-cols-4">
        {AWARD_STEPS.map((step) => (
          <li key={step.n} className="bg-[var(--surface)] p-5 sm:p-6">
            <p className="numeral text-[22px] leading-none text-[var(--navy)]">
              {step.n}
            </p>
            <h3 className="mt-4 text-[15px] font-medium text-[var(--ink)]">
              {step.title}
            </h3>
            <p className="mt-2 text-[13px] leading-relaxed text-[var(--ink-3)]">
              {step.body}
            </p>
          </li>
        ))}
      </ol>
    </LandingContainer>
  </LandingSection>
);
