import React, { useState } from "react";
import { ApplicantProfile } from "../../types";
import {
  User,
  Phone,
  Mail,
  MapPin,
  Calendar,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { api, ApiError } from "../../lib/api";

interface Step1Props {
  data: ApplicantProfile;
  onChange: (updated: Partial<ApplicantProfile>) => void;
  onNext: () => void;
}

export const Step1Profile: React.FC<Step1Props> = ({
  data,
  onChange,
  onNext,
}) => {
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otpInput, setOtpInput] = useState("");
  const [otpStatus, setOtpStatus] = useState<string>("");
  const [otpError, setOtpError] = useState<string | null>(null);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);

  const handleSendOtp = async () => {
    if (
      !data.mobileNumber ||
      data.mobileNumber.replace(/\D/g, "").length < 10
    ) {
      setOtpError("Enter a valid 10-digit mobile number first.");
      return;
    }

    setSendingOtp(true);
    setOtpError(null);

    try {
      const result = await api.post<{
        success: boolean;
        message: string;
        channel?: "whatsapp" | "sms" | null;
        devMode?: boolean;
      }>("/api/otp/send", { mobile: data.mobileNumber }, { anonymous: true });

      setShowOtpModal(true);
      setOtpInput("");
      setOtpStatus(
        result.devMode
          ? "No WhatsApp or SMS provider is configured — the code was printed to the server console."
          : result.channel === "whatsapp"
            ? `Check WhatsApp on +91 ${data.mobileNumber} for a 6-digit code.`
            : result.channel === "sms"
              ? `Check SMS on +91 ${data.mobileNumber} for a 6-digit code.`
              : result.message,
      );
    } catch (err) {
      // A throttled resend (429) carries a useful message, so it is surfaced as-is.
      setOtpError(
        err instanceof ApiError
          ? err.message
          : "Could not send the OTP. Please try again.",
      );
    } finally {
      setSendingOtp(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (otpInput.replace(/\D/g, "").length !== 6) {
      setOtpError("Enter the 6-digit code you received.");
      return;
    }

    setVerifyingOtp(true);
    setOtpError(null);

    try {
      // Verification is decided by the server against a hashed, expiring challenge.
      // This used to pass for any 4-digit input without contacting the API at all.
      await api.post(
        "/api/otp/verify",
        { mobile: data.mobileNumber, otp: otpInput },
        { anonymous: true },
      );

      onChange({ mobileVerified: true });
      setShowOtpModal(false);
      setOtpStatus("");
      setOtpInput("");
    } catch (err) {
      setOtpError(
        err instanceof ApiError
          ? err.message
          : "Could not verify the code. Please try again.",
      );
    } finally {
      setVerifyingOtp(false);
    }
  };

  const isFormValid =
    data.fullName.trim().length > 2 &&
    data.mobileNumber.length >= 10 &&
    data.email.includes("@") &&
    data.city.trim().length > 1;

  return (
    <div className="space-y-6">
      <div className="border-b border-[var(--line)] pb-4">
        <h2 className="text-xl font-semibold text-slate-900">
          Step 1 — Applicant Profile
        </h2>
        <p className="text-xs text-[var(--ink-3)]">
          Enter personal contact details of the primary applicant / store owner.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Full Name */}
        <div className="space-y-1 sm:col-span-2">
          <label className="text-xs font-semibold text-slate-700 block">
            Full Name *
          </label>
          <div className="relative">
            <User className="w-4 h-4 text-[var(--ink-3)] absolute left-3 top-3" />
            <input
              type="text"
              required
              value={data.fullName}
              onChange={(e) => onChange({ fullName: e.target.value })}
              placeholder="e.g. Manoj Sharma"
              className="w-full pl-9 pr-3 py-2.5 bg-[var(--surface-2)] border border-[var(--line)] rounded-[var(--r)] text-xs font-semibold focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        {/* Mobile Number & OTP Button */}
        <div className="space-y-1">
          <div className="flex justify-between items-center">
            <label className="text-xs font-semibold text-slate-700 block">
              Mobile Number *
            </label>
            {data.mobileVerified && (
              <span className="text-[10px] font-semibold text-emerald-600 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Verified
              </span>
            )}
          </div>
          <div className="flex gap-2">
            <div className="relative flex-grow">
              <Phone className="w-4 h-4 text-[var(--ink-3)] absolute left-3 top-3" />
              <input
                type="tel"
                maxLength={10}
                required
                value={data.mobileNumber}
                onChange={(e) =>
                  onChange({
                    mobileNumber: e.target.value,
                    mobileVerified: false,
                  })
                }
                placeholder="10 digit mobile"
                className="w-full pl-9 pr-3 py-2.5 bg-[var(--surface-2)] border border-[var(--line)] rounded-[var(--r)] text-xs font-semibold focus:outline-none focus:border-emerald-500"
              />
            </div>
            <button
              type="button"
              onClick={handleSendOtp}
              disabled={
                data.mobileVerified ||
                data.mobileNumber.length < 10 ||
                sendingOtp
              }
              className={`px-3 py-2.5 rounded-[var(--r)] text-xs font-semibold whitespace-nowrap transition ${
                data.mobileVerified
                  ? "bg-emerald-100 text-emerald-800 cursor-default"
                  : "bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs"
              }`}
            >
              {data.mobileVerified
                ? "Verified"
                : sendingOtp
                  ? "Sending..."
                  : "Send OTP"}
            </button>
          </div>
          {/* Send failures happen before the modal opens, so they are shown here too. */}
          {otpError && !showOtpModal && (
            <p role="alert" className="text-xs font-semibold text-red-600">
              {otpError}
            </p>
          )}
          {!data.mobileVerified && (
            <p className="text-[10px] text-[var(--ink-3)]">
              Optional. We try WhatsApp first, then SMS. You can continue without verifying.
            </p>
          )}
        </div>

        {/* WhatsApp Number */}
        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-700 block">
            WhatsApp Number
          </label>
          <div className="relative">
            <Phone className="w-4 h-4 text-emerald-500 absolute left-3 top-3" />
            <input
              type="tel"
              maxLength={10}
              value={data.whatsAppNumber}
              onChange={(e) => onChange({ whatsAppNumber: e.target.value })}
              placeholder="WhatsApp number"
              className="w-full pl-9 pr-3 py-2.5 bg-[var(--surface-2)] border border-[var(--line)] rounded-[var(--r)] text-xs font-semibold focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        {/* Email */}
        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-700 block">
            Email Address *
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-[var(--ink-3)] absolute left-3 top-3" />
            <input
              type="email"
              required
              value={data.email}
              onChange={(e) => onChange({ email: e.target.value })}
              placeholder="owner@domain.com"
              className="w-full pl-9 pr-3 py-2.5 bg-[var(--surface-2)] border border-[var(--line)] rounded-[var(--r)] text-xs font-semibold focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        {/* Date of Birth */}
        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-700 block">
            Date of Birth
          </label>
          <div className="relative">
            <Calendar className="w-4 h-4 text-[var(--ink-3)] absolute left-3 top-3" />
            <input
              type="date"
              value={data.dateOfBirth}
              onChange={(e) => onChange({ dateOfBirth: e.target.value })}
              className="w-full pl-9 pr-3 py-2.5 bg-[var(--surface-2)] border border-[var(--line)] rounded-[var(--r)] text-xs font-semibold focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        {/* Residential Address */}
        <div className="space-y-1 sm:col-span-2">
          <label className="text-xs font-semibold text-slate-700 block">
            Residential Address
          </label>
          <div className="relative">
            <MapPin className="w-4 h-4 text-[var(--ink-3)] absolute left-3 top-3" />
            <input
              type="text"
              value={data.residentialAddress}
              onChange={(e) => onChange({ residentialAddress: e.target.value })}
              placeholder="House/Flat No, Street, Landmark"
              className="w-full pl-9 pr-3 py-2.5 bg-[var(--surface-2)] border border-[var(--line)] rounded-[var(--r)] text-xs font-semibold focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        {/* City */}
        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-700 block">
            City *
          </label>
          <input
            type="text"
            required
            value={data.city}
            onChange={(e) => onChange({ city: e.target.value })}
            placeholder="e.g. Jaipur"
            className="w-full px-3 py-2.5 bg-[var(--surface-2)] border border-[var(--line)] rounded-[var(--r)] text-xs font-semibold focus:outline-none focus:border-emerald-500"
          />
        </div>

        {/* State */}
        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-700 block">
            State
          </label>
          <input
            type="text"
            value={data.state}
            onChange={(e) => onChange({ state: e.target.value })}
            placeholder="e.g. Rajasthan"
            className="w-full px-3 py-2.5 bg-[var(--surface-2)] border border-[var(--line)] rounded-[var(--r)] text-xs font-semibold focus:outline-none focus:border-emerald-500"
          />
        </div>

        {/* PIN Code */}
        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-700 block">
            PIN Code
          </label>
          <input
            type="text"
            maxLength={6}
            value={data.pinCode}
            onChange={(e) => onChange({ pinCode: e.target.value })}
            placeholder="6 digit PIN"
            className="w-full px-3 py-2.5 bg-[var(--surface-2)] border border-[var(--line)] rounded-[var(--r)] text-xs font-semibold focus:outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      {/* OTP MODAL */}
      {showOtpModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-[var(--surface)] p-6 rounded-[var(--r)] max-w-sm w-full space-y-4 animate-in zoom-in-95">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-emerald-100 text-emerald-800 rounded-lg">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-semibold text-[var(--ink)] text-base">
                  Verify Mobile Number
                </h3>
                <p className="text-xs text-slate-500">
                  +91 {data.mobileNumber}
                </p>
              </div>
            </div>

            {otpStatus && (
              <p className="text-xs text-emerald-700 font-semibold bg-emerald-50 p-2.5 rounded-[var(--r)] border border-emerald-200">
                {otpStatus}
              </p>
            )}

            {otpError && (
              <p
                role="alert"
                className="text-xs text-red-700 font-semibold bg-red-50 p-2.5 rounded-[var(--r)] border border-red-200"
              >
                {otpError}
              </p>
            )}

            <div className="space-y-1">
              <label
                htmlFor="otp-code"
                className="text-xs font-semibold text-[var(--ink-2)] block"
              >
                Enter 6-Digit OTP:
              </label>
              <input
                id="otp-code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={otpInput}
                onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ""))}
                placeholder="––––––"
                className="w-full px-3 py-2.5 text-center text-lg font-semibold tracking-widest bg-[var(--surface-inset)] border border-[var(--line-strong)] rounded-[var(--r)] focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowOtpModal(false);
                  setOtpError(null);
                }}
                className="w-1/2 py-2.5 bg-[var(--surface-inset)] text-[var(--ink-2)] rounded-[var(--r)] font-semibold text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleVerifyOtp}
                disabled={verifyingOtp}
                className="w-1/2 py-2.5 bg-emerald-600 text-white rounded-[var(--r)] font-semibold text-xs disabled:opacity-60"
              >
                {verifyingOtp ? "Verifying…" : "Verify & Save"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Action button */}
      <div className="pt-4 border-t border-[var(--line)] flex justify-end">
        <button
          type="button"
          onClick={onNext}
          disabled={!isFormValid}
          className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white px-6 py-3 rounded-[var(--r)] font-semibold text-xs uppercase tracking-wider transition"
        >
          Next: Business Details →
        </button>
      </div>
    </div>
  );
};
