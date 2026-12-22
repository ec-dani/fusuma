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

const FIELD =
  "w-full rounded border border-neutral-500 px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700";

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
    <p id={`${name}-error`} role="alert" className="text-sm text-red-900">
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
    <form
      action={formAction}
      noValidate
      className="flex w-full max-w-xl flex-col gap-4"
    >
      {state && !state.ok && !hasFieldErrors ? (
        <Notice kind="error">{state.message}</Notice>
      ) : null}
      {state?.ok && state.data.classification === "unclassified" ? (
        <Notice kind="info">
          Ticket creado, pendiente de clasificar.{" "}
          <a className="underline" href={`/tickets/${state.data.ticketId}`}>
            Ver ticket
          </a>
        </Notice>
      ) : null}
      <div className="flex flex-col gap-1">
        <label htmlFor="fromName" className="font-medium">
          Nombre del remitente
        </label>
        <input
          id="fromName"
          name="fromName"
          type="text"
          maxLength={120}
          {...invalid("fromName")}
          defaultValue={values.fromName}
          className={FIELD}
        />
        <FieldError name="fromName" errors={errors.fromName ?? []} />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="fromEmail" className="font-medium">
          Email del remitente
        </label>
        <input
          id="fromEmail"
          name="fromEmail"
          type="email"
          maxLength={254}
          {...invalid("fromEmail")}
          defaultValue={values.fromEmail}
          className={FIELD}
        />
        <FieldError name="fromEmail" errors={errors.fromEmail ?? []} />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="subject" className="font-medium">
          Asunto
        </label>
        <input
          id="subject"
          name="subject"
          type="text"
          maxLength={200}
          {...invalid("subject")}
          defaultValue={values.subject}
          className={FIELD}
        />
        <FieldError name="subject" errors={errors.subject ?? []} />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="body" className="font-medium">
          Cuerpo
        </label>
        <textarea
          id="body"
          name="body"
          rows={8}
          maxLength={10000}
          {...invalid("body")}
          defaultValue={values.body}
          className={FIELD}
        />
        <FieldError name="body" errors={errors.body ?? []} />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="self-start rounded bg-blue-800 px-4 py-2 font-medium text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:opacity-60"
      >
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
