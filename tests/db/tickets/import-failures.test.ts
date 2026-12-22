import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { beforeEach, describe, expect, it } from "vitest";
import { createFakeClassifier } from "../../../src/server/classifier/fake";
import { importEmails } from "../../../src/server/tickets/import-emails";
import { createImportDb } from "../../../src/server/tickets/system-tickets";
import { secretClient } from "../harness/clients";
import { emptyTickets } from "../functions/import-helpers";

type PoolEmail = { id: string; subject: string };

const pool = JSON.parse(
  readFileSync(
    fileURLToPath(new URL("../../../data/emails.json", import.meta.url)),
    "utf8",
  ),
) as PoolEmail[];

function deps(classifier: ReturnType<typeof createFakeClassifier>) {
  return { db: createImportDb(secretClient()), classifier, concurrency: 5 };
}

async function statusByExternalId() {
  const { data, error } = await secretClient()
    .from("tickets")
    .select("external_id, classification_status, last_classification_error");
  if (error) throw new Error(error.message);
  return new Map((data ?? []).map((row) => [row.external_id as string, row]));
}

describe("importEmails con fallos y cortes", () => {
  beforeEach(() => emptyTickets());

  it("AT-05 servicio con la base: 3 fallos dejan 47 clasificados y 3 sin clasificar con el informe", async () => {
    const failing = [pool[3], pool[20], pool[41]] as PoolEmail[];
    const classifier = createFakeClassifier({
      bySubject: Object.fromEntries(
        failing.map((email) => [
          email.subject,
          { error: "provider_error" as const },
        ]),
      ),
    });

    const result = await importEmails(deps(classifier), pool);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.report).toMatchObject({
      read: 50,
      created: 50,
      skipped: 0,
      classified: 47,
      failed: 3,
    });
    expect(result.report.durationMs).toBeGreaterThanOrEqual(0);
    const rows = await statusByExternalId();
    for (const email of failing) {
      expect(rows.get(email.id)).toMatchObject({
        classification_status: "failed",
        last_classification_error: "provider_error",
      });
    }
    expect(
      [...rows.values()].filter(
        (row) => row.classification_status === "classified",
      ),
    ).toHaveLength(47);

    // A-15: una segunda importación no reenvía ni los clasificados ni los fallidos.
    const spy = createFakeClassifier();
    const again = await importEmails(deps(spy), pool);
    expect(again.ok && again.report).toMatchObject({
      created: 0,
      skipped: 50,
      classified: 0,
      failed: 0,
    });
    expect(spy.callCount).toBe(0);
    expect(
      (await statusByExternalId()).get(failing[0]?.id ?? ""),
    ).toMatchObject({
      classification_status: "failed",
    });
  });

  it("AT-05 servicio con la base: un ticket que quedó pendiente por un corte se clasifica al volver a importar", async () => {
    const cut = createFakeClassifier({ default: { error: "config_error" } });

    const first = await importEmails(deps(cut), pool);

    expect(first.ok && first.report).toMatchObject({
      created: 50,
      classified: 0,
      failed: 0,
      stoppedBy: "config_error",
    });
    const pending = [...(await statusByExternalId()).values()].filter(
      (row) => row.classification_status === "pending",
    );
    expect(pending).toHaveLength(50);

    const second = await importEmails(deps(createFakeClassifier()), pool);

    expect(second.ok).toBe(true);
    if (!second.ok) return;
    expect(second.report).toMatchObject({
      created: 0,
      skipped: 50,
      classified: 50,
      failed: 0,
    });
    expect(
      [...(await statusByExternalId()).values()].every(
        (row) => row.classification_status === "classified",
      ),
    ).toBe(true);
  });
});
