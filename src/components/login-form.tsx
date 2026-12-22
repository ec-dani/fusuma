"use client";

// Formulario de inicio de sesión (T6-02, RF-27, RNF-11, SEC-14). La vista es pura (DD-5) y el
// envoltorio une `useActionState` con `signIn`. Sin enlace ni ruta de registro.
import { useActionState } from "react";

import { signIn, type AuthState } from "@/server/actions/auth";

import { Notice } from "./notice";

const FIELD =
  "w-full rounded border border-neutral-500 px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700";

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
    <form action={formAction} className="flex w-full max-w-sm flex-col gap-4">
      {error ? <Notice kind="error">{error}</Notice> : null}
      <div className="flex flex-col gap-1">
        <label htmlFor="email" className="font-medium">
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
      <div className="flex flex-col gap-1">
        <label htmlFor="password" className="font-medium">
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
        className="rounded bg-blue-800 px-4 py-2 font-medium text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:opacity-60"
      >
        Entrar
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
