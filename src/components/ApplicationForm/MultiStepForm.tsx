import React, { useState, useEffect } from "react";
import { FranchiseApplication, ViewMode } from "../../types";
import { Step1Profile } from "./Step1Profile";
import { Step2Business } from "./Step2Business";
import { Step3Store } from "./Step3Store";
import { Step4Photos } from "./Step4Photos";
import { Step5Investment } from "./Step5Investment";
import { Step6PotentialTerritory } from "./Step6PotentialTerritory";
import { Step7SalesAssessment } from "./Step7SalesAssessment";
import { Step8ReviewSubmit } from "./Step8ReviewSubmit";
import {
  FileSpreadsheet,
  CheckCircle2,
  Sparkles,
  RotateCcw,
  TriangleAlert,
} from "lucide-react";
import { api, ApiError, type ApiEnvelope } from "../../lib/api";
import { PHOTO_TYPE_BY_SLOT, type ApiApplication } from "../../lib/adapters";
import { ConfirmDialog } from "../ui/primitives";

interface MultiStepFormProps {
  onSuccessSubmit: (app: FranchiseApplication) => void;
  onSelectView: (view: ViewMode) => void;
  initialData?: Partial<FranchiseApplication>;
}

export const MultiStepForm: React.FC<MultiStepFormProps> = ({
  onSuccessSubmit,
  onSelectView,
  initialData,
}) => {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const [formData, setFormData] = useState<FranchiseApplication>(() => {
    // Try restoring draft from localStorage
    const savedDraft = localStorage.getItem("unite_solar_application_draft");
    if (savedDraft) {
      try {
        return JSON.parse(savedDraft);
      } catch (e) {
        // fallback
      }
    }

    return {
      id: `US-FR-${Math.floor(100000 + Math.random() * 900000)}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: "Application Started",
      termsAgreed: false,
      applicant: {
        fullName: "",
        mobileNumber: "",
        whatsAppNumber: "",
        email: "",
        dateOfBirth: "",
        residentialAddress: "",
        city: "",
        state: "Rajasthan",
        pinCode: "",
        mobileVerified: false,
        ...initialData?.applicant,
      },
      business: {
        businessName: "",
        businessType: "Electrical Store",
        yearsInBusiness: "5 Years",
        annualTurnoverRange: "₹25 Lakhs - ₹50 Lakhs",
        gstAvailable: true,
        gstNumber: "",
        panAvailable: true,
        panNumber: "",
        existingDealerships: "",
        numberOfEmployees: "3 Staff",
        customerBaseEstimate: "150 monthly repeat clients",
        ...initialData?.business,
      },
      store: {
        storeAddress: "",
        storeAreaSqFt: 600,
        ownershipType: "Owned",
        frontageFt: 20,
        storageAreaSqFt: 250,
        parkingAvailable: true,
        numberOfFloors: 1,
        ...initialData?.store,
      },
      photos: {
        ...initialData?.photos,
      },
      investment: {
        investmentRange: "₹10–25 Lakhs",
        franchiseFeeReadiness: true,
        workingCapitalAvailable: "₹10 Lakhs",
        expectedMonthlyInvestment: "₹1.5 Lakhs",
        financingRequired: false,
        loanAssistanceRequested: false,
        ...initialData?.investment,
      },
      potential: {
        monthlyCustomersServed: "100–250",
        sellsElectricalProducts: true,
        hasSalesStaff: true,
        hasInstallationTechnicians: false,
        hasDeliveryVehicle: true,
        hasSolarExperience: false,
        ...initialData?.potential,
      },
      territory: {
        preferredCity: "",
        district: "",
        pinCode: "",
        preferredTerritoryArea: "",
        nearbyTowns: "",
        existingUniteFranchiseKnown: false,
        ...initialData?.territory,
      },
      salesAssessment: {
        leadSource: "Field Shop Visit",
        salespersonName: "Self / Field Rep",
        territoryName: "Local Zone",
        siteVisitDate: new Date().toISOString().split("T")[0],
        locationQualityScore: 16,
        businessQualityScore: 16,
        investmentCapabilityScore: 16,
        customerNetworkScore: 12,
        infrastructureScore: 8,
        solarPotentialScore: 12,
        competitionDetails: "Moderate competition",
        recommendedFranchiseLevel: "Standard Partner",
        salespersonRemarks: "Good prospect with active store footprint.",
        totalScore: 80,
        ...initialData?.salesAssessment,
      },
    };
  });

  // Save draft locally on edit
  useEffect(() => {
    localStorage.setItem(
      "unite_solar_application_draft",
      JSON.stringify(formData),
    );
  }, [formData]);

  const stepsList = [
    { num: 1, name: "Profile" },
    { num: 2, name: "Business" },
    { num: 3, name: "Store" },
    { num: 4, name: "Photos" },
    { num: 5, name: "Investment" },
    { num: 6, name: "Potential" },
    { num: 7, name: "Assessment" },
    { num: 8, name: "Review & Submit" },
  ];

  const handleFinalSubmit = async () => {
    setIsSubmitting(true);
    setSubmitError(null);

    const finalApp: FranchiseApplication = {
      ...formData,
      status: "Application Submitted",
      updatedAt: new Date().toISOString(),
    };

    try {
      // The API expects applicant/business/store objects with its own field names, not
      // the form's view model. Posting formData verbatim (as this did before) failed
      // validation on the very first field, and the error was swallowed.
      const response = await api.post<ApiEnvelope<ApiApplication>>(
        "/api/applications",
        {
          applicant: {
            fullName: finalApp.applicant.fullName,
            mobile: finalApp.applicant.mobileNumber,
            whatsapp:
              finalApp.applicant.whatsAppNumber ||
              finalApp.applicant.mobileNumber,
            email: finalApp.applicant.email,
            dateOfBirth: finalApp.applicant.dateOfBirth || null,
            address: finalApp.applicant.residentialAddress,
            city: finalApp.applicant.city,
            district: finalApp.territory.district || finalApp.applicant.city,
            state: finalApp.applicant.state,
            pincode: finalApp.applicant.pinCode,
          },
          business: {
            businessName: finalApp.business.businessName,
            businessType: finalApp.business.businessType
              .toUpperCase()
              .replace(/\s+/g, "_"),
            yearsInBusiness: finalApp.business.yearsInBusiness,
            annualTurnoverRange: finalApp.business.annualTurnoverRange,
            monthlyCustomerRange: finalApp.potential.monthlyCustomersServed,
            solarExperience: finalApp.potential.hasSolarExperience
              ? "DEALER"
              : "None",
            employeeCount: finalApp.business.numberOfEmployees,
            existingDealerships: finalApp.business.existingDealerships,
            gstAvailable: finalApp.business.gstAvailable,
            gstNumber: finalApp.business.gstNumber || null,
            panAvailable: finalApp.business.panAvailable,
            panNumber: finalApp.business.panNumber || null,
          },
          store: {
            address: finalApp.store.storeAddress,
            city: finalApp.applicant.city,
            district: finalApp.territory.district || finalApp.applicant.city,
            state: finalApp.applicant.state,
            pincode: finalApp.applicant.pinCode,
            latitude: finalApp.store.latitude,
            longitude: finalApp.store.longitude,
            areaSqFt: finalApp.store.storeAreaSqFt,
            frontage: `${finalApp.store.frontageFt} ft`,
            storageArea: `${finalApp.store.storageAreaSqFt} sq ft`,
            parkingAvailable: finalApp.store.parkingAvailable,
            floorCount: finalApp.store.numberOfFloors,
            ownershipType: finalApp.store.ownershipType.toUpperCase(),
            googleMapsUrl: finalApp.store.googleMapsUrl || null,
          },
          investmentCapacity: finalApp.investment.investmentRange,
          financingRequired: finalApp.investment.financingRequired,
          loanAssistanceRequired: finalApp.investment.loanAssistanceRequested,
          territoryId: finalApp.territory.territoryId || undefined,
          photos: (
            Object.entries(finalApp.photos) as Array<
              [keyof typeof PHOTO_TYPE_BY_SLOT, (typeof finalApp.photos)[keyof typeof finalApp.photos]]
            >
          )
            .filter(([, photo]) => Boolean(photo?.dataUrl))
            .map(([slot, photo]) => ({
              type: PHOTO_TYPE_BY_SLOT[slot],
              fileUrl: photo!.dataUrl as string,
              fileName: `${slot}.jpg`,
              capturedAt: photo!.timestamp,
            })),
          scoringCriteria: {
            hasSalesStaff: finalApp.potential.hasSalesStaff,
            hasTechnicians: finalApp.potential.hasInstallationTechnicians,
            readyForFranchiseFee: finalApp.investment.franchiseFeeReadiness,
          },
        },
        { anonymous: true },
      );

      // The draft is only cleared once the server has confirmed the write, so a failed
      // submission does not lose the applicant's work.
      localStorage.removeItem("unite_solar_application_draft");

      onSuccessSubmit({
        ...finalApp,
        id: response.data.id,
        createdAt: response.data.createdAt,
        updatedAt: response.data.updatedAt,
        salesAssessment: finalApp.salesAssessment
          ? {
              ...finalApp.salesAssessment,
              totalScore: response.data.potentialScore,
            }
          : finalApp.salesAssessment,
      });
    } catch (err) {
      setSubmitError(
        err instanceof ApiError
          ? err.message
          : "Could not reach the server. Your draft has been kept — please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Asks via an in-app dialog; performResetForm does the work once confirmed.
  const handleResetForm = () => setResetConfirmOpen(true);

  const performResetForm = () => {
    setResetConfirmOpen(false);
    localStorage.removeItem("unite_solar_application_draft");
    window.location.reload();
  };

  return (
    <div className="bg-[var(--surface-2)] min-h-screen py-10 px-4">
      <div className="container mx-auto max-w-4xl space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-[var(--surface)] p-6 rounded-[var(--r)] border border-[var(--line)] ">
          <div>
            <span className="text-[10px] font-semibold text-emerald-700 uppercase bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
              Unite Solar Onboarding Engine
            </span>
            <h1 className="text-2xl font-semibold text-slate-900 mt-1">
              Franchise Application Form
            </h1>
            <p className="text-xs text-[var(--ink-3)]">
              Draft ID: {formData.id} • Auto-saved locally
            </p>
          </div>

          <button
            type="button"
            onClick={handleResetForm}
            className="text-xs font-semibold text-[var(--ink-3)] hover:text-slate-800 flex items-center gap-1 bg-[var(--surface-inset)] px-3 py-1.5 rounded-lg"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Clear Draft
          </button>
        </div>

        {/* PROGRESS STEP INDICATOR BAR */}
        {/* Wraps rather than scrolling: at common widths the eighth step was clipped
            mid-word with no scroll affordance, which reads as broken, not scrollable. */}
        <div className="bg-[var(--surface)] p-4 rounded-[var(--r)] border border-[var(--line)]">
          <div className="flex flex-wrap items-center gap-2">
            {stepsList.map((step, idx) => {
              const isDone = currentStep > step.num;
              const isCurrent = currentStep === step.num;

              return (
                <React.Fragment key={step.num}>
                  <button
                    type="button"
                    onClick={() => setCurrentStep(step.num)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-[var(--r)] text-xs font-semibold transition ${
                      isCurrent
                        ? "bg-emerald-600 text-white  shadow-emerald-600/20"
                        : isDone
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-[var(--surface-inset)] text-[var(--ink-3)] hover:bg-slate-200"
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-full text-[10px] flex items-center justify-center ${
                        isCurrent
                          ? "bg-[var(--surface)] text-emerald-800 font-semibold"
                          : isDone
                            ? "bg-emerald-600 text-white"
                            : "bg-slate-300 text-slate-700"
                      }`}
                    >
                      {isDone ? "✓" : step.num}
                    </span>
                    <span>{step.name}</span>
                  </button>
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* STEP CONTENT CONTAINER */}
        <div className="bg-[var(--surface)] rounded-[var(--r)] p-6 sm:p-10 border border-[var(--line)] ">
          {currentStep === 1 && (
            <Step1Profile
              data={formData.applicant}
              onChange={(upd) =>
                setFormData({
                  ...formData,
                  applicant: { ...formData.applicant, ...upd },
                })
              }
              onNext={() => setCurrentStep(2)}
            />
          )}

          {currentStep === 2 && (
            <Step2Business
              data={formData.business}
              onChange={(upd) =>
                setFormData({
                  ...formData,
                  business: { ...formData.business, ...upd },
                })
              }
              onNext={() => setCurrentStep(3)}
              onPrev={() => setCurrentStep(1)}
            />
          )}

          {currentStep === 3 && (
            <Step3Store
              data={formData.store}
              onChange={(upd) =>
                setFormData({
                  ...formData,
                  store: { ...formData.store, ...upd },
                })
              }
              onNext={() => setCurrentStep(4)}
              onPrev={() => setCurrentStep(2)}
            />
          )}

          {currentStep === 4 && (
            <Step4Photos
              data={formData.photos}
              onChange={(updPhotos) =>
                setFormData({ ...formData, photos: updPhotos })
              }
              onNext={() => setCurrentStep(5)}
              onPrev={() => setCurrentStep(3)}
            />
          )}

          {currentStep === 5 && (
            <Step5Investment
              data={formData.investment}
              onChange={(upd) =>
                setFormData({
                  ...formData,
                  investment: { ...formData.investment, ...upd },
                })
              }
              onNext={() => setCurrentStep(6)}
              onPrev={() => setCurrentStep(4)}
            />
          )}

          {currentStep === 6 && (
            <Step6PotentialTerritory
              potentialData={formData.potential}
              territoryData={formData.territory}
              onPotentialChange={(upd) =>
                setFormData({
                  ...formData,
                  potential: { ...formData.potential, ...upd },
                })
              }
              onTerritoryChange={(upd) =>
                setFormData({
                  ...formData,
                  territory: { ...formData.territory, ...upd },
                })
              }
              onNext={() => setCurrentStep(7)}
              onPrev={() => setCurrentStep(5)}
            />
          )}

          {currentStep === 7 && (
            <Step7SalesAssessment
              data={formData.salesAssessment!}
              onChange={(upd) =>
                setFormData({ ...formData, salesAssessment: upd })
              }
              onNext={() => setCurrentStep(8)}
              onPrev={() => setCurrentStep(6)}
            />
          )}

          {currentStep === 8 && (
            <>
              {submitError && (
                <div
                  role="alert"
                  className="mb-4 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3"
                >
                  <TriangleAlert
                    className="mt-0.5 h-5 w-5 shrink-0 text-red-500"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-sm font-semibold text-red-800">
                      Your application was not submitted
                    </p>
                    <p className="mt-0.5 text-xs text-red-700">{submitError}</p>
                  </div>
                </div>
              )}
              <Step8ReviewSubmit
                application={formData}
                onAgreeChange={(agreed) =>
                  setFormData({ ...formData, termsAgreed: agreed })
                }
                onSubmit={handleFinalSubmit}
                onPrev={() => setCurrentStep(7)}
                isSubmitting={isSubmitting}
              />
            </>
          )}
        </div>
      </div>
      <ConfirmDialog
        open={resetConfirmOpen}
        title="Reset this application draft?"
        description="Everything entered so far is cleared and the form starts again from step 1. This cannot be undone."
        confirmLabel="Reset draft"
        tone="danger"
        onConfirm={performResetForm}
        onCancel={() => setResetConfirmOpen(false)}
      />
    </div>
  );
};
