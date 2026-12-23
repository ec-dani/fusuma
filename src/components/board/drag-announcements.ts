/**
 * Anuncios del arrastre para lectores de pantalla (CHG-016, TP-25, RNF-11, RNF-12): @dnd-kit los
 * trae en inglés. La tarjeta arrastrada lleva en `data` su asunto y su estado; el destino es el id
 * de la columna, que es el estado.
 */
import type { Announcements, ScreenReaderInstructions } from "@dnd-kit/core";

import { TICKET_STATUSES, type TicketStatus } from "../../domain/enums";
import { TICKET_STATUS_LABELS } from "../../domain/labels";

export type DragData = { subject: string; status: TicketStatus };

type Active = Parameters<Announcements["onDragStart"]>[0]["active"];
type Over = Parameters<Announcements["onDragOver"]>[0]["over"];

function subjectOf(active: Active): string {
  const data = active.data.current as DragData | undefined;
  return `«${data?.subject ?? ""}»`;
}

function statusLabel(id: unknown): string | null {
  const status = TICKET_STATUSES.find((value) => value === id);
  return status ? TICKET_STATUS_LABELS[status] : null;
}

function fromLabel(active: Active): string {
  const data = active.data.current as DragData | undefined;
  return statusLabel(data?.status) ?? "";
}

function overLabel(over: Over): string | null {
  return over ? statusLabel(over.id) : null;
}

export const dragAnnouncements: Announcements = {
  onDragStart: ({ active }) =>
    `Arrastrando ${subjectOf(active)} desde ${fromLabel(active)}.`,
  onDragOver: ({ active, over }) => {
    const label = overLabel(over);
    return label
      ? `${subjectOf(active)} sobre la columna ${label}.`
      : `${subjectOf(active)} fuera de las columnas.`;
  },
  onDragEnd: ({ active, over }) => {
    const label = overLabel(over);
    return label
      ? `${subjectOf(active)} soltado en ${label}.`
      : `${subjectOf(active)} no se ha movido.`;
  },
  onDragCancel: ({ active }) =>
    `Arrastre cancelado. ${subjectOf(active)} sigue en ${fromLabel(active)}.`,
};

export const DRAG_INSTRUCTIONS: ScreenReaderInstructions = {
  draggable:
    "Pulsa Espacio o Intro para coger la tarjeta, muévela con las flechas y pulsa Espacio o Intro para soltarla; Escape cancela. También puedes usar el menú Mover a… de la tarjeta.",
};
