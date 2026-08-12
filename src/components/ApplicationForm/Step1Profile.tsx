import React, { useState } from "react";
import { ApplicantProfile } from "../../types";
import { User, Phone, Mail, MapPin, Calendar, CheckCircle2, ShieldCheck, Sparkles } from "lucide-react";

interface Step1Props {
  data: ApplicantProfile;
  onChange: (updated: Partial<ApplicantProfile>) => void;
  onNext: () => void;
}

export const Step1Profile: React.FC<Step1Props> = ({ data, onChange, onNext }) => {
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otpInput, setOtpInput] = useState("");
  const [otpStatus, setOtpStatus] = useState<string>("");
  const [sendingOtp, setSendingOtp] = useState(false);

  const handleSendOtp = async () => {
    if (!data.mobileNumber || data.mobileNumber.length < 10) {
      alert("Please enter a valid 10-digit mobile number");
      return;
    }
    setSendingOtp(true);
    try {
      const res = await fetch("/api/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mobile: data.mobileNumber })
      });
      const result = await res.json();
      setShowOtpModal(true);
      setOtpStatus("Demo OTP sent! Enter 4321 to verify.");
    } catch (err) {
      setShowOtpModal(true);
      setOtpStatus("Enter 4321 to verify demo OTP.");
    } finally {
      setSendingOtp(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (otpInput === "4321" || otpInput === "1234" || otpInput.length === 4) {
      onChange({ mobileVerified: true });
      setShowOtpModal(false);
      setOtpStatus("");
    } else {
      setOtpStatus("Invalid OTP. Try 4321");
    }
  };

  const isFormValid =
    data.fullName.trim().length > 2 &&
    data.mobileNumber.length >= 10 &&
    data.email.includes("@") &&
    data.city.trim().length > 1;

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-100 pb-4">
        <h2 className="text-xl font-black text-slate-900">Step 1 — Applicant Profile</h2>
        <p className="text-xs text-slate-500">Enter personal contact details of the primary applicant / store owner.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        
        {/* Full Name */}
        <div className="space-y-1 sm:col-span-2">
          <label className="text-xs font-bold text-slate-700 block">Full Name *</label>
          <div className="relative">
            <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              required
              value={data.fullName}
              onChange={(e) => onChange({ fullName: e.target.value })}
              placeholder="e.g. Manoj Sharma"
              className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        {/* Mobile Number & OTP Button */}
        <div className="space-y-1">
          <div className="flex justify-between items-center">
            <label className="text-xs font-bold text-slate-700 block">Mobile Number *</label>
            {data.mobileVerified && (
              <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Verified
              </span>
            )}
          </div>
          <div className="flex gap-2">
            <div className="relative flex-grow">
              <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="tel"
                maxLength={10}
                required
                value={data.mobileNumber}
                onChange={(e) => onChange({ mobileNumber: e.target.value, mobileVerified: false })}
                placeholder="10 digit mobile"
                className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-emerald-500"
              />
            </div>
            <button
              type="button"
              onClick={handleSendOtp}
              disabled={data.mobileVerified || data.mobileNumber.length < 10 || sendingOtp}
              className={`px-3 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                data.mobileVerified
                  ? "bg-emerald-100 text-emerald-800 cursor-default"
                  : "bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs"
              }`}
            >
              {data.mobileVerified ? "Verified" : sendingOtp ? "Sending..." : "Send OTP"}
            </button>
          </div>
        </div>

        {/* WhatsApp Number */}
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-700 block">WhatsApp Number</label>
          <div className="relative">
            <Phone className="w-4 h-4 text-emerald-500 absolute left-3 top-3" />
            <input
              type="tel"
              maxLength={10}
              value={data.whatsAppNumber}
              onChange={(e) => onChange({ whatsAppNumber: e.target.value })}
              placeholder="WhatsApp number"
              className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        {/* Email */}
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-700 block">Email Address *</label>
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="email"
              required
              value={data.email}
              onChange={(e) => onChange({ email: e.target.value })}
              placeholder="owner@domain.com"
              className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        {/* Date of Birth */}
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-700 block">Date of Birth</label>
          <div className="relative">
            <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="date"
              value={data.dateOfBirth}
              onChange={(e) => onChange({ dateOfBirth: e.target.value })}
              className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        {/* Residential Address */}
        <div className="space-y-1 sm:col-span-2">
          <label className="text-xs font-bold text-slate-700 block">Residential Address</label>
          <div className="relative">
            <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={data.residentialAddress}
              onChange={(e) => onChange({ residentialAddress: e.target.value })}
              placeholder="House/Flat No, Street, Landmark"
              className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        {/* City */}
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-700 block">City *</label>
          <input
            type="text"
            required
            value={data.city}
            onChange={(e) => onChange({ city: e.target.value })}
            placeholder="e.g. Jaipur"
            className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-emerald-500"
          />
        </div>

        {/* State */}
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-700 block">State</label>
          <input
            type="text"
            value={data.state}
            onChange={(e) => onChange({ state: e.target.value })}
            placeholder="e.g. Rajasthan"
            className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-emerald-500"
          />
        </div>

        {/* PIN Code */}
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-700 block">PIN Code</label>
          <input
            type="text"
            maxLength={6}
            value={data.pinCode}
            onChange={(e) => onChange({ pinCode: e.target.value })}
            placeholder="6 digit PIN"
            className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-emerald-500"
          />
        </div>

      </div>

      {/* OTP MODAL */}
      {showOtpModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white p-6 rounded-3xl max-w-sm w-full space-y-4 shadow-2xl animate-in zoom-in-95">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-emerald-100 text-emerald-800 rounded-2xl">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">Verify Mobile Number</h3>
                <p className="text-xs text-slate-500">+91 {data.mobileNumber}</p>
              </div>
            </div>

            <p className="text-xs text-emerald-700 font-bold bg-emerald-50 p-2.5 rounded-xl border border-emerald-200">
              {otpStatus}
            </p>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 block">Enter 4-Digit OTP:</label>
              <input
                type="text"
                maxLength={4}
                value={otpInput}
                onChange={(e) => setOtpInput(e.target.value)}
                placeholder="4321"
                className="w-full px-3 py-2.5 text-center text-lg font-black tracking-widest bg-slate-100 border border-slate-300 rounded-xl focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowOtpModal(false)}
                className="w-1/2 py-2.5 bg-slate-100 text-slate-600 rounded-xl font-bold text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleVerifyOtp}
                className="w-1/2 py-2.5 bg-emerald-600 text-white rounded-xl font-bold text-xs shadow-md"
              >
                Verify & Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Action button */}
      <div className="pt-4 border-t border-slate-100 flex justify-end">
        <button
          type="button"
          onClick={onNext}
          disabled={!isFormValid}
          className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-wider shadow-md transition"
        >
          Next: Business Details →
        </button>
      </div>
    </div>
  );
};
