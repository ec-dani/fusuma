import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { SupabaseClient } from "@supabase/supabase-js";
import { secretClient } from "../harness/clients";
import assert from "node:assert/strict";
import { query, run } from "../harness/sql";

export type ImportEmail = {
  external_id: string;
  from_name: string;
  from_email: string;
  subject: string;
  body: string;
  received_at: string;
};

export type ImportRow = {
  external_id: string;
  ticket_id: string | null;
  created: boolean;
};

type PoolEmail = Omit<ImportEmail, "external_id"> & { id: string };

/** El pool de 50 correos como lote de `import_email_tickets` (`id` pasa a `external_id`). */
export function poolBatch(): ImportEmail[] {
  const raw = readFileSync(
    fileURLToPath(new URL("../../../data/emails.json", import.meta.url)),
    "utf8",
  );
  return (JSON.parse(raw) as PoolEmail[]).map(({ id, ...rest }) => ({
    external_id: id,
    ...rest,
  }));
}

export function email(
  externalId: string,
  overrides: Partial<ImportEmail> = {},
): ImportEmail {
  return {
    external_id: externalId,
    from_name: "Cliente de prueba",
    from_email: "cliente.prueba@example.com",
    subject: `Asunto ${externalId}`,
    body: `Cuerpo ${externalId}`,
    received_at: "2026-02-02T08:58:00+01:00",
    ...overrides,
  };
}

/** Deja la base sin tickets ni eventos; el cliente secreto no puede truncar eventos. */
export function emptyTickets(): void {
  const result = run([
    "db",
    "query",
    "truncate public.tickets, public.ticket_events",
    "--agent",
    "no",
  ]);
  assert.equal(result.status, 0, `truncate falló: ${result.stderr}`);
}

export function importEmails(
  client: SupabaseClient,
  emails: unknown,
): ReturnType<SupabaseClient["rpc"]> {
  return client.rpc("import_email_tickets", { p_emails: emails });
}

export async function importAsSystem(emails: unknown) {
  const { data, error } = await importEmails(secretClient(), emails);
  if (error) throw error;
  return data as ImportRow[];
}

export function countRows(table: "tickets" | "ticket_events"): number {
  const [row] = query(`select count(*)::int as n from public.${table}`);
  return Number(row?.n);
}
