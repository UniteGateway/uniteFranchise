import { beforeEach, describe, expect, it, vi } from "vitest";

const inserted: unknown[] = [];
const profiles = [
  { id: "11111111-1111-1111-1111-111111111111", email: "superadmin@unitesolar.in", role: "SUPER_ADMIN" },
  { id: "22222222-2222-2222-2222-222222222222", email: "reviewer@unitesolar.in", role: "FRANCHISE_REVIEWER" }
];

vi.mock("../src/lib/supabase.js", () => ({
  getSupabase: () => ({
    from: (table: string) => {
      const builder: Record<string, unknown> = {};
      const chain = ["select", "insert", "eq", "in", "limit"];
      for (const method of chain) {
        builder[method] = (...args: unknown[]) => {
          if (method === "insert") inserted.push({ table, rows: args[0] });
          return builder;
        };
      }
      builder.then = (resolve: (v: unknown) => unknown) => {
        if (table === "profiles") {
          return Promise.resolve({ data: profiles, error: null }).then(resolve);
        }
        return Promise.resolve({ data: null, error: null }).then(resolve);
      };
      return builder;
    }
  })
}));

vi.mock("../src/services/emailService.js", () => ({
  sendEmail: vi.fn(async () => ({ status: "SKIPPED", reason: "test" }))
}));

vi.mock("../src/services/whatsappService.js", () => ({
  WhatsAppService: { sendTemplateMessage: vi.fn() }
}));

describe("HQ notification fan-out", () => {
  beforeEach(() => {
    inserted.length = 0;
  });

  it("writes one in-app row per active reviewer and does not address partners", async () => {
    const { NotificationService } = await import("../src/services/notificationService.js");
    await NotificationService.notifyHq({
      title: "Application US-0001 submitted",
      message: "A scored application is waiting.",
      type: "APPLICATION_UPDATE",
      referenceId: "app-1"
    });

    const writes = inserted.filter((row) => (row as { table: string }).table === "notifications");
    expect(writes).toHaveLength(1);
    const rows = (writes[0] as { rows: Array<{ user_id: string }> }).rows;
    expect(rows).toHaveLength(2);
    expect(rows.map((r) => r.user_id).sort()).toEqual([
      "11111111-1111-1111-1111-111111111111",
      "22222222-2222-2222-2222-222222222222"
    ]);
  });
});
