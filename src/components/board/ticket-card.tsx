/**
 * Tarjeta del tablero (RF-17 a RF-19, CHG-016): asunto, remitente y fecha, con enlace al
 * detalle y la marca «Reasignado» en texto. Vista pura; React escapa los textos del correo
 * (SEC-19). La barra inferior recibe las acciones (menú «Mover a…» y asa de arrastre).
 */
import type { ReactNode } from "react";

import { formatDateTime } from "../../domain/dates";
import type { TicketCard } from "../../server/tickets/read/types";

export function TicketCardView({
  card,
  actions,
}: {
  card: TicketCard;
  actions?: ReactNode;
}) {
  return (
    <article className="rounded-lg border border-border bg-surface p-3 shadow-xs transition-[border-color,box-shadow] hover:border-border-strong hover:shadow-sm">
      <a
        href={`/tickets/${card.id}`}
        className="line-clamp-2 break-words rounded-sm text-sm font-semibold leading-snug text-fg hover:text-accent hover:underline"
      >
        {card.subject}
      </a>
      {card.reassignedUnseen && (
        <>
          {" "}
          <mark className="mt-2 inline-flex items-center rounded-full bg-accent-soft px-2 py-0.5 text-xs font-medium text-accent-fg">
            Reasignado
          </mark>
        </>
      )}
      <div className="mt-2 flex min-w-0 items-center gap-2 text-xs text-fg-subtle">
        <p className="min-w-0 truncate">{card.fromName}</p>
        <span aria-hidden="true">·</span>
        <p className="shrink-0">
          <time dateTime={card.receivedAt} className="tabular-nums">
            {formatDateTime(card.receivedAt)}
          </time>
        </p>
      </div>
      {actions ? (
        <div className="mt-3 flex items-center justify-between gap-2 border-t border-border pt-2">
          {actions}
        </div>
      ) : null}
    </article>
  );
}
