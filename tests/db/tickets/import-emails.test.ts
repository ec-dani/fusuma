import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { beforeEach, describe, expect, it } from "vitest";
import { createFakeClassifier } from "../../../src/server/classifier/fake";
import { importEmails } from "../../../src/server/tickets/import-emails";
import { secretClient } from "../harness/clients";
import { countRows, emptyTickets } from "../functions/import-helpers";

type PoolEmail = {
  id: string;
  received_at: string;
  from_name: string;
  from_email: string;
  subject: string;
  body: string;
};

const pool = JSON.parse(
  readFileSync(
    fileURLToPath(new URL("../../../data/emails.json", import.meta.url)),
    "utf8",
  ),
) as PoolEmail[];

async function deps(classifier = createFakeClassifier()) {
  // Import dinámico: si el módulo falta, fallan las pruebas y no la carga del fichero.
  const { createImportDb } =
    await import("../../../src/server/tickets/system-tickets");
  return {
    db: createImportDb(secretClient()),
    classifier,
    concurrency: 5,
  };
}

async function tickets() {
  const { data, error } = await secretClient()
    .from("tickets")
    .select(
      "external_id, source, subject, body, from_name, from_email, received_at, classification_status, status, category_code, assignee_id, classified_at",
    )
    .order("external_id");
  if (error) throw new Error(error.message);
  return data ?? [];
}

async function eventCount(type: string) {
  const { data, error } = await secretClient()
    .from("ticket_events")
    .select("id")
    .eq("type", type);
  if (error) throw new Error(error.message);
  return data?.length ?? 0;
}

describe("importEmails contra la base real", () => {
  beforeEach(() => emptyTickets());

  it("AT-01 servicio con la base: el pool queda importado y clasificado con sus campos, eventos y responsable", async () => {
    const result = await importEmails(await deps(), pool);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.report).toMatchObject({
      read: 50,
      created: 50,
      skipped: 0,
      classified: 50,
      failed: 0,
      notAttempted: 0,
      stoppedBy: null,
    });
    expect(result.report.durationMs).toBeGreaterThanOrEqual(0);

    const rows = await tickets();
    expect(rows.map((row) => row.external_id)).toEqual(
      pool.map((email) => email.id).sort(),
    );
    const { data: categories } = await secretClient()
      .from("categories")
      .select("code, owner_id");
    const owners = new Map(
      (categories ?? []).map((row) => [row.code as string, row.owner_id]),
    );
    for (const email of pool) {
      const row = rows.find((candidate) => candidate.external_id === email.id);
      expect(row).toMatchObject({
        source: "email",
        subject: email.subject,
        body: email.body,
        from_name: email.from_name,
        from_email: email.from_email,
        classification_status: "classified",
        status: "new",
      });
      expect(new Date(String(row?.received_at)).getTime()).toBe(
        new Date(email.received_at).getTime(),
      );
      expect(row?.assignee_id).toBe(owners.get(String(row?.category_code)));
    }
    expect(await eventCount("created")).toBe(50);
    expect(await eventCount("classified")).toBe(50);
  });

  it("AT-02 servicio con la base: importar otra vez no crea, no reclasifica y no llama al clasificador", async () => {
    expect((await importEmails(await deps(), pool)).ok).toBe(true);
    const before = await tickets();
    const spy = createFakeClassifier();

    const result = await importEmails(await deps(spy), pool);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.report).toMatchObject({
      read: 50,
      created: 0,
      skipped: 50,
      classified: 0,
      failed: 0,
    });
    expect(spy.callCount).toBe(0);
    expect(await tickets()).toEqual(before);
    expect(await eventCount("created")).toBe(50);
    expect(await eventCount("classified")).toBe(50);
  });

  it("AT-03 servicio con la base: dos importaciones simultáneas dejan 50 tickets y 50 eventos", async () => {
    const [first, second] = await Promise.all([
      importEmails(await deps(), pool),
      importEmails(await deps(), pool),
    ]);

    expect(first.ok && second.ok).toBe(true);
    if (!first.ok || !second.ok) return;
    expect(first.report.created + second.report.created).toBe(50);
    expect(countRows("tickets")).toBe(50);
    expect(await eventCount("created")).toBe(50);
    expect(await eventCount("classified")).toBe(50);
    expect(first.report.classified + second.report.classified).toBe(50);
  }, 120_000);
});
