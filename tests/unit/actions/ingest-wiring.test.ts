import { beforeEach, describe, expect, it, vi } from "vitest";

const order: string[] = [];
const requireAdmin = vi.fn(async () => {
  order.push("requireAdmin");
  return { ok: false, code: "forbidden" } as const;
});
const createSystemClient = vi.fn(() => {
  order.push("createSystemClient");
  return {};
});
const getClassifier = vi.fn(() => {
  order.push("getClassifier");
  return { classify: vi.fn() };
});

beforeEach(() => {
  vi.resetModules();
  vi.clearAllMocks();
  order.length = 0;
  vi.doMock("server-only", () => ({}));
  vi.doMock("@/server/supabase/session", () => ({ requireAdmin }));
  vi.doMock("@/server/supabase/system-client", () => ({ createSystemClient }));
  vi.doMock("@/server/classifier", () => ({ getClassifier }));
  vi.doMock("@/server/config", () => ({
    getConfig: () => ({ classifier: { concurrency: 3 } }),
  }));
});

describe("acciones reales de ingesta", () => {
  it("TP-10 las acciones reales solo exportan importEmails y retryClassification y llaman a requireAdmin primero", async () => {
    const actions = await import("../../../src/server/actions/ingest");

    expect(Object.keys(actions).sort()).toEqual([
      "importEmails",
      "retryClassification",
    ]);
    for (const fn of Object.values(actions)) {
      expect(fn.constructor.name).toBe("AsyncFunction");
    }

    const imported = await actions.importEmails();
    const retried = await actions.retryClassification(
      "5b0c7a6e-1d6f-4f6e-9a39-0c1c4b1d2e3f",
    );

    expect(imported).toMatchObject({ ok: false, error: "forbidden" });
    expect(retried).toMatchObject({ ok: false, error: "forbidden" });
    expect(order).toEqual(["requireAdmin", "requireAdmin"]);
    expect(createSystemClient).not.toHaveBeenCalled();
    expect(getClassifier).not.toHaveBeenCalled();
  });
});
