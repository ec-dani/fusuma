/**
 * Lista de tickets de administración (RF-20): tabla con las columnas de RF-20 y las
 * marcas «Sin clasificar» y «Baja confianza» en texto, no solo en color (RNF-11).
 * Vista pura sobre `TicketListItem` de T3-09 (C-08); React escapa los textos (SEC-19).
 */
import { CATEGORY_NAMES } from "../../domain/categories";
import { formatDateTime } from "../../domain/dates";
import { TICKET_STATUS_LABELS } from "../../domain/labels";
import type { TicketListItem } from "../../server/tickets/read/types";

type Props = { items: TicketListItem[] };

const NONE = "—";
const COLUMNS = [
  "Asunto",
  "Remitente",
  "Fecha",
  "Categoría",
  "Estado",
  "Responsable",
];

function Row({ item }: { item: TicketListItem }) {
  return (
    <tr>
      <td>
        <a href={`/tickets/${item.id}`}>{item.subject}</a>
        {item.unclassified && (
          <>
            {" "}
            <mark>Sin clasificar</mark>
          </>
        )}
        {item.lowConfidence && (
          <>
            {" "}
            <mark>Baja confianza</mark>
          </>
        )}
      </td>
      <td>{item.fromName}</td>
      <td>{formatDateTime(item.receivedAt)}</td>
      <td>{item.categoryCode ? CATEGORY_NAMES[item.categoryCode] : NONE}</td>
      <td>{item.status ? TICKET_STATUS_LABELS[item.status] : NONE}</td>
      <td>{item.assignee ? item.assignee.name : NONE}</td>
    </tr>
  );
}

export function TicketTable({ items }: Props) {
  if (items.length === 0) return <p>No hay tickets con estos filtros</p>;
  return (
    <table>
      <caption>Lista de tickets</caption>
      <thead>
        <tr>
          {COLUMNS.map((name) => (
            <th key={name} scope="col">
              {name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {items.map((item) => (
          <Row key={item.id} item={item} />
        ))}
      </tbody>
    </table>
  );
}
