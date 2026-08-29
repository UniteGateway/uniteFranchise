import { beforeEach, describe, expect, it, vi } from "vitest";
import type { MessagingConfig } from "../src/services/whatsappService.js";

vi.mock("../src/lib/supabase.js", () => ({
  getSupabase: () => ({
    from: () => ({
      insert: () => ({
        select: () => ({
          single: () => Promise.resolve({ data: { id: "log-1" }, error: null })
        })
      })
    })
  })
}));

import {
  buildSmsOtpRequest,
  buildWhatsAppOtpPayload,
  otpDeliveryConfigured,
  sendOtp,
  smsOtpConfigured,
  whatsappOtpConfigured
} from "../src/services/whatsappService.js";

const baseCfg = (): MessagingConfig => ({
  nodeEnv: "test",
  whatsappToken: "",
  whatsappPhoneNumberId: "",
  whatsappOtpTemplateName: "",
  whatsappOtpTemplateLanguage: "en",
  whatsappOtpCopyCode: true,
  smsApiKey: "",
  smsSenderId: "UNITES",
  smsProviderUrl: "",
  smsProvider: "generic",
  smsOtpTemplateId: ""
});

describe("OTP delivery payloads", () => {
  it("builds a WhatsApp Authentication template, not session text", () => {
    const cfg = {
      ...baseCfg(),
      whatsappToken: "tok",
      whatsappPhoneNumberId: "123",
      whatsappOtpTemplateName: "unite_otp"
    };
    const payload = buildWhatsAppOtpPayload("919829012345", "654321", cfg);
    expect(payload.type).toBe("template");
    expect(payload).not.toHaveProperty("text");
    const template = payload.template as {
      name: string;
      components: Array<{ type: string; parameters?: Array<{ text: string }> }>;
    };
    expect(template.name).toBe("unite_otp");
    expect(template.components[0]?.type).toBe("body");
    expect(template.components[1]?.type).toBe("button");
    expect(template.components[0]?.parameters?.[0]?.text).toBe("654321");
    expect(template.components[1]?.parameters?.[0]?.text).toBe("654321");
  });

  it("omits the copy-code button when disabled", () => {
    const payload = buildWhatsAppOtpPayload("919829012345", "654321", {
      ...baseCfg(),
      whatsappOtpTemplateName: "unite_otp",
      whatsappOtpCopyCode: false
    });
    const template = payload.template as { components: Array<{ type: string }> };
    expect(template.components).toHaveLength(1);
    expect(template.components[0]?.type).toBe("body");
  });

  it("uses MSG91's OTP API with the DLT template id, not a free-text body", () => {
    const request = buildSmsOtpRequest("919829012345", "654321", {
      ...baseCfg(),
      smsProvider: "msg91",
      smsApiKey: "auth-key",
      smsOtpTemplateId: "dlt-template"
    });
    expect(request.url).toBe("https://control.msg91.com/api/v5/otp");
    expect(request.headers.authkey).toBe("auth-key");
    expect(request.body.template_id).toBe("dlt-template");
    expect(request.body.otp).toBe("654321");
    expect(request.body.mobile).toBe("919829012345");
    expect(JSON.stringify(request.body)).not.toMatch(/is your Unite Solar/);
  });
});

describe("OTP channel selection", () => {
  beforeEach(() => {
    vi.unstubAllGlobals();
  });

  it("treats WhatsApp without an Authentication template as not configured", () => {
    expect(
      whatsappOtpConfigured({
        ...baseCfg(),
        whatsappToken: "tok",
        whatsappPhoneNumberId: "123"
      })
    ).toBe(false);
    expect(
      smsOtpConfigured({
        ...baseCfg(),
        smsProvider: "msg91",
        smsApiKey: "k"
      })
    ).toBe(false);
    expect(otpDeliveryConfigured(baseCfg())).toBe(false);
  });

  it("sends WhatsApp first when both channels are configured", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ messages: [{ id: "wamid.1" }] })
    });
    vi.stubGlobal("fetch", fetchMock);

    const result = await sendOtp("9829012345", "654321", {
      ...baseCfg(),
      whatsappToken: "tok",
      whatsappPhoneNumberId: "pnid",
      whatsappOtpTemplateName: "unite_otp",
      smsProvider: "msg91",
      smsApiKey: "auth",
      smsOtpTemplateId: "dlt"
    });

    expect(result.delivered).toBe(true);
    expect(result.channel).toBe("whatsapp");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const url = String(fetchMock.mock.calls[0]?.[0]);
    expect(url).toContain("graph.facebook.com");
    expect(url).toContain("/pnid/messages");
    const body = JSON.parse(fetchMock.mock.calls[0]?.[1]?.body as string);
    expect(body.type).toBe("template");
    expect(body.template.name).toBe("unite_otp");
  });

  it("falls back to SMS when WhatsApp fails", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: false,
        status: 400,
        text: async () =>
          JSON.stringify({ error: { message: "Template name does not exist" } })
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        text: async () => JSON.stringify({ type: "success", message: "req-1" })
      });
    vi.stubGlobal("fetch", fetchMock);

    const result = await sendOtp("9829012345", "654321", {
      ...baseCfg(),
      whatsappToken: "tok",
      whatsappPhoneNumberId: "pnid",
      whatsappOtpTemplateName: "unite_otp",
      smsProvider: "msg91",
      smsApiKey: "auth",
      smsOtpTemplateId: "dlt"
    });

    expect(result.delivered).toBe(true);
    expect(result.channel).toBe("sms");
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(String(fetchMock.mock.calls[1]?.[0])).toContain("msg91.com");
  });

  it("does not call any provider when nothing is configured", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const result = await sendOtp("9829012345", "654321", baseCfg());
    expect(result.delivered).toBe(false);
    expect(result.channel).toBeNull();
    expect(result.status).toBe("SKIPPED");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("treats MSG91 HTTP 200 with type=error as a failed send", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ type: "error", message: "DLT rejected" })
    });
    vi.stubGlobal("fetch", fetchMock);

    const result = await sendOtp("9829012345", "654321", {
      ...baseCfg(),
      smsProvider: "msg91",
      smsApiKey: "auth",
      smsOtpTemplateId: "dlt"
    });

    expect(result.delivered).toBe(false);
    expect(result.status).toBe("FAILED");
    expect(result.error).toMatch(/DLT rejected/);
  });
});
