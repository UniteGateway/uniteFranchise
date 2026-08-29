import React, { useState } from "react";
import { LoaderCircle, Shield } from "lucide-react";
import { api, ApiError, tokenStore, type ApiEnvelope } from "../lib/api";
import { useAuth } from "../lib/authContext";

/**
 * Password change + TOTP enrolment. MFA is optional: existing HQ and sandbox logins
 * keep working until a factor is verified, at which point sign-in asks for the code.
 */
export const SecurityPanel: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { user, setMfaEnrolled } = useAuth();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordMessage, setPasswordMessage] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [savingPassword, setSavingPassword] = useState(false);

  const [qrCode, setQrCode] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [factorId, setFactorId] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [mfaMessage, setMfaMessage] = useState<string | null>(null);
  const [mfaError, setMfaError] = useState<string | null>(null);
  const [busyMfa, setBusyMfa] = useState(false);

  const enrolled = Boolean(user?.mfaEnrolled);

  const changePassword = async (event: React.FormEvent) => {
    event.preventDefault();
    setPasswordError(null);
    setPasswordMessage(null);
    setSavingPassword(true);
    try {
      await api.post("/api/auth/change-password", { currentPassword, newPassword });
      setCurrentPassword("");
      setNewPassword("");
      setPasswordMessage("Password updated. Other devices have been signed out.");
    } catch (err) {
      setPasswordError(err instanceof ApiError ? err.message : "Could not change password.");
    } finally {
      setSavingPassword(false);
    }
  };

  const startEnroll = async () => {
    setMfaError(null);
    setMfaMessage(null);
    setBusyMfa(true);
    try {
      const refreshToken = tokenStore.refresh;
      if (!refreshToken) {
        setMfaError("Your session has no refresh token. Sign in again, then retry.");
        return;
      }
      const response = await api.post<
        ApiEnvelope<{ factorId: string; qrCode: string; secret: string }>
      >("/api/auth/mfa/enroll", { refreshToken });
      setFactorId(response.data.factorId);
      setQrCode(response.data.qrCode);
      setSecret(response.data.secret);
    } catch (err) {
      setMfaError(err instanceof ApiError ? err.message : "Could not start enrolment.");
    } finally {
      setBusyMfa(false);
    }
  };

  const confirmEnroll = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!factorId) return;
    setMfaError(null);
    setBusyMfa(true);
    try {
      const refreshToken = tokenStore.refresh;
      if (!refreshToken) {
        setMfaError("Your session has no refresh token. Sign in again, then retry.");
        return;
      }
      const response = await api.post<
        ApiEnvelope<{ accessToken: string; refreshToken: string }>
      >("/api/auth/mfa/confirm", { refreshToken, factorId, code });
      tokenStore.set(response.data.accessToken, response.data.refreshToken);
      setMfaEnrolled(true);
      setQrCode(null);
      setSecret(null);
      setFactorId(null);
      setCode("");
      setMfaMessage("Authenticator registered. Sign-in will ask for a code next time.");
    } catch (err) {
      setMfaError(err instanceof ApiError ? err.message : "That code was not accepted.");
    } finally {
      setBusyMfa(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[var(--ink)]/30 p-4 pt-16">
      <button type="button" className="absolute inset-0" aria-label="Dismiss security panel" onClick={onClose} />
      <div
        role="dialog"
        aria-labelledby="security-title"
        className="relative z-10 w-full max-w-md rounded-[10px] border border-[var(--line)] bg-white p-5"
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <Shield className="mt-0.5 h-4 w-4 text-[var(--navy)]" aria-hidden="true" />
            <div>
              <h2 id="security-title" className="text-[15px] font-semibold text-[var(--ink)]">
                Account security
              </h2>
              <p className="mt-0.5 text-[13px] text-[var(--ink-3)]">{user?.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-[var(--r)] px-2.5 py-1 text-[13px] font-medium text-[var(--navy)] hover:bg-[var(--navy-50)]"
          >
            Done
          </button>
        </div>

        <form onSubmit={(event) => void changePassword(event)} className="flex flex-col gap-3">
          <p className="text-[12.5px] font-medium text-[var(--ink-2)]">Change password</p>
          <input
            type="password"
            autoComplete="current-password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="Current password"
            className="h-10 rounded-[var(--r)] border border-[var(--line-strong)] px-3 text-[13px]"
          />
          <input
            type="password"
            autoComplete="new-password"
            required
            minLength={12}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="New password (12+ characters)"
            className="h-10 rounded-[var(--r)] border border-[var(--line-strong)] px-3 text-[13px]"
          />
          {passwordError && <p className="text-[12.5px] text-[var(--bad)]">{passwordError}</p>}
          {passwordMessage && <p className="text-[12.5px] text-[var(--good)]">{passwordMessage}</p>}
          <button
            type="submit"
            disabled={savingPassword}
            className="inline-flex h-10 items-center justify-center rounded-[var(--r)] bg-[var(--navy)] text-[13px] font-medium text-white disabled:opacity-70"
          >
            {savingPassword ? "Updating…" : "Update password"}
          </button>
        </form>

        <div className="mt-6 border-t border-[var(--line)] pt-4">
          <p className="text-[12.5px] font-medium text-[var(--ink-2)]">Authenticator app</p>
          <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--ink-3)]">
            Optional. Once registered, sign-in asks for a 6-digit code after the password.
            Sandbox accounts work without it until you enrol.
          </p>
          {enrolled && !qrCode && (
            <p className="mt-2 text-[12.5px] text-[var(--good)]">An authenticator is registered on this account.</p>
          )}
          {mfaError && <p className="mt-2 text-[12.5px] text-[var(--bad)]">{mfaError}</p>}
          {mfaMessage && <p className="mt-2 text-[12.5px] text-[var(--good)]">{mfaMessage}</p>}

          {!enrolled && !qrCode && (
            <button
              type="button"
              onClick={() => void startEnroll()}
              disabled={busyMfa}
              className="mt-3 inline-flex h-10 items-center justify-center gap-2 rounded-[var(--r)] border border-[var(--line-strong)] px-3 text-[13px] font-medium disabled:opacity-70"
            >
              {busyMfa && <LoaderCircle className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
              Set up authenticator
            </button>
          )}

          {qrCode && (
            <form onSubmit={(event) => void confirmEnroll(event)} className="mt-3 flex flex-col gap-3">
              <div className="flex justify-center rounded-[var(--r)] border border-[var(--line)] bg-white p-3">
                <img src={qrCode} alt="Authenticator QR code" className="h-40 w-40" />
              </div>
              {secret && (
                <p className="break-all text-center text-[11px] text-[var(--ink-3)]">
                  Secret: {secret}
                </p>
              )}
              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="\d{6}"
                maxLength={6}
                required
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="6-digit code"
                className="h-10 rounded-[var(--r)] border border-[var(--line-strong)] px-3 text-[13px] tracking-[0.3em]"
              />
              <button
                type="submit"
                disabled={busyMfa}
                className="inline-flex h-10 items-center justify-center rounded-[var(--r)] bg-[var(--navy)] text-[13px] font-medium text-white disabled:opacity-70"
              >
                {busyMfa ? "Verifying…" : "Confirm authenticator"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
