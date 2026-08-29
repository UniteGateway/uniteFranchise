import { afterEach, describe, expect, it, vi } from "vitest";

describe("emailService", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
    delete process.env.RESEND_API_KEY;
  });

  it("skips when RESEND_API_KEY is unset rather than pretending to send", async () => {
    vi.resetModules();
    process.env.RESEND_API_KEY = "";
    const { sendEmail } = await import("../src/services/emailService.js");
    const result = await sendEmail({
      to: "ops@unitesolar.in",
      subject: "Test",
      text: "Hello"
    });
    expect(result.status).toBe("SKIPPED");
    if (result.status === "SKIPPED") expect(result.reason).toMatch(/RESEND_API_KEY/);
  });

  it("posts to Resend when a key is set", async () => {
    vi.resetModules();
    process.env.RESEND_API_KEY = "re_test";
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ id: "email_1" })
    });
    vi.stubGlobal("fetch", fetchMock);
    const { sendEmail } = await import("../src/services/emailService.js");
    const result = await sendEmail({
      to: "ops@unitesolar.in",
      subject: "Application in",
      text: "A new application was submitted."
    });
    expect(result.status).toBe("SENT");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://api.resend.com/emails");
    expect((init.headers as Record<string, string>).Authorization).toBe("Bearer re_test");
  });
});
