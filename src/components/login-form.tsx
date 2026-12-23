"use client";

// Formulario de inicio de sesión (T6-02, RF-27, RNF-11, SEC-14). La vista es pura (DD-5) y el
// envoltorio une `useActionState` con `signIn`. Sin enlace ni ruta de registro.
import { useActionState } from "react";

import { signIn, type AuthState } from "@/server/actions/auth";

import { Notice } from "./notice";
import { Spinner } from "./spinner";

const FIELD =
  "h-11 w-full rounded-md border border-border-strong bg-surface px-3 text-fg shadow-xs focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent";
const LABEL = "text-sm font-medium text-fg";

export function LoginFormView({
  error,
  pending,
  formAction,
}: {
  error: string | null;
  pending: boolean;
  formAction: (formData: FormData) => void;
}) {
  return (
    <form action={formAction} className="flex w-full flex-col gap-4">
      {error ? <Notice kind="error">{error}</Notice> : null}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="email" className={LABEL}>
          Correo electrónico
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
          className={FIELD}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="password" className={LABEL}>
          Contraseña
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className={FIELD}
        />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="mt-2 inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-accent px-4 font-semibold text-on-accent shadow-xs transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-70"
      >
        {pending ? <Spinner /> : null}
        {pending ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}

export function LoginForm() {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(
    signIn,
    null,
  );
  return (
    <LoginFormView
      error={state?.error ?? null}
      pending={pending}
      formAction={formAction}
    />
  );
}
