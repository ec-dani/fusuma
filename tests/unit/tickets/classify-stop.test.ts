import { describe, expect, it } from "vitest";
import { classifyTickets } from "../../../src/server/tickets/classify-tickets";
import { classifierFrom, failure, fakeDb, success, ticket } from "./doubles";

async function flush() {
  for (let i = 0; i < 20; i += 1) await Promise.resolve();
}

describe("classifyTickets: errores que cortan o no el lote", () => {
  it("AT-05 servicio: config_error detiene el lote y deja el resto pendiente", async () => {
    const { db, calls } = fakeDb();
    let releaseT1: () => void = () => {};
    const { classifier, classify } = classifierFrom(async (_input, context) => {
      if (context.ticketId === "t0") return failure("config_error", 1);
      if (context.ticketId === "t1") {
        await new Promise<void>((resolve) => {
          releaseT1 = resolve;
        });
      }
      return success();
    });
    const tickets = Array.from({ length: 6 }, (_, i) => ticket(`t${i}`));

    const run = classifyTickets({ db, classifier, concurrency: 2 }, tickets);
    await flush();
    // t0 ya dio config_error y t1 sigue en vuelo: no se empieza ningún otro.
    expect(classify).toHaveBeenCalledTimes(2);
    releaseT1();
    const report = await run;

    expect(classify).toHaveBeenCalledTimes(2);
    expect(report).toMatchObject({
      classified: 1,
      failed: 0,
      notAttempted: 5,
      stoppedBy: "config_error",
    });
    // El ticket de config_error no se registra como fallido (DA-4): solo se guarda t1.
    expect(calls).toHaveLength(1);
    expect(calls[0]?.[1]).toMatchObject({ p_ticket_id: "t1" });
  });

  it("AT-05 servicio: un error de la base no detiene el resto", async () => {
    const { db } = fakeDb((_name, args) =>
      args.p_ticket_id === "t1"
        ? { data: null, error: { message: "connection refused" } }
        : { data: true, error: null },
    );
    const { classifier, classify } = classifierFrom(() => success());

    const report = await classifyTickets({ db, classifier, concurrency: 1 }, [
      ticket("t0"),
      ticket("t1"),
      ticket("t2"),
    ]);

    expect(classify).toHaveBeenCalledTimes(3);
    expect(report).toMatchObject({
      classified: 2,
      notSaved: 1,
      notAttempted: 0,
      stoppedBy: null,
    });
  });
});
