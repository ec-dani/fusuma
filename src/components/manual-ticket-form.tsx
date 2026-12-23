"use client";

// Formulario de alta manual (T6-12, RF-12, RF-23, RNF-11). La vista es pura y el envoltorio une
// `useActionState` con `createManualTicket`. No hay selector de categoría: la elige el clasificador.
// `noValidate`: la validación es la de la acción (Zod), que también devuelve los errores por campo.
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";

import {
  createManualTicket,
  type ManualTicketState,
} from "@/server/actions/create-manual-ticket";

import { Notice } from "./notice";
import { Spinner } from "./spinner";

const FIELD =
  "w-full rounded-md border border-border-strong bg-surface px-3 text-fg shadow-xs focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent aria-[invalid=true]:border-danger aria-[invalid=true]:bg-danger-soft/40";
const INPUT = `${FIELD} h-11`;
const LABEL = "text-sm font-medium text-fg";

// En español los números de cuatro cifras no se agrupan por defecto; aquí sí («10.000»).
const COUNT = new Intl.NumberFormat("es-ES", { useGrouping: "always" });

/** Límite visible de un campo; el `maxLength` del control es el que lo impone. */
function Limit({ max }: { max: number }) {
  return (
    <p className="text-xs text-fg-subtle">
      Máximo {COUNT.format(max)} caracteres
    </p>
  );
}

type FieldName = "fromName" | "fromEmail" | "subject" | "body";
type Values = Partial<Record<FieldName, string>>;

const FIELD_NAMES: readonly FieldName[] = [
  "fromName",
  "fromEmail",
  "subject",
  "body",
];

function fieldErrors(state: ManualTicketState): Record<string, string[]> {
  return state && !state.ok ? (state.fieldErrors ?? {}) : {};
}

function FieldError({ name, errors }: { name: FieldName; errors: string[] }) {
  if (errors.length === 0) return null;
  return (
    <p id={`${name}-error`} role="alert" className="text-sm text-danger">
      {errors.join(" ")}
    </p>
  );
}

export function ManualTicketFormView({
  state,
  pending,
  values,
  formAction,
}: {
  state: ManualTicketState;
  pending: boolean;
  values: Values;
  formAction: (formData: FormData) => void;
}) {
  const errors = fieldErrors(state);
  const hasFieldErrors = Object.keys(errors).length > 0;

  // Atributos de accesibilidad del campo: solo marca el inválido y lo asocia con su mensaje.
  const invalid = (name: FieldName) =>
    (errors[name]?.length ?? 0) > 0
      ? { "aria-invalid": true, "aria-describedby": `${name}-error` }
      : {};

  return (
    <form action={formAction} noValidate className="flex w-full flex-col gap-5">
      {state && !state.ok && !hasFieldErrors ? (
        <Notice kind="error">{state.message}</Notice>
      ) : null}
      {state?.ok && state.data.classification === "unclassified" ? (
        <Notice kind="info">
          Ticket creado, pendiente de clasificar.{" "}
          <a
            className="font-semibold underline"
            href={`/tickets/${state.data.ticketId}`}
          >
            Ver ticket
          </a>
        </Notice>
      ) : null}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-4">
        <div className="flex min-w-0 flex-col gap-1.5">
          <label htmlFor="fromName" className={LABEL}>
            Nombre del remitente
          </label>
          <input
            id="fromName"
            name="fromName"
            type="text"
            maxLength={120}
            {...invalid("fromName")}
            defaultValue={values.fromName}
            className={INPUT}
          />
          <Limit max={120} />
          <FieldError name="fromName" errors={errors.fromName ?? []} />
        </div>
        <div className="flex min-w-0 flex-col gap-1.5">
          <label htmlFor="fromEmail" className={LABEL}>
            Email del remitente
          </label>
          <input
            id="fromEmail"
            name="fromEmail"
            type="email"
            maxLength={254}
            {...invalid("fromEmail")}
            defaultValue={values.fromEmail}
            className={INPUT}
          />
          <Limit max={254} />
          <FieldError name="fromEmail" errors={errors.fromEmail ?? []} />
        </div>
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="subject" className={LABEL}>
          Asunto
        </label>
        <input
          id="subject"
          name="subject"
          type="text"
          maxLength={200}
          {...invalid("subject")}
          defaultValue={values.subject}
          className={INPUT}
        />
        <Limit max={200} />
        <FieldError name="subject" errors={errors.subject ?? []} />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="body" className={LABEL}>
          Cuerpo
        </label>
        <textarea
          id="body"
          name="body"
          rows={8}
          maxLength={10000}
          {...invalid("body")}
          defaultValue={values.body}
          className={`${FIELD} resize-y py-2.5 leading-relaxed`}
        />
        <Limit max={10000} />
        <FieldError name="body" errors={errors.body ?? []} />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-accent px-5 font-semibold text-on-accent shadow-xs transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto sm:self-end"
      >
        {pending ? <Spinner /> : null}
        Crear ticket
      </button>
    </form>
  );
}

export function ManualTicketForm() {
  const router = useRouter();
  const [values, setValues] = useState<Values>({});
  const [state, formAction, pending] = useActionState<
    ManualTicketState,
    FormData
  >((previous, formData) => {
    const sent: Values = {};
    for (const name of FIELD_NAMES) {
      const value = formData.get(name);
      if (typeof value === "string") sent[name] = value;
    }
    setValues(sent);
    return createManualTicket(previous, formData);
  }, null);

  useEffect(() => {
    if (state?.ok && state.data.classification === "classified") {
      router.push(`/tickets/${state.data.ticketId}`);
    }
  }, [state, router]);

  return (
    <ManualTicketFormView
      state={state}
      pending={pending}
      values={values}
      formAction={formAction}
    />
  );
}
