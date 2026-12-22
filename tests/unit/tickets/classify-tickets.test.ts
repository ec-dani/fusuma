import { describe, expect, it } from "vitest";
import { classifyTickets } from "../../../src/server/tickets/classify-tickets";
import { classifierFrom, failure, fakeDb, success, ticket } from "./doubles";

describe("classifyTickets", () => {
  it("AT-05 servicio: al clasificador solo llegan asunto y cuerpo", async () => {
    const { db } = fakeDb();
    const { classifier, classify } = classifierFrom(() => success());

    await classifyTickets({ db, classifier, concurrency: 1 }, [ticket("t1")]);

    expect(classify).toHaveBeenCalledTimes(1);
    expect(classify).toHaveBeenCalledWith(
      { subject: "Asunto t1", body: "Cuerpo t1" },
      { ticketId: "t1" },
    );
  });

  it("AT-05 servicio: un éxito llama a apply, un fallo a record_failure y un apply que devuelve false cuenta como ya clasificado", async () => {
    const { db, calls } = fakeDb((name, args) => ({
      data:
        name === "apply_ticket_classification" && args.p_ticket_id === "t3"
          ? false
          : true,
      error: null,
    }));
    const { classifier } = classifierFrom((_input, context) => {
      if (context.ticketId === "t2") return failure("timeout", 3);
      return success({ attempts: 2, confidence: 0.75 });
    });

    const report = await classifyTickets({ db, classifier, concurrency: 1 }, [
      ticket("t1"),
      ticket("t2"),
      ticket("t3"),
    ]);

    expect(calls).toEqual([
      [
        "apply_ticket_classification",
        {
          p_ticket_id: "t1",
          p_category: "facturacion",
          p_confidence: 0.75,
          p_reason: "El cliente pregunta por una factura.",
          p_model_id: "test/model",
          p_prompt_version: "v1",
          p_attempts: 2,
        },
      ],
      [
        "record_classification_failure",
        { p_ticket_id: "t2", p_error_code: "timeout", p_attempts: 3 },
      ],
      [
        "apply_ticket_classification",
        expect.objectContaining({ p_ticket_id: "t3" }),
      ],
    ]);
    expect(report).toMatchObject({
      classified: 1,
      failed: 1,
      alreadyClassified: 1,
    });
  });

  it("AT-05 servicio: el informe cuenta clasificados, fallidos, ya clasificados y no guardados con la duración", async () => {
    const { db } = fakeDb((name, args) =>
      name === "apply_ticket_classification" && args.p_ticket_id === "t4"
        ? {
            data: null,
            error: { message: "connection refused", code: "08006" },
          }
        : { data: true, error: null },
    );
    const { classifier } = classifierFrom((_input, context) =>
      context.ticketId === "t2" ? failure("provider_error") : success(),
    );
    const times = [1000, 1750];

    const report = await classifyTickets(
      { db, classifier, concurrency: 2, now: () => times.shift() ?? 0 },
      [ticket("t1"), ticket("t2"), ticket("t3"), ticket("t4")],
    );

    expect(report).toEqual({
      classified: 2,
      failed: 1,
      alreadyClassified: 0,
      notSaved: 1,
      notAttempted: 0,
      stoppedBy: null,
      durationMs: 750,
    });
  });
});
