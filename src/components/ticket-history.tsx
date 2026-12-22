// Historial de un ticket (T6-06, RF-40, DD-8): eventos en el orden recibido (cronológico), con el
// actor («Sistema» si es nulo), la fecha en Europe/Madrid y los cambios de estado, categoría y
// responsable. Todo se pinta como texto de React: nunca HTML (SEC-11).
import { CATEGORY_NAMES, type CategoryCode } from "@/domain/categories";
import { formatDateTime } from "@/domain/dates";
import { RESOLVED_CORRECTION_ACTIONS } from "@/domain/enums";
import {
  RESOLVED_CORRECTION_ACTION_LABELS,
  TICKET_EVENT_TYPE_LABELS,
  TICKET_STATUS_LABELS,
} from "@/domain/labels";
import type { TicketEventView } from "@/server/tickets/read/types";

const EMPTY = "—";

function change(
  label: string,
  from: string | null | undefined,
  to: string | null | undefined,
): string | null {
  if (!from && !to) return null;
  return `${label}: ${from ?? EMPTY} → ${to ?? EMPTY}`;
}

function categoryName(code: CategoryCode | null): string | null {
  return code === null ? null : CATEGORY_NAMES[code];
}

function resolvedActionLabel(
  details: TicketEventView["details"],
): string | null {
  const value = details?.resolved_action;
  const known = RESOLVED_CORRECTION_ACTIONS.find((action) => action === value);
  return known ? RESOLVED_CORRECTION_ACTION_LABELS[known] : null;
}

/** Líneas de cambios de un evento, en texto plano. */
export function describeEvent(event: TicketEventView): string[] {
  const option = resolvedActionLabel(event.details);
  return [
    change(
      "Estado",
      event.fromStatus && TICKET_STATUS_LABELS[event.fromStatus],
      event.toStatus && TICKET_STATUS_LABELS[event.toStatus],
    ),
    change(
      "Categoría",
      categoryName(event.fromCategoryCode),
      categoryName(event.toCategoryCode),
    ),
    change("Responsable", event.fromAssignee?.name, event.toAssignee?.name),
    option === null ? null : `Opción: ${option}`,
  ].filter((line): line is string => line !== null);
}

export function TicketHistory({ events }: { events: TicketEventView[] }) {
  return (
    <ol className="flex flex-col gap-3" aria-label="Historial del ticket">
      {events.map((event) => (
        <li key={event.id} className="rounded border border-neutral-300 p-3">
          <p className="flex flex-wrap gap-x-3 text-sm">
            <strong>{TICKET_EVENT_TYPE_LABELS[event.type]}</strong>
            <span>{event.actor?.name ?? "Sistema"}</span>
            <time dateTime={event.createdAt} className="text-neutral-700">
              {formatDateTime(event.createdAt)}
            </time>
          </p>
          {describeEvent(event).map((line) => (
            <p key={line} className="text-sm">
              {line}
            </p>
          ))}
        </li>
      ))}
    </ol>
  );
}
