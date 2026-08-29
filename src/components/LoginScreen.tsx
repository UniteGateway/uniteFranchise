import React, { useState } from "react";
import { Eye, EyeOff, LoaderCircle, TriangleAlert, ArrowRight } from "lucide-react";
import { useAuth } from "../lib/authContext";

/**
 * Sign-in for the internal tooling.
 *
 * A two-panel split: the form on paper at left, and at right a quiet navy panel carrying
 * the one thing worth saying at this moment — what the network actually is. The public
 * marketing pages and the application form stay reachable without an account; this gates
 * the dashboards and admin tooling, matching the API's own role guards.
 */
export const LoginScreen: React.FC<{ onBackToSite?: () => void }> = ({ onBackToSite }) => {
  const { signIn, verifyMfa, cancelMfa, mfaPending, signingIn, error, clearError } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldError, setFieldError] = useState<string | null>(null);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFieldError(null);
    clearError();

    if (mfaPending) {
      if (!/^\d{6}$/.test(otp.trim())) {
        setFieldError("Enter the 6-digit code from your authenticator app.");
        return;
      }
      await verifyMfa(otp.trim());
      return;
    }

    if (!email.trim() || !password) {
      setFieldError("Enter both your email address and password.");
      return;
    }

    await signIn(email.trim(), password);
  };

  const message = fieldError ?? error;

  return (
    <div className="grid min-h-screen grid-cols-1 bg-[var(--surface)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      {/* ── Form ─────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-center px-6 py-14 sm:px-12">
        <div className="w-full max-w-[368px]">
          <img
            src="/unitelogo.png"
            alt="Unite Solar"
            width={400}
            height={138}
            className="mb-12 h-8 w-auto"
          />

          <p className="eyebrow rise mb-3">Partner &amp; team access</p>
          <h1
            className="font-display rise mb-2 text-[34px] leading-[1.05] text-[var(--ink)]"
            style={{ animationDelay: "60ms" }}
          >
            Sign in to the
            <br />
            franchise network
          </h1>
          <p
            className="rise mb-8 text-[14px] leading-relaxed text-[var(--ink-3)]"
            style={{ animationDelay: "110ms" }}
          >
            Pipeline, applications, territories and partner operations.
          </p>

          {message && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-[var(--r)] border border-[#f5c6c1] bg-[var(--bad-weak)] px-3.5 py-3"
            >
              <TriangleAlert
                className="mt-px h-4 w-4 shrink-0 text-[var(--bad)]"
                aria-hidden="true"
              />
              <p className="text-[13px] leading-snug text-[var(--bad)]">{message}</p>
            </div>
          )}

          <form
            onSubmit={submit}
            noValidate
            className="rise flex flex-col gap-4"
            style={{ animationDelay: "160ms" }}
          >
            {mfaPending ? (
              <div>
                <label
                  htmlFor="login-otp"
                  className="mb-1.5 block text-[12.5px] font-medium text-[var(--ink-2)]"
                >
                  Authenticator code
                </label>
                <input
                  id="login-otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="\d{6}"
                  maxLength={6}
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="123456"
                  className="h-11 w-full rounded-[var(--r)] border border-[var(--line-strong)] bg-[var(--surface)] px-3.5 text-[14px] tracking-[0.3em] text-[var(--ink)] transition-colors placeholder:text-[var(--ink-4)] placeholder:tracking-normal focus:border-[var(--navy)] focus:outline-none focus:ring-4 focus:ring-[var(--navy-50)]"
                />
                <p className="mt-2 text-[12.5px] text-[var(--ink-3)]">
                  Open your authenticator app and enter the 6-digit code.
                </p>
              </div>
            ) : (
              <>
            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-[12.5px] font-medium text-[var(--ink-2)]"
              >
                Work email
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@unitesolar.in"
                className="h-11 w-full rounded-[var(--r)] border border-[var(--line-strong)] bg-[var(--surface)] px-3.5 text-[14px] text-[var(--ink)] transition-colors placeholder:text-[var(--ink-4)] focus:border-[var(--navy)] focus:outline-none focus:ring-4 focus:ring-[var(--navy-50)]"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-[12.5px] font-medium text-[var(--ink-2)]"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="h-11 w-full rounded-[var(--r)] border border-[var(--line-strong)] bg-[var(--surface)] px-3.5 pr-11 text-[14px] text-[var(--ink)] transition-colors placeholder:text-[var(--ink-4)] focus:border-[var(--navy)] focus:outline-none focus:ring-4 focus:ring-[var(--navy-50)]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-md p-2 text-[var(--ink-3)] transition-colors hover:text-[var(--ink)]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>
              </>
            )}

            <button
              type="submit"
              disabled={signingIn}
              className="group mt-1 inline-flex h-11 items-center justify-center gap-2 rounded-[var(--r)] bg-[var(--navy)] px-4 text-[14px] font-medium text-white transition-colors hover:bg-[var(--navy-700)] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {signingIn ? (
                <>
                  <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
                  {mfaPending ? "Verifying…" : "Signing in…"}
                </>
              ) : (
                <>
                  {mfaPending ? "Verify code" : "Sign in"}
                  <ArrowRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </>
              )}
            </button>
            {mfaPending && (
              <button
                type="button"
                onClick={() => {
                  setOtp("");
                  cancelMfa();
                }}
                className="text-[12.5px] text-[var(--ink-3)] underline-offset-4 hover:text-[var(--navy)] hover:underline"
              >
                Use a different account
              </button>
            )}
          </form>

          <p className="mt-8 border-t border-[var(--line)] pt-5 text-[12.5px] leading-relaxed text-[var(--ink-3)]">
            Accounts are issued by your Unite Solar administrator. Lost access? Contact your
            regional operations lead.
          </p>

          {onBackToSite && (
            <button
              type="button"
              onClick={onBackToSite}
              className="mt-4 text-[12.5px] text-[var(--ink-3)] underline-offset-4 transition-colors hover:text-[var(--navy)] hover:underline"
            >
              ← Back to the franchise site
            </button>
          )}
        </div>
      </div>

      {/* ── Navy panel ───────────────────────────────────────────────── */}
      <div className="relative hidden overflow-hidden bg-[var(--navy)] lg:block">
        {/* Drafting-paper grid, barely there, so the panel has depth without ornament. */}
        <div
          className="absolute inset-0 opacity-[0.13]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)",
            backgroundSize: "30px 30px"
          }}
          aria-hidden="true"
        />
        {/* A single warm bloom, top-right, where the sun would be. */}
        <div
          className="absolute -right-24 -top-24 h-96 w-96 rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(239,125,32,0.42) 0%, rgba(239,125,32,0) 68%)"
          }}
          aria-hidden="true"
        />

        <div className="relative flex h-full flex-col justify-end p-14">
          <p className="eyebrow mb-5 [--eyebrow-color:rgba(255,255,255,0.78)]">The network</p>

          <p className="font-display max-w-[19ch] text-[40px] leading-[1.08] text-white">
            Every district needs a solar shop.
          </p>

          <p className="mt-5 max-w-[42ch] text-[14px] leading-relaxed text-[rgba(255,255,255,0.66)]">
            Unite Solar turns established electrical and hardware businesses into full
            rooftop-solar franchises — catalogue, CRM, technical design, training and
            subsidy support, run from one place.
          </p>

          <dl className="mt-12 grid max-w-md grid-cols-3 gap-6 border-t border-white/15 pt-8">
            {[
              ["18", "Districts mapped"],
              ["₹5L", "Unit franchise fee"],
              ["25yr", "Panel warranty"]
            ].map(([value, label]) => (
              <div key={label}>
                <dt className="numeral text-[30px] leading-none text-white">{value}</dt>
                <dd className="mt-1.5 text-[11.5px] leading-tight text-[rgba(255,255,255,0.5)]">
                  {label}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
};
