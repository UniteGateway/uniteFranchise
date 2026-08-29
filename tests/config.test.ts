import { afterEach, describe, expect, it, vi } from "vitest";

describe("production config warnings", () => {
  afterEach(() => {
    vi.resetModules();
    process.env.NODE_ENV = "test";
    process.env.FRONTEND_URL = "http://localhost:3000";
    process.env.APP_URL = "http://localhost:3000";
    delete process.env.WHATSAPP_TOKEN;
    delete process.env.WHATSAPP_PHONE_NUMBER_ID;
    delete process.env.WHATSAPP_OTP_TEMPLATE_NAME;
    delete process.env.SMS_API_KEY;
    delete process.env.SMS_PROVIDER_URL;
    delete process.env.SMS_PROVIDER;
    delete process.env.SMS_OTP_TEMPLATE_ID;
    delete process.env.RESEND_API_KEY;
  });

  it("does not claim a missing OTP provider blocks the application form", async () => {
    vi.resetModules();
    process.env.NODE_ENV = "production";
    process.env.FRONTEND_URL = "https://unitesolar.in";
    process.env.APP_URL = "https://unitesolar.in";
    // Empty string beats dotenv filling real keys from the local .env.
    process.env.WHATSAPP_TOKEN = "";
    process.env.WHATSAPP_PHONE_NUMBER_ID = "";
    process.env.WHATSAPP_OTP_TEMPLATE_NAME = "";
    process.env.SMS_API_KEY = "";
    process.env.SMS_PROVIDER_URL = "";
    process.env.SMS_OTP_TEMPLATE_ID = "";
    const { checkConfig } = await import("../src/config/verify.js");
    const { warnings } = checkConfig();
    const text = warnings.join(" ");
    expect(text).not.toMatch(/cannot be completed/i);
    expect(text).toMatch(/does not require OTP/i);
  });

  it("warns when WhatsApp is on but the Authentication template name is missing", async () => {
    vi.resetModules();
    process.env.NODE_ENV = "production";
    process.env.FRONTEND_URL = "https://unitesolar.in";
    process.env.APP_URL = "https://unitesolar.in";
    process.env.WHATSAPP_TOKEN = "tok";
    process.env.WHATSAPP_PHONE_NUMBER_ID = "123";
    process.env.WHATSAPP_OTP_TEMPLATE_NAME = "";
    process.env.SMS_API_KEY = "";
    process.env.SMS_PROVIDER_URL = "";
    const { checkConfig } = await import("../src/config/verify.js");
    const { warnings } = checkConfig();
    expect(warnings.join(" ")).toMatch(/WHATSAPP_OTP_TEMPLATE_NAME/);
  });

  it("warns when HQ email cannot send because Resend is unset", async () => {
    vi.resetModules();
    process.env.NODE_ENV = "production";
    process.env.FRONTEND_URL = "https://unitesolar.in";
    process.env.APP_URL = "https://unitesolar.in";
    process.env.RESEND_API_KEY = "";
    const { checkConfig } = await import("../src/config/verify.js");
    const { warnings } = checkConfig();
    expect(warnings.join(" ")).toMatch(/RESEND_API_KEY/);
    expect(warnings.join(" ")).toMatch(/in-app/);
  });
});
