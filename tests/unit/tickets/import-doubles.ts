// Dobles del servicio de importación (T5-02): puerto de lectura de pendientes y pool de ejemplo.
import type { ImportDb } from "../../../src/server/tickets/import-emails";
import type { TicketToClassify } from "../../../src/server/tickets/classify-tickets";
import { fakeDb, type RpcCall } from "./doubles";

export function poolEmail(n: number, overrides: Record<string, unknown> = {}) {
  const id = `MAIL-${String(n).padStart(3, "0")}`;
  return {
    id,
    received_at: `2026-12-01T10:${String(n % 60).padStart(2, "0")}:00Z`,
    from_name: `Cliente ${n}`,
    from_email: `cliente${n}@example.com`,
    subject: `Asunto ${n}`,
    body: `Cuerpo ${n}`,
    ...overrides,
  };
}

type Rows = Array<{ external_id: string; ticket_id: string; created: boolean }>;

type Options = {
  /** Filas que devuelve `import_email_tickets`; por defecto una creada por correo. */
  imported?: Rows;
  /** Error de la base al importar. */
  importError?: { message: string; code?: string };
  /** Tickets pendientes que devuelve la lectura. */
  pending?: TicketToClassify[];
  /** Error de la base al leer los pendientes. */
  listError?: { message: string };
  /** Respuesta de `apply` y `record_failure`. */
  saved?: boolean;
};

export function importDb(options: Options = {}) {
  const lists: number[] = [];
  const { db: rpcDb, calls } = fakeDb((name, args) => {
    if (name === "import_email_tickets") {
      if (options.importError)
        return { data: null, error: options.importError };
      const emails = args.p_emails as Array<{ external_id: string }>;
      const rows: Rows =
        options.imported ??
        emails.map((email, i) => ({
          external_id: email.external_id,
          ticket_id: `t${i + 1}`,
          created: true,
        }));
      return { data: rows, error: null };
    }
    return { data: options.saved ?? true, error: null };
  });
  const db: ImportDb = {
    rpc: rpcDb.rpc,
    listPendingEmailTickets: () => {
      lists.push(calls.length);
      return Promise.resolve(
        options.listError
          ? { data: null, error: options.listError }
          : { data: options.pending ?? [], error: null },
      );
    },
  };
  return { db, calls: calls as RpcCall[], lists };
}
