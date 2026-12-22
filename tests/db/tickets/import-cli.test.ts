import { beforeEach, describe, expect, it } from "vitest";
import { defaultDependencies, main } from "../../../scripts/import-emails";
import { createIngestActions } from "../../../src/server/actions/ingest-core";
import { createFakeClassifier } from "../../../src/server/classifier/fake";
import { loadEmailPool } from "../../../src/server/tickets/email-pool";
import {
  createImportDb,
  createRetryDb,
} from "../../../src/server/tickets/system-tickets";
import { emptyTickets } from "../functions/import-helpers";
import { getEnv } from "../harness/env";
import { secretClient } from "../harness/clients";

const COUNTS = [
  "Correos leídos",
  "Tickets creados",
  "Ya existían",
  "Clasificados",
  "Fallidos",
  "Sin intentar",
  "Corte",
] as const;

async function snapshot() {
  const { data, error } = await secretClient()
    .from("tickets")
    .select(
      "external_id, subject, classification_status, status, category_code, assignee_id",
    )
    .order("external_id");
  if (error) throw new Error(error.message);
  return data ?? [];
}

function counts(stdout: string) {
  return COUNTS.map((label) => {
    const line = stdout.split("\n").find((l) => l.startsWith(`${label}:`));
    return `${label}: ${line?.slice(label.length + 2)}`;
  });
}

describe("script import:emails contra la base real", () => {
  beforeEach(() => emptyTickets());

  it("AT-04 CLI con la base: sobre una base vacía deja los mismos tickets y el mismo informe de recuentos que el servicio de la acción", async () => {
    const harness = getEnv();
    const env = {
      NEXT_PUBLIC_SUPABASE_URL: harness.url,
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: harness.publishableKey,
      SUPABASE_SECRET_KEY: harness.secretKey,
      CLASSIFIER_MODE: "fake",
    };
    const out: string[] = [];
    const err: string[] = [];

    const code = await main([], env, {
      ...defaultDependencies,
      stdout: (text) => void out.push(text),
      stderr: (text) => void err.push(text),
    });

    expect(code).toBe(0);
    expect(err.join("")).not.toContain(harness.secretKey);
    const viaCli = await snapshot();
    expect(viaCli).toHaveLength(50);

    emptyTickets();
    const client = secretClient();
    const actions = createIngestActions({
      authorize: () => Promise.resolve({ ok: true }),
      createDb: () => ({
        ...createImportDb(client),
        ...createRetryDb(client),
      }),
      createClassifier: () => createFakeClassifier(),
      loadPool: loadEmailPool,
      concurrency: 5,
    });
    const viaAction = await actions.importEmails();

    expect(viaAction.ok).toBe(true);
    if (!viaAction.ok) return;
    expect(await snapshot()).toEqual(viaCli);
    const { report } = viaAction;
    expect(counts(out.join(""))).toEqual([
      `Correos leídos: ${report.read}`,
      `Tickets creados: ${report.created}`,
      `Ya existían: ${report.skipped}`,
      `Clasificados: ${report.classified}`,
      `Fallidos: ${report.failed}`,
      `Sin intentar: ${report.notAttempted}`,
      `Corte: ninguno`,
    ]);
  }, 120_000);
});
