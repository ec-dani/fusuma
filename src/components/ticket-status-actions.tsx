// Hueco de las acciones de estado y reintento del detalle (T6-07, carril L1). Este cambio lo deja
// vacío y fuera de los demás ficheros del detalle para que T6-07 lo sustituya sin tocar nada más.
import type { UserRole } from "@/domain/enums";
import type { TicketDetail } from "@/server/tickets/read/types";

export function StatusActions(props: { ticket: TicketDetail; role: UserRole }) {
  void props;
  return null;
}
