// Reinicio de datos por suite del E2E con base de datos (T6-03, CA-9, DA-3): vacía tickets y eventos y
// conserva usuarios, perfiles y categorías del seed, sin `supabase db reset`. Va por la conexión de
// superusuario del arnés DB: `ticket_events` tiene `REVOKE TRUNCATE` para la clave secreta (T2-04).
import { run } from "../../db/harness/sql";

const TRUNCATE =
  "truncate table public.ticket_events, public.tickets restart identity cascade";

export function resetData(): void {
  // `db query` no devuelve filas con `truncate`, así que no se usa `query()`, que las exige.
  const result = run(["db", "query", TRUNCATE, "--agent", "no", "-o", "json"]);
  if (result.status !== 0) {
    throw new Error(`No se pudo reiniciar los datos: ${result.stderr}`);
  }
}
