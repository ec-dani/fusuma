/**
 * Tarjetas KPI del resumen (CHG-016, RF-22): total clasificado, uno por estado y los tickets sin
 * clasificar, destacados si hay alguno. Derivadas del mismo `SummaryTable` (C-08) que la tabla.
 */
import { TICKET_STATUSES } from "../../domain/enums";
import { TICKET_STATUS_LABELS } from "../../domain/labels";
import type { SummaryTable as Summary } from "../../server/tickets/read/types";
import { STATUS_STYLE } from "../status-style";

const CARD = "rounded-xl border p-3 sm:p-4";
const TERM =
  "flex items-center gap-2 text-xs font-medium text-fg-muted before:size-2 before:shrink-0 before:rounded-full";
const VALUE = "mt-1 text-2xl font-semibold tabular-nums text-fg";

export function SummaryKpis({ table }: { table: Summary }) {
  const classified = TICKET_STATUSES.reduce(
    (sum, status) => sum + table.totalsByStatus[status],
    0,
  );
  const pending = table.unclassified > 0;
  return (
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      <div className={`${CARD} border-border bg-surface`}>
        <dt className={`${TERM} before:bg-accent`}>Total clasificados</dt>
        <dd className={VALUE}>{classified}</dd>
      </div>
      {TICKET_STATUSES.map((status) => (
        <div key={status} className={`${CARD} border-border bg-surface`}>
          <dt className={`${TERM} ${STATUS_STYLE[status].before}`}>
            {TICKET_STATUS_LABELS[status]}
          </dt>
          <dd className={VALUE}>{table.totalsByStatus[status]}</dd>
        </div>
      ))}
      <div
        className={`${CARD} ${
          pending
            ? "border-warning/40 bg-warning-soft"
            : "border-border bg-surface"
        }`}
      >
        <dt
          className={`${TERM} ${pending ? "before:bg-warning" : "before:bg-fg-subtle"}`}
        >
          Sin clasificar
        </dt>
        <dd className={VALUE}>{table.unclassified}</dd>
      </div>
    </dl>
  );
}
