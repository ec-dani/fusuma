"use client";

// Tablero con movimiento de tarjetas (RF-18, AD-09, RNF-10, CHG-016): por arrastre con
// @dnd-kit/core o con el menú «Mover a…». Las dos vías piden el mismo movimiento: el cambio se ve
// al instante con `useOptimistic`; si el servidor lo rechaza, la tarjeta vuelve sola al terminar
// la transición y aparece un aviso. La acción llega como propiedad para que el componente no
// importe código de servidor. La lógica está en `board-moves.ts`.
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import {
  createContext,
  useContext,
  useEffect,
  useId,
  useOptimistic,
  useRef,
  useState,
  useTransition,
} from "react";

import type { TicketStatus } from "../../domain/enums";
import type { BoardColumn, TicketCard } from "../../server/tickets/read/types";
import { Notice } from "../notice";
import {
  applyMove,
  resolveDrop,
  runMove,
  type MoveAction,
} from "./board-moves";
import { BoardView, type CardProps, type ColumnProps } from "./board-view";
import {
  DRAG_INSTRUCTIONS,
  dragAnnouncements,
  type DragData,
} from "./drag-announcements";
import { DragHandle, DragHandleContext } from "./drag-handle";
import { MoveMenu } from "./move-menu";
import { TicketCardView } from "./ticket-card";

/** Hay un movimiento en curso: mientras dure, no se puede arrastrar otra tarjeta. */
const PendingContext = createContext(false);

function DroppableColumn({ status, className, children }: ColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  return (
    <section
      ref={setNodeRef}
      id={`columna-${status}`}
      aria-labelledby={`column-${status}`}
      className={`${className} ${
        isOver
          ? "border-dashed border-accent bg-accent-soft ring-2 ring-accent/30"
          : ""
      }`}
    >
      {children}
    </section>
  );
}

function DraggableCard({ card, children }: CardProps) {
  const pending = useContext(PendingContext);
  const data: DragData | undefined =
    card.status === null
      ? undefined
      : { subject: card.subject, status: card.status };
  const { setNodeRef, setActivatorNodeRef, listeners, attributes, isDragging } =
    useDraggable({
      id: card.id,
      data,
      disabled: pending || card.status === null,
      attributes: { roleDescription: "tarjeta arrastrable" },
    });
  return (
    <div
      ref={setNodeRef}
      className={`transition-opacity ${isDragging ? "opacity-40" : ""}`}
    >
      <DragHandleContext.Provider
        value={{
          ref: setActivatorNodeRef,
          props: { ...attributes, ...listeners },
          disabled: pending,
        }}
      >
        {children}
      </DragHandleContext.Provider>
    </div>
  );
}

function findCard(columns: BoardColumn[], id: string): TicketCard | undefined {
  for (const column of columns) {
    const card = column.tickets.find((ticket) => ticket.id === id);
    if (card) return card;
  }
  return undefined;
}

export function InteractiveBoard({
  columns,
  move,
}: {
  columns: BoardColumn[];
  move: MoveAction;
}) {
  const [optimistic, applyOptimistic] = useOptimistic(
    columns,
    (state, input: { ticketId: string; status: TicketStatus }) =>
      applyMove(state, input.ticketId, input.status),
  );
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  // Id estable entre servidor y cliente para los atributos ARIA de @dnd-kit (hidratación).
  const dndId = useId();
  // El arrastre empieza al mover 6 px: un clic en el enlace o en «Mover a…» no lo dispara.
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor),
  );
  // La tarjeta cambia de columna y se vuelve a montar: el botón que tenía el foco desaparece.
  // Al terminar el movimiento (con éxito o no) se devuelve el foco al botón de esa tarjeta.
  const focusTicket = useRef<string | null>(null);

  useEffect(() => {
    if (pending || focusTicket.current === null) return;
    const id = focusTicket.current;
    focusTicket.current = null;
    document.querySelector<HTMLElement>(`[data-move-toggle="${id}"]`)?.focus();
  }, [pending, optimistic]);

  function onMove(ticketId: string, status: TicketStatus) {
    setError(null);
    focusTicket.current = ticketId;
    startTransition(async () => {
      applyOptimistic({ ticketId, status });
      const outcome = await runMove(move, columns, ticketId, status);
      if (!outcome.ok) setError(outcome.message);
    });
  }

  function onDragStart(event: DragStartEvent) {
    setActiveId(String(event.active.id));
  }

  function onDragEnd({ active, over }: DragEndEvent) {
    setActiveId(null);
    const data = active.data.current as DragData | undefined;
    const next = resolveDrop({
      ticketId: String(active.id),
      from: data?.status ?? null,
      to: over ? String(over.id) : null,
      pending,
    });
    if (next) onMove(next.ticketId, next.status);
  }

  const activeCard = activeId ? findCard(optimistic, activeId) : undefined;

  return (
    <div className="flex flex-col gap-3">
      <div aria-live="polite" className="empty:hidden">
        {error ? <Notice kind="error">{error}</Notice> : null}
      </div>
      <PendingContext.Provider value={pending}>
        <DndContext
          id={dndId}
          sensors={sensors}
          collisionDetection={closestCorners}
          accessibility={{
            announcements: dragAnnouncements,
            screenReaderInstructions: DRAG_INSTRUCTIONS,
          }}
          onDragStart={onDragStart}
          onDragEnd={onDragEnd}
          onDragCancel={() => setActiveId(null)}
        >
          <BoardView
            columns={optimistic}
            ColumnComponent={DroppableColumn}
            CardComponent={DraggableCard}
            renderCardActions={(card) =>
              card.status === null ? null : (
                <>
                  <DragHandle ticketId={card.id} subject={card.subject} />
                  <MoveMenu
                    ticketId={card.id}
                    current={card.status}
                    pending={pending}
                    onMove={(status) => onMove(card.id, status)}
                  />
                </>
              )
            }
          />
          <DragOverlay dropAnimation={null}>
            {activeCard ? (
              <div className="rotate-1 cursor-grabbing rounded-lg shadow-xl ring-2 ring-accent/50">
                <TicketCardView card={activeCard} />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </PendingContext.Provider>
    </div>
  );
}
