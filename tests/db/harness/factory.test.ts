import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { secretClient } from "./clients";
import { createTicket, type TicketKind } from "./factory";

const EXPECTED: Record<
  TicketKind,
  { classification: string; status: string | null; events: string[] }
> = {
  pending: { classification: "pending", status: null, events: ["created"] },
  failed: {
    classification: "failed",
    status: null,
    events: ["created", "classification_failed"],
  },
  llm: {
    classification: "classified",
    status: "new",
    events: ["created", "classified"],
  },
  manual: {
    classification: "classified",
    status: "new",
    events: ["created", "category_assigned"],
  },
  resolved: {
    classification: "classified",
    status: "resolved",
    events: ["created", "classified", "status_changed"],
  },
  reassigned: {
    classification: "classified",
    status: "new",
    events: ["created", "classified", "category_corrected"],
  },
};

describe("Factoría de tickets (C-02)", () => {
  it("TP-20 la factoría crea un ticket en cada estado con sus eventos", async () => {
    for (const kind of Object.keys(EXPECTED) as TicketKind[]) {
      const { ticket, events } = await createTicket(kind);
      const expected = EXPECTED[kind];

      expect(ticket.classification_status, kind).toBe(expected.classification);
      expect(ticket.status, kind).toBe(expected.status);

      // Los eventos están en la base, en orden, y apuntan al ticket.
      const stored = await secretClient()
        .from("ticket_events")
        .select("type")
        .eq("ticket_id", ticket.id)
        .order("id");
      expect(stored.error, kind).toBeNull();
      expect(
        stored.data?.map((row) => row.type),
        kind,
      ).toEqual(expected.events);
      expect(
        events.map((event) => event.type),
        kind,
      ).toEqual(expected.events);
    }

    const low = await createTicket("llm", { model_confidence: 0.4 });
    expect(Number(low.ticket.model_confidence)).toBeCloseTo(0.4);

    const reassigned = await createTicket("reassigned");
    expect(reassigned.ticket.reassigned_unseen).toBe(true);
    expect(reassigned.ticket.category_code).not.toBe(
      reassigned.ticket.model_category_code,
    );
  });

  it("TP-20 dos ejecuciones seguidas no colisionan", async () => {
    const first = await createTicket("llm");
    const second = await createTicket("llm");

    expect(second.ticket.id).not.toBe(first.ticket.id);
    expect(second.ticket.external_id).not.toBe(first.ticket.external_id);
  });

  it("TP-20 el arnés no usa TRUNCATE ni DELETE sobre ticket_events", () => {
    const dir = import.meta.dirname;
    const sources = readdirSync(dir).filter(
      (name) => name.endsWith(".ts") && !name.endsWith(".test.ts"),
    );
    expect(sources).toContain("factory.ts");

    for (const name of sources) {
      const code = readFileSync(join(dir, name), "utf8");
      expect(code, name).not.toMatch(
        /truncate\s+(table\s+)?[^;`"']*ticket_events/i,
      );
      expect(code, name).not.toMatch(/delete\s+from[^;`"']*ticket_events/i);
      expect(code, name).not.toMatch(
        /from\(\s*["'`]ticket_events["'`]\s*\)\s*\.delete/,
      );
    }
  });
});
