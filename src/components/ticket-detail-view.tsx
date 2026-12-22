// Detalle de un ticket (T6-06, RF-09, RF-19, RF-36, RF-40): correo completo, clasificación,
// acciones e historial. Todo el contenido del correo y del modelo se pinta como texto de React,
// sin `dangerouslySetInnerHTML` ni enlaces generados (SEC-11, R-07); el cuerpo conserva sus saltos
// de línea con CSS.
import Link from "next/link";

import { CATEGORY_NAMES } from "@/domain/categories";
import { formatDateTime } from "@/domain/dates";
import type { UserRole } from "@/domain/enums";
import { formatConfidence } from "@/domain/format";
import {
  CLASSIFICATION_SOURCE_LABELS,
  CLASSIFICATION_STATUS_LABELS,
  TICKET_STATUS_LABELS,
} from "@/domain/labels";
import type { TicketDetailView as DetailData } from "@/server/tickets/read/types";

import { MarkSeen } from "./mark-seen";
import { TicketActions } from "./ticket-actions";
import { TicketHistory } from "./ticket-history";

const BADGE =
  "rounded border border-amber-700 bg-amber-50 px-2 py-0.5 text-sm text-amber-900";

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col">
      <dt className="text-sm text-neutral-700">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

export function TicketDetailView({
  view,
  role,
}: {
  view: DetailData;
  role: UserRole;
}) {
  const { ticket, events } = view;
  const back =
    role === "admin"
      ? { href: "/admin", text: "Volver a la lista" }
      : { href: "/board", text: "Volver al tablero" };
  const fromModel = ticket.classificationSource === "llm";
  const modelDiffers =
    ticket.modelCategoryCode !== null &&
    ticket.modelCategoryCode !== ticket.categoryCode;
  const state = ticket.unclassified
    ? CLASSIFICATION_STATUS_LABELS[ticket.classificationStatus]
    : ticket.status && TICKET_STATUS_LABELS[ticket.status];

  return (
    <article className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      {role === "owner" && ticket.reassignedUnseen ? (
        <MarkSeen ticketId={ticket.id} />
      ) : null}
      <Link
        href={back.href}
        className="w-fit underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
      >
        {back.text}
      </Link>
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold break-words">{ticket.subject}</h1>
        <div className="flex flex-wrap gap-2">
          {ticket.unclassified ? (
            <span className={BADGE}>Sin clasificar</span>
          ) : null}
          {ticket.lowConfidence ? (
            <span className={BADGE}>Baja confianza</span>
          ) : null}
        </div>
      </header>

      <dl className="grid gap-4 sm:grid-cols-2">
        <Field label="Remitente">{ticket.fromName}</Field>
        <Field label="Correo del remitente">{ticket.fromEmail}</Field>
        <Field label="Recibido">{formatDateTime(ticket.receivedAt)}</Field>
        <Field label="Estado">{state ?? "—"}</Field>
        <Field label="Responsable">
          {ticket.assignee?.name ?? "Sin asignar"}
        </Field>
      </dl>

      <section aria-labelledby="ticket-body" className="flex flex-col gap-2">
        <h2 id="ticket-body" className="text-lg font-semibold">
          Correo
        </h2>
        <div className="break-words whitespace-pre-wrap rounded border border-neutral-300 p-4">
          {ticket.body}
        </div>
      </section>

      <section
        aria-labelledby="ticket-classification"
        className="flex flex-col gap-2"
      >
        <h2 id="ticket-classification" className="text-lg font-semibold">
          Clasificación
        </h2>
        <dl className="grid gap-4 sm:grid-cols-2">
          <Field label="Categoría">
            {ticket.categoryCode ? CATEGORY_NAMES[ticket.categoryCode] : "—"}
          </Field>
          {modelDiffers && ticket.modelCategoryCode ? (
            <Field label="Categoría del modelo">
              {CATEGORY_NAMES[ticket.modelCategoryCode]}
            </Field>
          ) : null}
          {ticket.classificationSource ? (
            <Field label="Origen">
              {CLASSIFICATION_SOURCE_LABELS[ticket.classificationSource]}
            </Field>
          ) : null}
          {fromModel && ticket.modelConfidence !== null ? (
            <Field label="Confianza">
              {formatConfidence(ticket.modelConfidence)}
            </Field>
          ) : null}
          {fromModel && ticket.modelReason ? (
            <Field label="Motivo">{ticket.modelReason}</Field>
          ) : null}
        </dl>
      </section>

      <TicketActions ticket={ticket} role={role} />

      <section aria-labelledby="ticket-history" className="flex flex-col gap-2">
        <h2 id="ticket-history" className="text-lg font-semibold">
          Historial
        </h2>
        <TicketHistory events={events} />
      </section>
    </article>
  );
}
