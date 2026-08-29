import React from "react";
import { FranchiseApplication, ViewMode } from "../types";
import { Phone } from "lucide-react";
import {
  GhostCta,
  LandingContainer,
  LandingKicker,
  LandingLead,
  LandingSection,
  LandingTitle,
  PrimaryCta,
} from "./ui/landing";

interface ApplicationSuccessProps {
  application: FranchiseApplication;
  onSelectView: (view: ViewMode) => void;
}

export const ApplicationSuccess: React.FC<ApplicationSuccessProps> = ({
  application,
  onSelectView,
}) => {
  const handleShareWhatsApp = () => {
    const text = encodeURIComponent(
      `Hello Unite Solar, I have submitted a franchise application.\n\nApplication ID: ${application.id}\nApplicant: ${application.applicant.fullName}\nFirm: ${application.business.businessName}\nCity: ${application.applicant.city}`,
    );
    window.open(`https://wa.me/919667660773?text=${text}`, "_blank");
  };

  return (
    <LandingSection grid>
      <LandingContainer className="py-20 sm:py-28">
        <div className="max-w-[760px]">
        <LandingKicker>Application received</LandingKicker>
        <LandingTitle as="h1">
          Your file is with
          <br />
          the franchise desk.
        </LandingTitle>
        <LandingLead>
          No partner account is created at this step. Sales or compliance will
          review the store, documents and territory, then call you. Keep the
          application number — HQ will ask for it.
        </LandingLead>

        <div className="mt-10 border-b border-[var(--ink)] pb-3">
          <p className="eyebrow">Application number</p>
        </div>
        <p className="numeral mt-4 text-[clamp(1.6rem,4vw,2.4rem)] leading-none text-[var(--navy)]">
          {application.id}
        </p>
        <p className="mt-3 max-w-[48ch] text-[13.5px] leading-relaxed text-[var(--ink-3)]">
          Typical first contact is 24–48 hours. Status is updated inside HQ —
          there is no applicant portal to log into yet.
        </p>

        <ol className="mt-10 grid gap-px overflow-hidden rounded-[var(--r)] border border-[var(--line)] bg-[var(--line)] sm:grid-cols-3">
          {[
            ["01", "HQ review", "Docs, store and territory are checked."],
            ["02", "Agreement", "If approved, staff send the licence pack and fee instructions."],
            ["03", "Partner login", "On activation you receive CRM access and the onboarding list."],
          ].map(([n, title, body]) => (
            <li key={n} className="bg-[var(--surface)] p-5">
              <p className="numeral text-[18px] text-[var(--navy)]">{n}</p>
              <p className="mt-3 text-[14px] font-medium text-[var(--ink)]">{title}</p>
              <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--ink-3)]">
                {body}
              </p>
            </li>
          ))}
        </ol>

        <div className="mt-8 flex flex-wrap gap-2">
          <PrimaryCta onClick={handleShareWhatsApp} arrow={false}>
            Message on WhatsApp
          </PrimaryCta>
          <GhostCta type="button" onClick={() => window.print()}>
            Print this page
          </GhostCta>
          <GhostCta type="button" onClick={() => onSelectView("presentation")}>
            Back to overview
          </GhostCta>
        </div>

        <p className="mt-8 text-[13px] text-[var(--ink-4)]">
          Need to reach someone now?{" "}
          <a
            href="tel:+919667660773"
            className="inline-flex items-center gap-1.5 text-[var(--navy)] underline decoration-[var(--line-strong)] underline-offset-4 hover:decoration-[var(--navy)]"
          >
            <Phone className="h-3.5 w-3.5" aria-hidden="true" />
            +91 96676 60773
          </a>
        </p>
        </div>
      </LandingContainer>
    </LandingSection>
  );
};
