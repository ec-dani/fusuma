/**
 * Resumen estado × responsable (RF-22, CHG-016): tabla cruzada con totales y la fila de tickets
 * sin clasificar. Va en una tarjeta con desplazamiento horizontal y el responsable fijo a la
 * izquierda; los estilos de celdas se ponen desde la tabla para no cargar cada celda (las dos
 * últimas filas son Total y Sin clasificar). Vista pura
 * sobre el `SummaryTable` de T3-09 (C-08).
 */
import { TICKET_STATUSES } from "../../domain/enums";
import { TICKET_STATUS_LABELS } from "../../domain/labels";
import type { SummaryTable as Summary } from "../../server/tickets/read/types";

type Props = { table: Summary };

const TABLE = [
  "w-full min-w-[600px] border-separate border-spacing-0 text-sm",
  "[&_caption]:px-4 [&_caption]:py-3 [&_caption]:text-left [&_caption]:text-sm [&_caption]:font-semibold [&_caption]:text-fg",
  "[&_th]:border-b [&_th]:border-border [&_th]:px-4 [&_th]:py-2.5 [&_th]:text-left [&_th]:font-medium",
  "[&_thead_th]:bg-surface-muted [&_thead_th]:text-xs [&_thead_th]:text-fg-muted [&_thead_th:not(:first-child)]:text-right",
  "[&_tbody_th]:sticky [&_tbody_th]:left-0 [&_tbody_th]:z-10 [&_tbody_th]:bg-surface [&_tbody_th]:text-fg",
  "[&_thead_th:first-child]:sticky [&_thead_th:first-child]:left-0 [&_thead_th:first-child]:z-10",
  "[&_td]:border-b [&_td]:border-border [&_td]:px-4 [&_td]:py-2.5 [&_td]:text-right [&_td]:tabular-nums [&_td]:text-fg-muted",
  "[&_tbody_tr:nth-last-child(2)>*]:bg-surface-muted [&_tbody_tr:nth-last-child(2)>*]:font-semibold [&_tbody_tr:nth-last-child(2)>*]:text-fg",
  "[&_tbody_tr:last-child>*]:border-b-0 [&_tbody_tr:last-child>*]:italic [&_tbody_tr:last-child>*]:text-fg-subtle",
].join(" ");

export function SummaryTable({ table }: Props) {
  const classifiedTotal = TICKET_STATUSES.reduce(
    (sum, status) => sum + table.totalsByStatus[status],
    0,
  );
  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-surface shadow-xs">
      <table className={TABLE}>
        <caption>Tickets por responsable y estado</caption>
        <thead>
          <tr>
            <th scope="col">Responsable</th>
            {TICKET_STATUSES.map((status) => (
              <th key={status} scope="col">
                {TICKET_STATUS_LABELS[status]}
              </th>
            ))}
            <th scope="col">Total</th>
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row) => (
            <tr key={row.assignee.id}>
              <th scope="row">{row.assignee.name}</th>
              {TICKET_STATUSES.map((status) => (
                <td key={status}>{row.byStatus[status]}</td>
              ))}
              <td>{row.total}</td>
            </tr>
          ))}
          <tr>
            <th scope="row">Total</th>
            {TICKET_STATUSES.map((status) => (
              <td key={status}>{table.totalsByStatus[status]}</td>
            ))}
            <td>{classifiedTotal}</td>
          </tr>
          <tr>
            <th scope="row">Sin clasificar</th>
            {TICKET_STATUSES.map((status) => (
              <td key={status}>—</td>
            ))}
            <td>{table.unclassified}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
