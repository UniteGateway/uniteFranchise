import React from "react";
import { FranchiseApplication, ViewMode } from "../types";
import { CheckCircle2, Share2, Phone, FileText, ArrowRight, Sparkles, Building2, Download } from "lucide-react";
import { Logo } from "./Logo";

interface ApplicationSuccessProps {
  application: FranchiseApplication;
  onSelectView: (view: ViewMode) => void;
}

export const ApplicationSuccess: React.FC<ApplicationSuccessProps> = ({
  application,
  onSelectView
}) => {
  const handleShareWhatsApp = () => {
    const text = encodeURIComponent(
      `Hello Unite Solar Team, I have submitted my franchise application!\n\nApplication ID: ${application.id}\nApplicant: ${application.applicant.fullName}\nFirm Name: ${application.business.businessName}\nCity: ${application.applicant.city}`
    );
    window.open(`https://wa.me/919667660773?text=${text}`, "_blank");
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="bg-slate-50 min-h-screen py-12 px-4">
      <div className="container mx-auto max-w-3xl space-y-8 text-center">
        
        {/* Main Success Card */}
        <div className="bg-white rounded-xl p-8 sm:p-12 border border-slate-200 shadow-sm space-y-6">
          
          <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-xl mx-auto flex items-center justify-center font-bold shadow-sm animate-bounce">
            <CheckCircle2 className="w-12 h-12" />
          </div>

          <div className="space-y-2">
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
              Application Submitted Successfully
            </span>
            <h1 className="text-3xl sm:text-4xl font-semibold text-slate-900 tracking-tight">
              Welcome to the Unite Solar Family!
            </h1>
            <p className="text-slate-600 text-sm max-w-lg mx-auto">
              Thank you for your interest in becoming an authorised Unite Solar Franchise Partner.
            </p>
          </div>

          {/* Application ID Pill */}
          <div className="p-4 bg-slate-900 text-white rounded-lg max-w-md mx-auto space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Your Official Application ID</span>
            <div className="text-2xl sm:text-3xl font-semibold text-[var(--on-dark-accent)] font-mono tracking-widest">
              {application.id}
            </div>
            <span className="text-[10px] text-slate-400">Save this ID for tracking and follow-up</span>
          </div>

          <p className="text-xs text-[var(--ink-3)] max-w-md mx-auto leading-relaxed">
            Our zonal franchise evaluation team will review your site survey, location details, and business profile. You will be contacted within 24 to 48 hours for the next step.
          </p>

          {/* Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-slate-100 max-w-md mx-auto">
            <button
              onClick={handlePrint}
              className="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-[var(--ink)] rounded-xl font-bold text-xs flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              <span>Print / Download</span>
            </button>

            <button
              onClick={handleShareWhatsApp}
              className="px-4 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-xs"
            >
              <Share2 className="w-4 h-4" />
              <span>Share WhatsApp</span>
            </button>

            <button
              onClick={() => onSelectView("crm")}
              className="px-4 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2"
            >
              <FileText className="w-4 h-4 text-[var(--on-dark-amber)]" />
              <span>View in CRM</span>
            </button>
          </div>

        </div>

        {/* Support Help Box */}
        <div className="bg-emerald-900 text-white p-6 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-left space-y-1">
            <h3 className="font-bold text-base">Need immediate assistance?</h3>
            <p className="text-xs text-slate-200">Connect directly with our Franchise Zonal Representative.</p>
          </div>
          <a
            href="tel:9667660773"
            className="px-5 py-3 bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-xs rounded-xl flex items-center gap-2 whitespace-nowrap shadow-md"
          >
            <Phone className="w-4 h-4" />
            <span>Call +91 96676 60773</span>
          </a>
        </div>

      </div>
    </div>
  );
};
