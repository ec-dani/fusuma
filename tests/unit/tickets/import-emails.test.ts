import { describe, expect, it } from "vitest";
import { importEmails } from "../../../src/server/tickets/import-emails";
import { classifierFrom, failure, success, ticket } from "./doubles";
import { importDb, poolEmail } from "./import-doubles";

const pool = (count: number) =>
  Array.from({ length: count }, (_, i) => poolEmail(i + 1));

describe("importEmails", () => {
  it("AT-01 servicio de importación: un fichero inválido no llega a la base ni al clasificador", async () => {
    const { db, calls, lists } = importDb();
    const { classifier, classify } = classifierFrom(() => success());

    for (const invalid of [
      [],
      [poolEmail(1, { from_email: "no-es-un-email" })],
      [poolEmail(1), poolEmail(1)],
      [{ id: "MAIL-001" }],
      "no es una lista",
    ]) {
      const result = await importEmails(
        { db, classifier, concurrency: 2 },
        invalid,
      );
      expect(result).toEqual({ ok: false, error: "invalid_input" });
    }
    expect(calls).toHaveLength(0);
    expect(lists).toHaveLength(0);
    expect(classify).not.toHaveBeenCalled();
  });

  it("AT-01 servicio de importación: llama a import_email_tickets con las seis claves y el id como external_id", async () => {
    const { db, calls } = importDb();
    const { classifier } = classifierFrom(() => success());
    const emails = pool(3);

    await importEmails({ db, classifier, concurrency: 2 }, emails);

    const importCalls = calls.filter(
      ([name]) => name === "import_email_tickets",
    );
    expect(importCalls).toHaveLength(1);
    const sent = importCalls[0]?.[1].p_emails as Array<Record<string, unknown>>;
    expect(sent).toHaveLength(3);
    sent.forEach((email, i) => {
      expect(Object.keys(email).sort()).toEqual([
        "body",
        "external_id",
        "from_email",
        "from_name",
        "received_at",
        "subject",
      ]);
      expect(email.external_id).toBe(emails[i]?.id);
      expect(email.subject).toBe(emails[i]?.subject);
    });
  });

  it("AT-05 servicio de importación: el informe suma lo importado, lo clasificado y la duración", async () => {
    const { db } = importDb({
      imported: [
        { external_id: "MAIL-001", ticket_id: "t1", created: true },
        { external_id: "MAIL-002", ticket_id: "t2", created: true },
        { external_id: "MAIL-003", ticket_id: "t3", created: false },
      ],
      pending: [ticket("t1"), ticket("t2")],
    });
    const { classifier } = classifierFrom((_input, context) =>
      context.ticketId === "t2" ? failure("provider_error") : success(),
    );
    const times = [100, 460];

    const result = await importEmails(
      { db, classifier, concurrency: 3, now: () => times.shift() ?? 0 },
      pool(3),
    );

    expect(result).toEqual({
      ok: true,
      report: {
        read: 3,
        created: 2,
        skipped: 1,
        classified: 1,
        failed: 1,
        alreadyClassified: 0,
        notSaved: 0,
        notAttempted: 0,
        stoppedBy: null,
        durationMs: 360,
      },
    });
  });

  it("AT-05 servicio de importación: un error de la base devuelve database_error y no clasifica", async () => {
    const { classifier, classify } = classifierFrom(() => success());

    const onImport = importDb({
      importError: { message: "boom: asunto secreto" },
    });
    const first = await importEmails(
      { db: onImport.db, classifier, concurrency: 2 },
      pool(2),
    );
    expect(first).toEqual({ ok: false, error: "database_error" });
    expect(onImport.lists).toHaveLength(0);

    const onList = importDb({ listError: { message: "boom" } });
    const second = await importEmails(
      { db: onList.db, classifier, concurrency: 2 },
      pool(2),
    );
    expect(second).toEqual({ ok: false, error: "database_error" });
    expect(classify).not.toHaveBeenCalled();
  });

  it("AT-05 servicio de importación: config_error deja los restantes pendientes y lo dice el informe", async () => {
    const pending = Array.from({ length: 5 }, (_, i) => ticket(`t${i + 1}`));
    const { db, calls } = importDb({ pending });
    const { classifier, classify } = classifierFrom(() =>
      failure("config_error", 1),
    );

    const result = await importEmails(
      { db, classifier, concurrency: 1 },
      pool(5),
    );

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.report).toMatchObject({
      read: 5,
      created: 5,
      classified: 0,
      failed: 0,
      notAttempted: 5,
      stoppedBy: "config_error",
    });
    expect(classify).toHaveBeenCalledTimes(1);
    expect(
      calls.filter(([name]) => name !== "import_email_tickets"),
    ).toHaveLength(0);
  });

  it("AT-05 servicio de importación: solo envía al clasificador lo que devuelve la lectura de pendientes y con la concurrencia recibida", async () => {
    const { db } = importDb({
      pending: [ticket("t1"), ticket("t2"), ticket("t3")],
    });
    let inFlight = 0;
    let peak = 0;
    const { classifier, classify } = classifierFrom(async () => {
      inFlight += 1;
      peak = Math.max(peak, inFlight);
      await Promise.resolve();
      await Promise.resolve();
      inFlight -= 1;
      return success();
    });

    await importEmails({ db, classifier, concurrency: 2 }, pool(50));

    expect(classify).toHaveBeenCalledTimes(3);
    expect(peak).toBeLessThanOrEqual(2);
  });
});
