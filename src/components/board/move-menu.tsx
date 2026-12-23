"use client";

// Menú «Mover a…» de la tarjeta (RF-18, RNF-11, AT-21). Un botón que despliega una lista de
// botones: se recorre con Tab, se elige con Enter y Escape cierra devolviendo el foco al botón.
// No es un `<select>`: en Chromium las flechas cambiarían el estado con el menú cerrado (DA-2).
// La vista es pura (DD-5) y el envoltorio guarda si está abierto. El menú flota sobre la
// columna (CHG-016) y se cierra también al pulsar fuera.
import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type Ref,
} from "react";

import { BOARD_COLUMNS } from "../../domain/board";
import type { TicketStatus } from "../../domain/enums";
import { TICKET_STATUS_LABELS } from "../../domain/labels";
import { STATUS_STYLE } from "../status-style";

const FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const TOGGLE = `inline-flex min-h-10 items-center gap-1 rounded-md border border-border bg-surface px-2.5 text-sm font-medium text-fg-muted transition-colors hover:bg-surface-muted hover:text-fg disabled:cursor-not-allowed disabled:opacity-60 md:min-h-8 ${FOCUS}`;
const OPTION = `flex min-h-10 w-full items-center gap-2 rounded-md px-2.5 text-left text-sm text-fg transition-colors before:size-2 before:shrink-0 before:rounded-full hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-60 md:min-h-9 ${FOCUS}`;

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
  containerRef,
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
  containerRef?: Ref<HTMLDivElement>;
}) {
  return (
    <div className="relative" ref={containerRef} onKeyDown={onKeyDown}>
      <button
        ref={toggleRef}
        type="button"
        data-move-toggle={ticketId}
        aria-expanded={open}
        aria-controls={menuId}
        disabled={pending}
        onClick={onToggle}
        className={TOGGLE}
      >
        Mover a…
      </button>
      {open && (
        <ul
          id={menuId}
          className="absolute right-0 top-full z-20 mt-1 flex min-w-44 flex-col gap-0.5 rounded-lg border border-border bg-surface p-1 shadow-lg"
        >
          {BOARD_COLUMNS.filter((status) => status !== current).map(
            (status) => (
              <li key={status}>
                <button
                  type="button"
                  data-status={status}
                  disabled={pending}
                  onClick={() => onChoose(status)}
                  className={`${OPTION} ${STATUS_STYLE[status].before}`}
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
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  return (
    <MoveMenuView
      menuId={menuId}
      ticketId={ticketId}
      current={current}
      open={open}
      pending={pending}
      toggleRef={toggleRef}
      containerRef={containerRef}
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
