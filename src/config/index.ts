import dotenv from "dotenv";
dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || "3000", 10),
  nodeEnv: process.env.NODE_ENV || "development",
  databaseUrl: process.env.DATABASE_URL || "",
  appUrl: process.env.APP_URL || "http://localhost:3000",
  frontendUrl: process.env.FRONTEND_URL || "http://localhost:3000",

  // Supabase. The secret key bypasses RLS and must stay server-side; it is read from
  // the unprefixed env var so Vite can never inline it into the client bundle.
  supabaseUrl: process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || "",
  supabaseSecretKey:
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || "",
  supabasePublishableKey:
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    "",

  // Outbound messaging. When these are unset the services log the attempt and report
  // that nothing was delivered, rather than reporting a false success.
  whatsappToken: process.env.WHATSAPP_TOKEN || "",
  whatsappPhoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID || "",
  // Meta Authentication template used for OTPs. Session text cannot deliver an OTP
  // to a number that has not messaged the business in the last 24 hours.
  whatsappOtpTemplateName: process.env.WHATSAPP_OTP_TEMPLATE_NAME || "",
  whatsappOtpTemplateLanguage: process.env.WHATSAPP_OTP_TEMPLATE_LANGUAGE || "en",
  whatsappOtpCopyCode: process.env.WHATSAPP_OTP_COPY_CODE !== "false",
  smsApiKey: process.env.SMS_API_KEY || "",
  smsSenderId: process.env.SMS_SENDER_ID || "UNITES",
  smsProviderUrl: process.env.SMS_PROVIDER_URL || "",
  // "msg91" uses MSG91's OTP API (India DLT). Anything else posts generic JSON.
  smsProvider: (process.env.SMS_PROVIDER || "generic").toLowerCase(),
  smsOtpTemplateId: process.env.SMS_OTP_TEMPLATE_ID || "",

  // Payments. Without these, payment initiation is refused instead of returning a fake
  // order id the frontend would treat as real.
  razorpayKeyId: process.env.RAZORPAY_KEY_ID || "",
  razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET || "",
  razorpayWebhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET || "",

  // Transactional email. HQ inbox still writes in-app rows when this is unset.
  resendApiKey: process.env.RESEND_API_KEY || "",
  emailFrom: process.env.EMAIL_FROM || "Unite Solar <noreply@unitesolar.in>",

  // Additional CORS origins beyond appUrl/frontendUrl, comma separated.
  extraCorsOrigins: (process.env.CORS_ORIGINS || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),

  /**
   * Number of reverse proxies in front of the app. Required for req.ip to be the real
   * client: with 0, Express ignores X-Forwarded-For (correct when exposed directly); with
   * 1+, it trusts that many hops. Setting it too high lets a client spoof its IP and
   * escape rate limiting, so it must match the deployment exactly.
   */
  trustProxyHops: Number.parseInt(process.env.TRUST_PROXY_HOPS || "0", 10) || 0,
  
  // Default commercial settings snapshot
  defaultCommercial: {
    franchiseFee: 500000,
    districtFranchiseFee: 1000000,
    serviceProfitShare: 20,
    districtServiceProfitShare: 25,
    billSavingsProfitShare: 30,
    districtBillSavingsProfitShare: 50,
    productMarginMin: 6,
    productMarginMax: 10
  }
};
