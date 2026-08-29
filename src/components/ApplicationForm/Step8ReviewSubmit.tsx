import React, { useState } from "react";
import confetti from "canvas-confetti";
import { FranchiseApplication } from "../../types";
import {
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  Building2,
  MapPin,
  DollarSign,
  Award,
  Image,
  AlertCircle,
} from "lucide-react";

interface Step8Props {
  application: FranchiseApplication;
  onAgreeChange: (agreed: boolean) => void;
  onSubmit: () => void;
  onPrev: () => void;
  isSubmitting?: boolean;
}

export const Step8ReviewSubmit: React.FC<Step8Props> = ({
  application,
  onAgreeChange,
  onSubmit,
  onPrev,
  isSubmitting = false,
}) => {
  const [check1, setCheck1] = useState(false);
  const [check2, setCheck2] = useState(false);
  const [check3, setCheck3] = useState(false);
  const [declarationError, setDeclarationError] = useState<string | null>(null);

  const allChecked = check1 && check2 && check3;

  React.useEffect(() => {
    onAgreeChange(allChecked);
  }, [allChecked, onAgreeChange]);

  const handleSubmitClick = () => {
    if (!allChecked) {
      setDeclarationError(
        "Please accept all three declarations before submitting.",
      );
      return;
    }
    setDeclarationError(null);

    // Trigger celebration confetti
    try {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });
    } catch (e) {
      // ignore
    }

    onSubmit();
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[var(--line)] pb-4">
        <h2 className="text-xl font-semibold text-slate-900">
          Step 8 — Review & Confirm Application
        </h2>
        <p className="text-xs text-[var(--ink-3)]">
          Please review all submitted information before final submission.
        </p>
      </div>

      {/* SUMMARY SECTIONS */}
      <div className="space-y-4">
        {/* Applicant Profile Card */}
        <div className="p-4 bg-[var(--surface-2)] rounded-lg border border-[var(--line)] space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-xs uppercase tracking-wider text-[var(--ink-3)]">
              Applicant Details
            </h3>
            {application.applicant.mobileVerified && (
              <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                Mobile Verified
              </span>
            )}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-slate-800 font-medium">
            <div>
              <span className="text-[var(--ink-3)] block text-[10px]">
                Name:
              </span>{" "}
              {application.applicant.fullName}
            </div>
            <div>
              <span className="text-[var(--ink-3)] block text-[10px]">
                Mobile:
              </span>{" "}
              +91 {application.applicant.mobileNumber}
            </div>
            <div>
              <span className="text-[var(--ink-3)] block text-[10px]">
                Email:
              </span>{" "}
              {application.applicant.email}
            </div>
            <div>
              <span className="text-[var(--ink-3)] block text-[10px]">
                City:
              </span>{" "}
              {application.applicant.city}, {application.applicant.state}
            </div>
          </div>
        </div>

        {/* Business & Store Card */}
        <div className="p-4 bg-[var(--surface-2)] rounded-lg border border-[var(--line)] space-y-2">
          <h3 className="font-semibold text-xs uppercase tracking-wider text-[var(--ink-3)]">
            Business & Store Survey
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-slate-800 font-medium">
            <div>
              <span className="text-[var(--ink-3)] block text-[10px]">
                Firm Name:
              </span>{" "}
              {application.business.businessName}
            </div>
            <div>
              <span className="text-[var(--ink-3)] block text-[10px]">
                Business Type:
              </span>{" "}
              {application.business.businessType}
            </div>
            <div>
              <span className="text-[var(--ink-3)] block text-[10px]">
                Store Area:
              </span>{" "}
              {application.store.storeAreaSqFt} Sq.Ft (
              {application.store.ownershipType})
            </div>
            <div>
              <span className="text-[var(--ink-3)] block text-[10px]">
                Turnover:
              </span>{" "}
              {application.business.annualTurnoverRange}
            </div>
          </div>
        </div>

        {/* Investment & Territory */}
        <div className="p-4 bg-[var(--surface-2)] rounded-lg border border-[var(--line)] space-y-2">
          <h3 className="font-semibold text-xs uppercase tracking-wider text-[var(--ink-3)]">
            Investment & Territory
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-slate-800 font-medium">
            <div>
              <span className="text-[var(--ink-3)] block text-[10px]">
                Investment Range:
              </span>{" "}
              {application.investment.investmentRange}
            </div>
            <div>
              <span className="text-[var(--ink-3)] block text-[10px]">
                Fee Readiness:
              </span>{" "}
              {application.investment.franchiseFeeReadiness
                ? "Yes (₹5 Lakhs)"
                : "Pending"}
            </div>
            <div>
              <span className="text-[var(--ink-3)] block text-[10px]">
                Preferred Territory:
              </span>{" "}
              {application.territory.preferredCity} (
              {application.territory.preferredTerritoryArea})
            </div>
            <div>
              <span className="text-[var(--ink-3)] block text-[10px]">
                Financing Required:
              </span>{" "}
              {application.investment.financingRequired
                ? "Yes (Loan Assistance)"
                : "No"}
            </div>
          </div>
        </div>

        {/* Score Card if present */}
        {application.salesAssessment && (
          <div className="p-4 bg-slate-900 text-white rounded-lg space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase font-semibold text-[var(--on-dark-accent)]">
                Sales Assessment Score
              </span>
              <span className="text-lg font-semibold text-white">
                {application.salesAssessment.totalScore} / 100
              </span>
            </div>
            <p className="text-[11px] text-slate-300">
              Recommended Level:{" "}
              <strong className="text-white">
                {application.salesAssessment.recommendedFranchiseLevel}
              </strong>{" "}
              (Rep: {application.salesAssessment.salespersonName})
            </p>
          </div>
        )}
      </div>

      {/* MANDATORY DISCLAIMERS & CONFIRMATION BOX */}
      <div className="p-5 bg-amber-50 rounded-lg border border-amber-200 space-y-3 text-amber-950 text-xs">
        <h3 className="font-semibold text-sm text-amber-900 flex items-center gap-1.5">
          <AlertCircle className="w-4 h-4 text-amber-600" />
          Franchise Terms & Disclaimers
        </h3>

        <ul className="space-y-1.5 list-disc list-inside text-[11px] text-amber-900 leading-relaxed">
          <li>
            Information provided in this application is true and accurate to the
            best of applicant's knowledge.
          </li>
          <li>
            Franchise fee of ₹5,00,000 and applicable commercial terms have been
            clearly understood.
          </li>
          <li>
            Franchise allocation & approval is subject to official evaluation
            and site verification by Unite Solar.
          </li>
          <li>
            Territory exclusivity is subject to official approval and commercial
            terms.
          </li>
          <li>
            Financing and loan assistance are subject to lender eligibility and
            approval rules.
          </li>
          <li>
            Product margins (6–10%) and service profit share (20%) vary by
            product category and commercial arrangement.
          </li>
        </ul>

        {/* Agreement Declarations */}
        <div className="pt-3 border-t border-amber-200/80 space-y-2">
          <div className="flex items-start gap-2.5">
            <input
              type="checkbox"
              id="termsAgree1"
              checked={check1}
              onChange={(e) => setCheck1(e.target.checked)}
              className="w-4 h-4 accent-emerald-600 rounded cursor-pointer mt-0.5 flex-shrink-0"
            />
            <label
              htmlFor="termsAgree1"
              className="text-[11px] font-semibold text-amber-950 cursor-pointer leading-snug"
            >
              I confirm that the information provided is accurate and complete.
            </label>
          </div>

          <div className="flex items-start gap-2.5">
            <input
              type="checkbox"
              id="termsAgree2"
              checked={check2}
              onChange={(e) => setCheck2(e.target.checked)}
              className="w-4 h-4 accent-emerald-600 rounded cursor-pointer mt-0.5 flex-shrink-0"
            />
            <label
              htmlFor="termsAgree2"
              className="text-[11px] font-semibold text-amber-950 cursor-pointer leading-snug"
            >
              I understand that franchise approval, territory allocation,
              financing and commercial terms are subject to Unite Solar’s
              evaluation, applicable agreements and eligibility conditions.
            </label>
          </div>

          <div className="flex items-start gap-2.5">
            <input
              type="checkbox"
              id="termsAgree3"
              checked={check3}
              onChange={(e) => setCheck3(e.target.checked)}
              className="w-4 h-4 accent-emerald-600 rounded cursor-pointer mt-0.5 flex-shrink-0"
            />
            <label
              htmlFor="termsAgree3"
              className="text-[11px] font-semibold text-amber-950 cursor-pointer leading-snug"
            >
              I understand that displayed margins/profit-sharing are indicative
              commercial terms and actual earnings depend on business
              performance, applicable costs, products, projects and agreed
              terms.
            </label>
          </div>
        </div>
      </div>

      {/* Buttons */}
      <div className="pt-4 border-t border-[var(--line)] flex justify-between">
        <button
          type="button"
          onClick={onPrev}
          className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-5 py-3 rounded-[var(--r)] font-semibold text-xs uppercase"
        >
          ← Back
        </button>

        {declarationError && (
          <p
            role="alert"
            className="mb-3 text-[13px] font-medium text-[var(--bad)]"
          >
            {declarationError}
          </p>
        )}
        <button
          type="button"
          onClick={handleSubmitClick}
          disabled={!application.termsAgreed || isSubmitting}
          className="bg-[var(--cta)] hover:bg-orange-600 disabled:opacity-50 text-white px-8 py-4 rounded-lg font-semibold text-sm uppercase tracking-wider shadow-orange-500/20 hover:shadow-orange-500/40 transition transform active:scale-95 inline-flex items-center gap-2"
        >
          <Sparkles className="w-5 h-5" />
          <span>
            {isSubmitting ? "SUBMITTING..." : "SUBMIT FRANCHISE APPLICATION"}
          </span>
        </button>
      </div>
    </div>
  );
};
