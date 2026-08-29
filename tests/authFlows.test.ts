import { describe, expect, it } from "vitest";
import { changePasswordSchema, mfaVerifySchema } from "../src/middleware/validate.js";

describe("auth payload rules", () => {
  it("rejects a short new password on change-password", () => {
    const result = changePasswordSchema.safeParse({
      currentPassword: "old-password-here",
      newPassword: "short"
    });
    expect(result.success).toBe(false);
  });

  it("accepts a 12-character new password", () => {
    const result = changePasswordSchema.safeParse({
      currentPassword: "old-password-here",
      newPassword: "new-password-ok"
    });
    expect(result.success).toBe(true);
  });

  it("requires a uuid ticket and a 6-digit TOTP on MFA verify", () => {
    expect(
      mfaVerifySchema.safeParse({ ticket: "not-a-uuid", code: "123456" }).success
    ).toBe(false);
    expect(
      mfaVerifySchema.safeParse({
        ticket: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        code: "12ab56"
      }).success
    ).toBe(false);
    expect(
      mfaVerifySchema.safeParse({
        ticket: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        code: "123456"
      }).success
    ).toBe(true);
  });
});
