"use client";

// Menú «Mover a…» de la tarjeta (RF-18, RNF-11, AT-21). Un botón que despliega una lista de
// botones: se recorre con Tab, se elige con Enter y Escape cierra devolviendo el foco al botón.
// No es un `<select>`: en Chromium las flechas cambiarían el estado con el menú cerrado (DA-2).
// La vista es pura (DD-5) y el envoltorio guarda si está abierto.
import { useId, useRef, useState, type KeyboardEvent, type Ref } from "react";

import { BOARD_COLUMNS } from "../../domain/board";
import type { TicketStatus } from "../../domain/enums";
import { TICKET_STATUS_LABELS } from "../../domain/labels";

const FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800";
const BUTTON = `rounded border border-neutral-500 px-2 py-1 text-sm ${FOCUS}`;

export function MoveMenuView({
  menuId,
  ticketId,
  current,
  open,
  pending,
  onToggle,
  onChoose,
  onKeyDown,
  toggleRef,
}: {
  menuId: string;
  /** Identifica el botón para devolverle el foco cuando la tarjeta se vuelve a montar. */
  ticketId?: string;
  current: TicketStatus;
  open: boolean;
  pending: boolean;
  onToggle: () => void;
  onChoose: (status: TicketStatus) => void;
  onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
  toggleRef?: Ref<HTMLButtonElement>;
}) {
  return (
    <div onKeyDown={onKeyDown}>
      <button
        ref={toggleRef}
        type="button"
        data-move-toggle={ticketId}
        aria-expanded={open}
        aria-controls={menuId}
        disabled={pending}
        onClick={onToggle}
        className={BUTTON}
      >
        Mover a…
      </button>
      {open && (
        <ul id={menuId} className="mt-1 flex flex-col gap-1">
          {BOARD_COLUMNS.filter((status) => status !== current).map(
            (status) => (
              <li key={status}>
                <button
                  type="button"
                  data-status={status}
                  disabled={pending}
                  onClick={() => onChoose(status)}
                  className={`${BUTTON} w-full text-left`}
                >
                  {TICKET_STATUS_LABELS[status]}
                </button>
              </li>
            ),
          )}
        </ul>
      )}
    </div>
  );
}

export function MoveMenu({
  ticketId,
  current,
  pending,
  onMove,
}: {
  ticketId: string;
  current: TicketStatus;
  pending: boolean;
  onMove: (status: TicketStatus) => void;
}) {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);

  return (
    <MoveMenuView
      menuId={menuId}
      ticketId={ticketId}
      current={current}
      open={open}
      pending={pending}
      toggleRef={toggleRef}
      onToggle={() => setOpen((value) => !value)}
      onChoose={(status) => {
        setOpen(false);
        toggleRef.current?.focus();
        onMove(status);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.stopPropagation();
          setOpen(false);
          toggleRef.current?.focus();
        }
      }}
    />
  );
}
