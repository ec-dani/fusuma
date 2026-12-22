/**
 * Resumen por responsable y estado (RF-23). Lee la vista `ticket_summary`
 * (security_invoker: RLS decide qué cuenta) y cruza con `profiles` para incluir
 * a todos los responsables aunque no tengan tickets (DA-5). La fila sin
 * clasificar es la de estado y responsable nulos.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import { TICKET_STATUSES, type TicketStatus } from "../../../domain/enums";
import { unwrap } from "./errors";
import type { SummaryRow, SummaryTable } from "./types";

type CountRow = {
  status: TicketStatus | null;
  assignee_id: string | null;
  ticket_count: number | string;
};
type ProfileRow = { id: string; full_name: string; role: string };

const zeros = (): Record<TicketStatus, number> =>
  Object.fromEntries(TICKET_STATUSES.map((s) => [s, 0])) as Record<
    TicketStatus,
    number
  >;

export async function getSummary(
  client: SupabaseClient,
): Promise<SummaryTable> {
  const [counts, profiles] = await Promise.all([
    client.from("ticket_summary").select("status, assignee_id, ticket_count"),
    client.from("profiles").select("id, full_name, role"),
  ]);
  const countRows = unwrap(counts) as unknown as CountRow[];
  const people = unwrap(profiles) as unknown as ProfileRow[];

  const byAssignee = new Map<string, SummaryRow>();
  const rowFor = (id: string): SummaryRow | undefined => {
    const person = people.find((p) => p.id === id);
    if (!person) return undefined;
    let row = byAssignee.get(id);
    if (!row) {
      row = {
        assignee: { id, name: person.full_name },
        byStatus: zeros(),
        total: 0,
      };
      byAssignee.set(id, row);
    }
    return row;
  };
  for (const person of people) if (person.role === "owner") rowFor(person.id);

  const totalsByStatus = zeros();
  let unclassified = 0;
  let total = 0;
  for (const item of countRows) {
    const n = Number(item.ticket_count);
    total += n;
    if (item.status === null || item.assignee_id === null) {
      unclassified += n;
      continue;
    }
    const row = rowFor(item.assignee_id);
    if (!row) continue;
    row.byStatus[item.status] += n;
    row.total += n;
    totalsByStatus[item.status] += n;
  }

  const rows = [...byAssignee.values()].sort((a, b) =>
    a.assignee.name.localeCompare(b.assignee.name, "es"),
  );
  return { rows, unclassified, totalsByStatus, total };
}
