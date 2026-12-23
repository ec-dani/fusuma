// Detalle de un ticket (T6-06, RF-09, RF-19, RF-36, RF-40, CHG-016): correo completo,
// clasificación, acciones e historial. Todo el contenido del correo y del modelo se pinta como
// texto de React, sin `dangerouslySetInnerHTML` ni enlaces generados (SEC-11, R-07); el cuerpo
// conserva sus saltos de línea con CSS. En `lg` hay dos columnas: la principal (cabecera, correo e
// historial) y un lateral fijo (clasificación y acciones); en móvil todo va en una columna en el
// orden del DOM: cabecera, clasificación, acciones, correo e historial.
import Link from "next/link";
import type { ReactNode } from "react";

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

import { BADGE_DANGER, BADGE_NEUTRAL, BADGE_WARNING } from "./badges";
import { MarkSeen } from "./mark-seen";
import { STATUS_STYLE } from "./status-style";
import { TicketActions, hasTicketActions } from "./ticket-actions";
import { TicketHistory } from "./ticket-history";

const CARD = "rounded-xl border border-border bg-surface shadow-xs";
const CARD_TITLE = "text-sm font-semibold text-fg";

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <dt className="text-xs font-medium text-fg-subtle">{label}</dt>
      <dd className="min-w-0 break-words text-sm text-fg">{children}</dd>
    </div>
  );
}

/** Barra decorativa de la confianza (0 a 1); el número va al lado en texto. */
function ConfidenceBar({ value }: { value: number }) {
  const width = Math.round(Math.min(Math.max(value, 0), 1) * 100);
  return (
    <svg
      viewBox="0 0 100 6"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
      className="h-1.5 w-full overflow-hidden rounded-full"
    >
      <rect width="100" height="6" rx="3" className="fill-surface-muted" />
      <rect width={width} height="6" rx="3" className="fill-accent" />
    </svg>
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
  const showActions = hasTicketActions(ticket, role);

  return (
    <article className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-5 lg:grid-cols-3 lg:gap-6">
      {role === "owner" && ticket.reassignedUnseen ? (
        <MarkSeen ticketId={ticket.id} />
      ) : null}
      <div className="flex flex-col gap-4 lg:col-span-2">
        <Link
          href={back.href}
          className="inline-flex min-h-10 w-fit items-center gap-1.5 rounded-md text-sm font-medium text-fg-muted before:content-['←'] hover:text-fg"
        >
          {back.text}
        </Link>
        <header className={`${CARD} flex flex-col gap-4 p-4 sm:p-6`}>
          <div className="flex flex-col gap-2">
            <h1 className="break-words text-xl font-semibold tracking-tight text-fg sm:text-2xl">
              {ticket.subject}
            </h1>
            <div className="flex flex-wrap gap-2">
              {ticket.status && !ticket.unclassified ? (
                <span
                  className={`${BADGE_NEUTRAL} gap-1.5 before:size-2 before:rounded-full ${STATUS_STYLE[ticket.status].before}`}
                >
                  {TICKET_STATUS_LABELS[ticket.status]}
                </span>
              ) : null}
              {ticket.unclassified ? (
                <span className={BADGE_DANGER}>Sin clasificar</span>
              ) : null}
              {ticket.lowConfidence ? (
                <span className={BADGE_WARNING}>Baja confianza</span>
              ) : null}
            </div>
          </div>
          <dl className="grid grid-cols-1 gap-4 border-t border-border pt-4 sm:grid-cols-2">
            <Field label="Remitente">
              {ticket.fromName}
              <span className="block break-all text-fg-muted">
                {ticket.fromEmail}
              </span>
            </Field>
            <Field label="Recibido">
              <time dateTime={ticket.receivedAt} className="tabular-nums">
                {formatDateTime(ticket.receivedAt)}
              </time>
            </Field>
            <Field label="Estado">{state ?? "—"}</Field>
            <Field label="Responsable">
              {ticket.assignee?.name ?? "Sin asignar"}
            </Field>
          </dl>
        </header>
      </div>

      <aside className="flex flex-col gap-4 lg:col-start-3 lg:row-span-3 lg:row-start-1">
        <div className="flex flex-col gap-4 lg:sticky lg:top-20">
          <section
            aria-labelledby="ticket-classification"
            className={`${CARD} flex flex-col gap-4 p-4 sm:p-5`}
          >
            <h2 id="ticket-classification" className={CARD_TITLE}>
              Clasificación
            </h2>
            <dl className="flex flex-col gap-4">
              <Field label="Categoría">
                <span className="text-base font-semibold">
                  {ticket.categoryCode
                    ? CATEGORY_NAMES[ticket.categoryCode]
                    : "—"}
                </span>
              </Field>
              {modelDiffers && ticket.modelCategoryCode ? (
                <div className="rounded-lg border border-warning/30 bg-warning-soft px-3 py-2">
                  <Field label="Categoría del modelo">
                    {CATEGORY_NAMES[ticket.modelCategoryCode]}
                  </Field>
                </div>
              ) : null}
              {ticket.classificationSource ? (
                <Field label="Origen">
                  {CLASSIFICATION_SOURCE_LABELS[ticket.classificationSource]}
                </Field>
              ) : null}
              {fromModel && ticket.modelConfidence !== null ? (
                <Field label="Confianza">
                  <span className="flex items-center gap-3">
                    <span className="flex-1">
                      <ConfidenceBar value={ticket.modelConfidence} />
                    </span>
                    <span className="font-semibold tabular-nums">
                      {formatConfidence(ticket.modelConfidence)}
                    </span>
                  </span>
                </Field>
              ) : null}
              {fromModel && ticket.modelReason ? (
                <Field label="Motivo">
                  <span className="block rounded-lg border-l-2 border-accent bg-surface-muted px-3 py-2 text-fg-muted">
                    {ticket.modelReason}
                  </span>
                </Field>
              ) : null}
            </dl>
          </section>

          {showActions ? (
            <section
              aria-labelledby="ticket-actions"
              className={`${CARD} flex flex-col gap-4 p-4 sm:p-5`}
            >
              <h2 id="ticket-actions" className={CARD_TITLE}>
                Acciones
              </h2>
              <TicketActions ticket={ticket} role={role} />
            </section>
          ) : null}
        </div>
      </aside>

      <section
        aria-labelledby="ticket-body"
        className={`${CARD} flex flex-col gap-3 p-4 sm:p-6 lg:col-span-2`}
      >
        <h2 id="ticket-body" className={CARD_TITLE}>
          Correo
        </h2>
        <div className="max-w-[75ch] whitespace-pre-wrap break-words text-[15px] leading-relaxed text-fg">
          {ticket.body}
        </div>
      </section>

      <section
        aria-labelledby="ticket-history"
        className={`${CARD} flex flex-col gap-4 p-4 sm:p-6 lg:col-span-2`}
      >
        <h2 id="ticket-history" className={CARD_TITLE}>
          Historial
        </h2>
        <TicketHistory events={events} />
      </section>
    </article>
  );
}
