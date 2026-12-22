import { describe, expect, it } from "vitest";
import {
  retryClassification,
  type TicketState,
} from "../../../src/server/tickets/retry-classification";
import { classifierFrom, failure, fakeDb, success } from "./doubles";

function retryDb(
  state: TicketState | null,
  error: { message: string } | null = null,
) {
  const { db, calls } = fakeDb();
  return {
    db: {
      rpc: db.rpc,
      getTicketState: () => Promise.resolve({ data: state, error }),
    },
    calls,
  };
}

const state = (
  classification_status: TicketState["classification_status"],
) => ({
  id: "t1",
  subject: "Asunto",
  body: "Cuerpo",
  classification_status,
});

describe("retryClassification", () => {
  it("AT-10 reintentar: un ticket clasificado o inexistente no llama al clasificador", async () => {
    const { classifier, classify } = classifierFrom(() => success());

    const classified = retryDb(state("classified"));
    expect(
      await retryClassification(
        { db: classified.db, classifier, concurrency: 1 },
        "t1",
      ),
    ).toEqual({ ok: false, error: "ticket_already_classified" });

    const missing = retryDb(null);
    expect(
      await retryClassification(
        { db: missing.db, classifier, concurrency: 1 },
        "t1",
      ),
    ).toEqual({ ok: false, error: "ticket_not_found" });

    const broken = retryDb(null, { message: "boom" });
    expect(
      await retryClassification(
        { db: broken.db, classifier, concurrency: 1 },
        "t1",
      ),
    ).toEqual({ ok: false, error: "database_error" });

    expect(classify).not.toHaveBeenCalled();
    expect([
      ...classified.calls,
      ...missing.calls,
      ...broken.calls,
    ]).toHaveLength(0);
  });

  it("AT-10 reintentar: un ticket pendiente o fallido se envía al clasificador", async () => {
    for (const status of ["pending", "failed"] as const) {
      const { db, calls } = retryDb(state(status));
      const { classifier, classify } = classifierFrom(() => success());

      const result = await retryClassification(
        { db, classifier, concurrency: 1 },
        "t1",
      );

      expect(result).toMatchObject({
        ok: true,
        report: { classified: 1, failed: 0 },
      });
      expect(classify).toHaveBeenCalledWith(
        { subject: "Asunto", body: "Cuerpo" },
        { ticketId: "t1" },
      );
      expect(calls.map(([name]) => name)).toEqual([
        "apply_ticket_classification",
      ]);
    }

    const { db, calls } = retryDb(state("failed"));
    const { classifier } = classifierFrom(() => failure("timeout", 3));
    const result = await retryClassification(
      { db, classifier, concurrency: 1 },
      "t1",
    );
    expect(result).toMatchObject({
      ok: true,
      report: { classified: 0, failed: 1 },
    });
    expect(calls.map(([name]) => name)).toEqual([
      "record_classification_failure",
    ]);
  });
});
