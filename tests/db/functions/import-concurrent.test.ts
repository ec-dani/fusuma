import { beforeEach, describe, expect, it } from "vitest";
import {
  countRows,
  emptyTickets,
  importAsSystem,
  poolBatch,
} from "./import-helpers";

describe("import_email_tickets: concurrencia", () => {
  beforeEach(() => emptyTickets());

  it("AT-03 dos importaciones simultáneas del mismo lote dejan 50 tickets y 50 eventos created, diez veces seguidas", async () => {
    const batch = poolBatch();

    for (let round = 0; round < 10; round += 1) {
      emptyTickets();

      const [first, second] = await Promise.all([
        importAsSystem(batch),
        importAsSystem(batch),
      ]);

      expect(countRows("tickets")).toBe(50);
      expect(countRows("ticket_events")).toBe(50);
      const created = [...first, ...second].filter((row) => row.created);
      expect(created).toHaveLength(50);
      for (const row of [...first, ...second]) {
        expect(row.ticket_id).not.toBeNull();
      }
      expect(second.map((row) => row.ticket_id)).toEqual(
        first.map((row) => row.ticket_id),
      );
    }
  }, 240_000);
});
