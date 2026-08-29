import { config } from "./index.js";

/**
 * Fails fast on a misconfigured production boot.
 *
 * The alternative is a server that starts happily and then 500s on every request that
 * touches the database — discovered by users rather than by the deploy. In development the
 * same problems are printed as warnings so the app still runs for frontend work.
 */

interface CheckResult {
  errors: string[];
  warnings: string[];
}

export function checkConfig(): CheckResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const isProduction = config.nodeEnv === "production";

  // ── Required in every environment ──────────────────────────────────────
  if (!config.supabaseUrl) {
    errors.push("SUPABASE_URL is not set.");
  } else if (!/^https:\/\/[a-z0-9-]+\.supabase\.(co|red)$/.test(config.supabaseUrl)) {
    warnings.push(
      `SUPABASE_URL does not look like a Supabase project URL: ${config.supabaseUrl}`
    );
  }

  if (!config.supabaseSecretKey) {
    errors.push("SUPABASE_SECRET_KEY is not set — no route that reads data can work.");
  }

  if (!config.supabasePublishableKey) {
    errors.push("SUPABASE_PUBLISHABLE_KEY is not set — sign-in and token refresh will fail.");
  }

  // A secret key in a VITE_-prefixed variable would be inlined into the browser bundle.
  for (const key of Object.keys(process.env)) {
    if (!key.startsWith("VITE_")) continue;
    const value = process.env[key] ?? "";
    if (/^sb_secret_|service_role/.test(value)) {
      errors.push(
        `${key} appears to hold a Supabase secret key. VITE_-prefixed variables are ` +
          "compiled into the browser bundle and would be public. Rename it without the prefix."
      );
    }
  }

  // ── Production-only ────────────────────────────────────────────────────
  if (isProduction) {
    if (!config.frontendUrl.startsWith("https://")) {
      errors.push(
        `FRONTEND_URL must be https in production (got ${config.frontendUrl}). It is the ` +
          "CORS allowlist and the password-reset redirect target."
      );
    }

    if (config.frontendUrl.includes("localhost") || config.appUrl.includes("localhost")) {
      errors.push("FRONTEND_URL/APP_URL still point at localhost.");
    }

    const whatsappReady = Boolean(
      config.whatsappToken && config.whatsappPhoneNumberId && config.whatsappOtpTemplateName
    );
    const smsReady =
      config.smsProvider === "msg91"
        ? Boolean(config.smsApiKey && config.smsOtpTemplateId)
        : Boolean(config.smsApiKey && config.smsProviderUrl);

    if (!whatsappReady && !smsReady) {
      warnings.push(
        "No OTP delivery channel is configured (WhatsApp Authentication template or SMS). " +
          "POST /api/otp/send will return 502 in production. The application form does not " +
          "require OTP and can still be submitted."
      );
    }

    if (config.whatsappToken && config.whatsappPhoneNumberId && !config.whatsappOtpTemplateName) {
      warnings.push(
        "WhatsApp is configured but WHATSAPP_OTP_TEMPLATE_NAME is empty. Meta only delivers " +
          "OTPs via an approved Authentication template, not as session text."
      );
    }

    if (config.smsProvider === "msg91" && config.smsApiKey && !config.smsOtpTemplateId) {
      warnings.push(
        "SMS_PROVIDER=msg91 but SMS_OTP_TEMPLATE_ID is empty. India DLT will reject the send."
      );
    }

    if (!config.razorpayKeyId || !config.razorpayKeySecret) {
      warnings.push(
        "Razorpay is not configured. Online franchise-fee payment will be refused; only " +
          "offline gateways (NEFT/cheque/UPI) will work."
      );
    }

    if (!config.whatsappToken || !config.whatsappPhoneNumberId) {
      warnings.push(
        "WhatsApp is not configured. Funnel notifications will be recorded as SKIPPED."
      );
    }

    if (!config.resendApiKey) {
      warnings.push(
        "RESEND_API_KEY is not set. HQ still gets in-app notifications; email copies are skipped."
      );
    }

    if (config.trustProxyHops === 0) {
      warnings.push(
        "TRUST_PROXY_HOPS is 0. If the app sits behind a load balancer, req.ip will be " +
          "the proxy's address and rate limiting will treat all users as one client."
      );
    }
  }

  return { errors, warnings };
}

/** Prints findings and exits non-zero when a production boot is unsafe. */
export function verifyConfigOrExit(): void {
  const { errors, warnings } = checkConfig();

  for (const warning of warnings) {
    console.warn(`[config] warning: ${warning}`);
  }

  if (errors.length === 0) return;

  const isProduction = config.nodeEnv === "production";

  for (const error of errors) {
    console.error(`[config] ${isProduction ? "error" : "warning"}: ${error}`);
  }

  if (isProduction) {
    console.error(
      `\nRefusing to start with ${errors.length} configuration error(s). See .env.example ` +
        "and SUPABASE_SETUP.md."
    );
    process.exit(1);
  }

  console.warn(
    "\nStarting anyway because NODE_ENV is not production. Data-backed routes will fail " +
      "until these are set."
  );
}
