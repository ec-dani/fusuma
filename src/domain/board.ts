import type { TicketStatus } from "./enums";

// Orden de las columnas del kanban (RF-17). Solo estados de trabajo: «Sin
// clasificar» no es una columna (RN-06).
export const BOARD_COLUMNS: readonly TicketStatus[] = [
  "new",
  "in_progress",
  "waiting_customer",
  "resolved",
];
