/**
 * Clases de color de cada estado del tablero (CHG-016). Literales completos para que Tailwind
 * las genere; el color siempre acompaña a la etiqueta de texto, nunca la sustituye (RNF-11).
 */
import type { TicketStatus } from "../domain/enums";

export type StatusStyle = {
  /** Punto o barra de color. */
  dot: string;
  /** Fondo suave para insignias. */
  soft: string;
  /** Punto antes del texto con un pseudoelemento (sin marcado extra). */
  before: string;
};

export const STATUS_STYLE: Readonly<Record<TicketStatus, StatusStyle>> = {
  new: {
    dot: "bg-status-new",
    soft: "bg-status-new-soft",
    before: "before:bg-status-new",
  },
  in_progress: {
    dot: "bg-status-in-progress",
    soft: "bg-status-in-progress-soft",
    before: "before:bg-status-in-progress",
  },
  waiting_customer: {
    dot: "bg-status-waiting",
    soft: "bg-status-waiting-soft",
    before: "before:bg-status-waiting",
  },
  resolved: {
    dot: "bg-status-resolved",
    soft: "bg-status-resolved-soft",
    before: "before:bg-status-resolved",
  },
};
