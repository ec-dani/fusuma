/**
 * Tablero (RF-17, CHG-016): una columna por estado en el orden de `BOARD_COLUMNS` con su
 * recuento. En móvil las columnas forman un carril horizontal con scroll-snap y un selector de
 * salto rápido; en tablet, dos columnas; en `xl`, cuatro. Vista pura sobre el resultado de
 * `getBoard` (C-08). `ColumnComponent` y `CardComponent` dejan que el tablero interactivo
 * envuelva columnas y tarjetas para el arrastre sin que esta vista dependa de @dnd-kit; deben ser
 * componentes estables (definidos fuera del render) para no volver a montar el tablero.
 */
import type { ComponentType, ReactNode } from "react";

import { BOARD_COLUMNS } from "../../domain/board";
import type { TicketStatus } from "../../domain/enums";
import { TICKET_STATUS_LABELS } from "../../domain/labels";
import type { BoardColumn, TicketCard } from "../../server/tickets/read/types";
import { STATUS_STYLE } from "../status-style";
import { TicketCardView } from "./ticket-card";

export type ColumnProps = {
  status: TicketStatus;
  className: string;
  children: ReactNode;
};

export type CardProps = { card: TicketCard; children: ReactNode };

/** Columna sin arrastre: conserva el id del salto rápido y el título como nombre. */
function StaticColumn({ status, className, children }: ColumnProps) {
  return (
    <section
      id={`columna-${status}`}
      aria-labelledby={`column-${status}`}
      className={className}
    >
      {children}
    </section>
  );
}

function StaticCard({ children }: CardProps) {
  return <>{children}</>;
}

/** Total de tarjetas con estado que pinta el tablero. */
export function boardTotal(columns: readonly BoardColumn[]): number {
  return columns.reduce(
    (sum, column) =>
      sum + column.tickets.filter((card) => card.status !== null).length,
    0,
  );
}

const COLUMN_CLASS =
  "relative flex w-[85vw] max-w-sm shrink-0 snap-start flex-col rounded-xl border border-border bg-surface-muted/70 p-3 transition-colors md:w-auto md:max-w-none md:min-h-[24rem] xl:min-h-[60vh]";

export function BoardView({
  columns,
  renderCardActions,
  ColumnComponent = StaticColumn,
  CardComponent = StaticCard,
}: {
  columns: BoardColumn[];
  renderCardActions?: (card: TicketCard) => ReactNode;
  /** Sustituye la columna; debe conservar `id="columna-<estado>"` y `aria-labelledby`. */
  ColumnComponent?: ComponentType<ColumnProps>;
  /** Envuelve cada tarjeta ya pintada. */
  CardComponent?: ComponentType<CardProps>;
}) {
  return (
    <div className="flex flex-col gap-3">
      <nav aria-label="Ir a columna" className="md:hidden">
        <ul className="flex gap-2 overflow-x-auto pb-1">
          {BOARD_COLUMNS.map((status) => (
            <li key={status} className="shrink-0">
              <a
                href={`#columna-${status}`}
                className="inline-flex min-h-10 items-center gap-2 rounded-full border border-border bg-surface px-3 text-sm font-medium text-fg-muted hover:text-fg"
              >
                <span
                  aria-hidden="true"
                  className={`size-2 rounded-full ${STATUS_STYLE[status].dot}`}
                />
                {TICKET_STATUS_LABELS[status]}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-3 sm:-mx-6 sm:px-6 md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0 md:pb-0 xl:grid-cols-4">
        {BOARD_COLUMNS.map((status) => {
          const cards =
            columns
              .find((column) => column.status === status)
              ?.tickets.filter((card) => card.status !== null) ?? [];
          return (
            <ColumnComponent
              key={status}
              status={status}
              className={COLUMN_CLASS}
            >
              {/* `aria-label` fija el nombre exacto: Chromium separa los paréntesis ocultos. */}
              <h2
                id={`column-${status}`}
                aria-label={`${TICKET_STATUS_LABELS[status]} (${cards.length})`}
                className="mb-3 flex items-center gap-2 px-1 text-sm font-semibold text-fg"
              >
                <span
                  aria-hidden="true"
                  className={`size-2.5 rounded-full ${STATUS_STYLE[status].dot}`}
                />
                {TICKET_STATUS_LABELS[status]}{" "}
                <span className="ml-auto rounded-full border border-border bg-surface px-2 py-0.5 text-xs font-medium tabular-nums text-fg-muted">
                  <span className="sr-only">(</span>
                  {cards.length}
                  <span className="sr-only">)</span>
                </span>
              </h2>
              {cards.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border-strong px-4 py-8 text-center text-sm text-fg-subtle">
                  <svg
                    viewBox="0 0 20 20"
                    aria-hidden="true"
                    focusable="false"
                    className="size-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  >
                    <rect x="3" y="4" width="14" height="12" rx="2" />
                    <path d="M3 11h4l1 2h4l1-2h4" />
                  </svg>
                  <p>Sin tickets</p>
                </div>
              ) : (
                <ul className="flex flex-1 flex-col gap-2.5">
                  {cards.map((card) => (
                    <li key={card.id}>
                      <CardComponent card={card}>
                        <TicketCardView
                          card={card}
                          actions={renderCardActions?.(card)}
                        />
                      </CardComponent>
                    </li>
                  ))}
                </ul>
              )}
            </ColumnComponent>
          );
        })}
      </div>
    </div>
  );
}
