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
import { FileSpreadsheet, CheckCircle2, Sparkles, RotateCcw } from "lucide-react";

interface MultiStepFormProps {
  onSuccessSubmit: (app: FranchiseApplication) => void;
  onSelectView: (view: ViewMode) => void;
  initialData?: Partial<FranchiseApplication>;
}

export const MultiStepForm: React.FC<MultiStepFormProps> = ({
  onSuccessSubmit,
  onSelectView,
  initialData
}) => {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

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
        ...initialData?.applicant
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
        ...initialData?.business
      },
      store: {
        storeAddress: "",
        storeAreaSqFt: 600,
        ownershipType: "Owned",
        frontageFt: 20,
        storageAreaSqFt: 250,
        parkingAvailable: true,
        numberOfFloors: 1,
        ...initialData?.store
      },
      photos: {
        ...initialData?.photos
      },
      investment: {
        investmentRange: "₹10–25 Lakhs",
        franchiseFeeReadiness: true,
        workingCapitalAvailable: "₹10 Lakhs",
        expectedMonthlyInvestment: "₹1.5 Lakhs",
        financingRequired: false,
        loanAssistanceRequested: false,
        ...initialData?.investment
      },
      potential: {
        monthlyCustomersServed: "100–250",
        sellsElectricalProducts: true,
        hasSalesStaff: true,
        hasInstallationTechnicians: false,
        hasDeliveryVehicle: true,
        hasSolarExperience: false,
        ...initialData?.potential
      },
      territory: {
        preferredCity: "",
        district: "",
        pinCode: "",
        preferredTerritoryArea: "",
        nearbyTowns: "",
        existingUniteFranchiseKnown: false,
        ...initialData?.territory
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
        ...initialData?.salesAssessment
      }
    };
  });

  // Save draft locally on edit
  useEffect(() => {
    localStorage.setItem("unite_solar_application_draft", JSON.stringify(formData));
  }, [formData]);

  const stepsList = [
    { num: 1, name: "Profile" },
    { num: 2, name: "Business" },
    { num: 3, name: "Store" },
    { num: 4, name: "Photos" },
    { num: 5, name: "Investment" },
    { num: 6, name: "Potential" },
    { num: 7, name: "Assessment" },
    { num: 8, name: "Review & Submit" }
  ];

  const handleFinalSubmit = async () => {
    setIsSubmitting(true);
    const finalApp: FranchiseApplication = {
      ...formData,
      status: "Application Submitted",
      updatedAt: new Date().toISOString()
    };

    try {
      await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(finalApp)
      });
    } catch (e) {
      // offline fallback
    } finally {
      setIsSubmitting(false);
      localStorage.removeItem("unite_solar_application_draft");
      onSuccessSubmit(finalApp);
    }
  };

  const handleResetForm = () => {
    if (confirm("Reset current application draft?")) {
      localStorage.removeItem("unite_solar_application_draft");
      window.location.reload();
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen py-10 px-4">
      <div className="container mx-auto max-w-4xl space-y-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <div>
            <span className="text-[10px] font-bold text-emerald-700 uppercase bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
              Unite Solar Onboarding Engine
            </span>
            <h1 className="text-2xl font-black text-slate-900 mt-1">Franchise Application Form</h1>
            <p className="text-xs text-slate-500">Draft ID: {formData.id} • Auto-saved locally</p>
          </div>

          <button
            type="button"
            onClick={handleResetForm}
            className="text-xs font-bold text-slate-500 hover:text-slate-800 flex items-center gap-1 bg-slate-100 px-3 py-1.5 rounded-lg"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Clear Draft
          </button>
        </div>

        {/* PROGRESS STEP INDICATOR BAR */}
        <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-sm overflow-x-auto">
          <div className="flex items-center justify-between min-w-max gap-2 px-2">
            {stepsList.map((step, idx) => {
              const isDone = currentStep > step.num;
              const isCurrent = currentStep === step.num;

              return (
                <React.Fragment key={step.num}>
                  <button
                    type="button"
                    onClick={() => setCurrentStep(step.num)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold transition ${
                      isCurrent
                        ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/20"
                        : isDone
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                    }`}
                  >
                    <span className={`w-5 h-5 rounded-full text-[10px] flex items-center justify-center ${
                      isCurrent ? "bg-white text-emerald-800 font-extrabold" : isDone ? "bg-emerald-600 text-white" : "bg-slate-300 text-slate-700"
                    }`}>
                      {isDone ? "✓" : step.num}
                    </span>
                    <span>{step.name}</span>
                  </button>

                  {idx < stepsList.length - 1 && (
                    <div className={`w-4 h-0.5 ${currentStep > step.num ? "bg-emerald-500" : "bg-slate-200"}`} />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* STEP CONTENT CONTAINER */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-xl">
          {currentStep === 1 && (
            <Step1Profile
              data={formData.applicant}
              onChange={(upd) => setFormData({ ...formData, applicant: { ...formData.applicant, ...upd } })}
              onNext={() => setCurrentStep(2)}
            />
          )}

          {currentStep === 2 && (
            <Step2Business
              data={formData.business}
              onChange={(upd) => setFormData({ ...formData, business: { ...formData.business, ...upd } })}
              onNext={() => setCurrentStep(3)}
              onPrev={() => setCurrentStep(1)}
            />
          )}

          {currentStep === 3 && (
            <Step3Store
              data={formData.store}
              onChange={(upd) => setFormData({ ...formData, store: { ...formData.store, ...upd } })}
              onNext={() => setCurrentStep(4)}
              onPrev={() => setCurrentStep(2)}
            />
          )}

          {currentStep === 4 && (
            <Step4Photos
              data={formData.photos}
              onChange={(updPhotos) => setFormData({ ...formData, photos: updPhotos })}
              onNext={() => setCurrentStep(5)}
              onPrev={() => setCurrentStep(3)}
            />
          )}

          {currentStep === 5 && (
            <Step5Investment
              data={formData.investment}
              onChange={(upd) => setFormData({ ...formData, investment: { ...formData.investment, ...upd } })}
              onNext={() => setCurrentStep(6)}
              onPrev={() => setCurrentStep(4)}
            />
          )}

          {currentStep === 6 && (
            <Step6PotentialTerritory
              potentialData={formData.potential}
              territoryData={formData.territory}
              onPotentialChange={(upd) => setFormData({ ...formData, potential: { ...formData.potential, ...upd } })}
              onTerritoryChange={(upd) => setFormData({ ...formData, territory: { ...formData.territory, ...upd } })}
              onNext={() => setCurrentStep(7)}
              onPrev={() => setCurrentStep(5)}
            />
          )}

          {currentStep === 7 && (
            <Step7SalesAssessment
              data={formData.salesAssessment!}
              onChange={(upd) => setFormData({ ...formData, salesAssessment: upd })}
              onNext={() => setCurrentStep(8)}
              onPrev={() => setCurrentStep(6)}
            />
          )}

          {currentStep === 8 && (
            <Step8ReviewSubmit
              application={formData}
              onAgreeChange={(agreed) => setFormData({ ...formData, termsAgreed: agreed })}
              onSubmit={handleFinalSubmit}
              onPrev={() => setCurrentStep(7)}
              isSubmitting={isSubmitting}
            />
          )}
        </div>

      </div>
    </div>
  );
};
