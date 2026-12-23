/**
 * Lista de tickets de administración (RF-20, CHG-016): tabla en escritorio y tarjetas apiladas
 * en móvil con los mismos datos, y las marcas «Sin clasificar» y «Baja confianza» en texto, no
 * solo en color (RNF-11). Los estilos de celdas se ponen desde la tabla. Vista pura sobre
 * `TicketListItem` de T3-09 (C-08); React escapa los textos (SEC-19).
 */
import { CATEGORY_NAMES } from "../../domain/categories";
import { formatDateTime } from "../../domain/dates";
import { TICKET_STATUS_LABELS } from "../../domain/labels";
import type { TicketListItem } from "../../server/tickets/read/types";
import { BADGE_DANGER, BADGE_WARNING } from "../badges";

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

const TABLE = [
  "w-full min-w-[720px] border-separate border-spacing-0 text-sm",
  "[&_caption]:sr-only",
  "[&_th]:border-b [&_th]:border-border [&_th]:bg-surface-muted [&_th]:px-4 [&_th]:py-2.5 [&_th]:text-left [&_th]:text-xs [&_th]:font-medium [&_th]:text-fg-muted",
  "[&_td]:border-b [&_td]:border-border [&_td]:px-4 [&_td]:py-3 [&_td]:align-top [&_td]:text-fg-muted",
  "[&_td:not(:first-child)]:whitespace-nowrap [&_td:nth-child(3)]:tabular-nums [&_td:first-child]:w-2/5 [&_td:first-child]:min-w-64",
  "[&_tbody_tr:last-child>td]:border-b-0 [&_tbody_tr:hover>td]:bg-surface-muted",
].join(" ");

const SUBJECT =
  "line-clamp-2 break-words font-semibold text-fg hover:text-accent hover:underline";

const categoryOf = (item: TicketListItem) =>
  item.categoryCode ? CATEGORY_NAMES[item.categoryCode] : NONE;
const statusOf = (item: TicketListItem) =>
  item.status ? TICKET_STATUS_LABELS[item.status] : NONE;
const assigneeOf = (item: TicketListItem) =>
  item.assignee ? item.assignee.name : NONE;

function Marks({ item }: { item: TicketListItem }) {
  return (
    <>
      {item.unclassified && (
        <>
          {" "}
          <mark className={BADGE_DANGER}>Sin clasificar</mark>
        </>
      )}
      {item.lowConfidence && (
        <>
          {" "}
          <mark className={BADGE_WARNING}>Baja confianza</mark>
        </>
      )}
    </>
  );
}

function Row({ item }: { item: TicketListItem }) {
  return (
    <tr>
      <td>
        <a href={`/tickets/${item.id}`} className={SUBJECT}>
          {item.subject}
        </a>
        <Marks item={item} />
      </td>
      <td>{item.fromName}</td>
      <td>{formatDateTime(item.receivedAt)}</td>
      <td>{categoryOf(item)}</td>
      <td>{statusOf(item)}</td>
      <td>{assigneeOf(item)}</td>
    </tr>
  );
}

function Card({ item }: { item: TicketListItem }) {
  return (
    <li className="rounded-xl border border-border bg-surface p-4 shadow-xs">
      <a href={`/tickets/${item.id}`} className={SUBJECT}>
        {item.subject}
      </a>
      {item.unclassified || item.lowConfidence ? (
        <p className="mt-2 flex flex-wrap gap-1.5">
          <Marks item={item} />
        </p>
      ) : null}
      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm [&_dd]:min-w-0 [&_dd]:truncate [&_dd]:text-fg [&_dt]:text-xs [&_dt]:text-fg-subtle">
        <div className="min-w-0">
          <dt>Remitente</dt>
          <dd>{item.fromName}</dd>
        </div>
        <div className="min-w-0">
          <dt>Fecha</dt>
          <dd className="tabular-nums">{formatDateTime(item.receivedAt)}</dd>
        </div>
        <div className="min-w-0">
          <dt>Categoría</dt>
          <dd>{categoryOf(item)}</dd>
        </div>
        <div className="min-w-0">
          <dt>Estado</dt>
          <dd>{statusOf(item)}</dd>
        </div>
        <div className="col-span-2 min-w-0">
          <dt>Responsable</dt>
          <dd>{assigneeOf(item)}</dd>
        </div>
      </dl>
    </li>
  );
}

export function TicketTable({ items }: Props) {
  if (items.length === 0)
    return (
      <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border-strong bg-surface px-4 py-10 text-center">
        <p className="text-sm font-medium text-fg">
          No hay tickets con estos filtros
        </p>
        <a
          href="/admin"
          className="text-sm font-medium text-accent underline-offset-2 hover:underline"
        >
          Limpiar filtros
        </a>
      </div>
    );
  return (
    <>
      <div className="hidden overflow-x-auto rounded-xl border border-border bg-surface shadow-xs md:block">
        <table className={TABLE}>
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
      </div>
      <ul
        aria-label="Lista de tickets"
        className="flex flex-col gap-3 md:hidden"
      >
        {items.map((item) => (
          <Card key={item.id} item={item} />
        ))}
      </ul>
    </>
  );
}
