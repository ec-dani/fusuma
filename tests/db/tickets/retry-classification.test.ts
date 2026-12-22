import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { beforeEach, describe, expect, it } from "vitest";
import { createFakeClassifier } from "../../../src/server/classifier/fake";
import { importEmails } from "../../../src/server/tickets/import-emails";
import { retryClassification } from "../../../src/server/tickets/retry-classification";
import { createImportDb } from "../../../src/server/tickets/system-tickets";
import { secretClient } from "../harness/clients";
import { emptyTickets } from "../functions/import-helpers";

type PoolEmail = { id: string; subject: string };

const pool = (
  JSON.parse(
    readFileSync(
      fileURLToPath(new URL("../../../data/emails.json", import.meta.url)),
      "utf8",
    ),
  ) as PoolEmail[]
).slice(0, 2);

async function retryDeps(classifier: ReturnType<typeof createFakeClassifier>) {
  // Import dinámico: si el puerto falta, fallan las pruebas y no la carga del fichero.
  const { createRetryDb } =
    await import("../../../src/server/tickets/system-tickets");
  return { db: createRetryDb(secretClient()), classifier, concurrency: 1 };
}

async function ticketOf(externalId: string) {
  const { data, error } = await secretClient()
    .from("tickets")
    .select(
      "id, classification_status, status, assignee_id, last_classification_error",
    )
    .eq("external_id", externalId)
    .single();
  if (error) throw new Error(error.message);
  return data;
}

async function classifiedEvents(ticketId: string) {
  const { data, error } = await secretClient()
    .from("ticket_events")
    .select("id")
    .eq("ticket_id", ticketId)
    .eq("type", "classified");
  if (error) throw new Error(error.message);
  return data?.length ?? 0;
}

describe("retryClassification contra la base real", () => {
  beforeEach(async () => {
    emptyTickets();
    const failing = createFakeClassifier({
      default: { error: "provider_error" },
    });
    const imported = await importEmails(
      {
        db: createImportDb(secretClient()),
        classifier: failing,
        concurrency: 2,
      },
      pool,
    );
    expect(imported.ok && imported.report.failed).toBe(2);
  });

  it("AT-10 reintentar con la base: un ticket fallido queda clasificado, nuevo y asignado, y un fallo lo deja fallido con el nuevo código", async () => {
    const [first, second] = pool as [PoolEmail, PoolEmail];
    const firstTicket = await ticketOf(first.id);
    const secondTicket = await ticketOf(second.id);
    expect(firstTicket.classification_status).toBe("failed");

    const ok = await retryClassification(
      await retryDeps(createFakeClassifier()),
      firstTicket.id as string,
    );
    expect(ok).toMatchObject({
      ok: true,
      report: { classified: 1, failed: 0 },
    });
    expect(await ticketOf(first.id)).toMatchObject({
      classification_status: "classified",
      status: "new",
    });
    expect((await ticketOf(first.id)).assignee_id).not.toBeNull();
    expect(await classifiedEvents(firstTicket.id as string)).toBe(1);

    const stillFailing = await retryClassification(
      await retryDeps(createFakeClassifier({ default: { error: "timeout" } })),
      secondTicket.id as string,
    );
    expect(stillFailing).toMatchObject({
      ok: true,
      report: { classified: 0, failed: 1 },
    });
    expect(await ticketOf(second.id)).toMatchObject({
      classification_status: "failed",
      last_classification_error: "timeout",
    });
    expect(await classifiedEvents(secondTicket.id as string)).toBe(0);

    const again = await retryClassification(
      await retryDeps(createFakeClassifier()),
      firstTicket.id as string,
    );
    expect(again).toEqual({ ok: false, error: "ticket_already_classified" });
  });
});
