/**
 * Resumen estado × responsable (RF-22): tabla cruzada con totales y la fila de
 * tickets sin clasificar. Vista pura sobre el `SummaryTable` de T3-09 (C-08).
 */
import { TICKET_STATUSES } from "../../domain/enums";
import { TICKET_STATUS_LABELS } from "../../domain/labels";
import type { SummaryTable as Summary } from "../../server/tickets/read/types";

type Props = { table: Summary };

export function SummaryTable({ table }: Props) {
  const classifiedTotal = TICKET_STATUSES.reduce(
    (sum, status) => sum + table.totalsByStatus[status],
    0,
  );
  return (
    <table>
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
  );
}
