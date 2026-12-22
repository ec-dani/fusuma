// Sesiones de usuarios demo por API para el E2E con base de datos (T6-03, AT-33, DD-5): inicia sesión con la
// clave publicable y el propio cliente de `@supabase/ssr`, así las cookies (nombre del proyecto, valor
// troceado) tienen siempre el formato que lee la aplicación. No pasa por la pantalla de login (T6-01).
import { createServerClient } from "@supabase/ssr";
import type { BrowserContext, Cookie } from "@playwright/test";

export type CookieToSet = {
  name: string;
  value: string;
  options?: {
    path?: string;
    maxAge?: number;
    httpOnly?: boolean;
    secure?: boolean;
    sameSite?: "lax" | "strict" | "none" | boolean;
  };
};

const SAME_SITE = {
  lax: "Lax",
  strict: "Strict",
  none: "None",
} as const;

function sameSite(value: CookieToSet["options"]): Cookie["sameSite"] {
  const input = value?.sameSite;
  if (input === true) return "Strict";
  if (typeof input === "string") return SAME_SITE[input];
  return "Lax";
}

/** Cookies de `@supabase/ssr` en el formato de Playwright; descarta las que el cliente borra. */
export function toPlaywrightCookies(
  cookies: CookieToSet[],
  domain: string,
  now: number,
): Cookie[] {
  return cookies
    .filter(
      ({ value, options }) =>
        value !== "" && (options?.maxAge === undefined || options.maxAge > 0),
    )
    .map(({ name, value, options }) => ({
      name,
      value,
      domain,
      path: options?.path ?? "/",
      expires: options?.maxAge === undefined ? -1 : now + options.maxAge,
      httpOnly: options?.httpOnly ?? false,
      secure: options?.secure ?? false,
      sameSite: sameSite(options),
    }));
}

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Falta ${name} para iniciar sesión por API`);
  return value;
}

/** Inicia sesión como un usuario demo por API y deja su sesión en las cookies del contexto. */
export async function signInAs(
  context: BrowserContext,
  email: string,
): Promise<void> {
  const store = new Map<string, CookieToSet>();
  const client = createServerClient(
    required("NEXT_PUBLIC_SUPABASE_URL"),
    required("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"),
    {
      cookies: {
        getAll: () =>
          [...store.values()].map(({ name, value }) => ({ name, value })),
        setAll: (cookies) => {
          for (const cookie of cookies) store.set(cookie.name, cookie);
        },
      },
    },
  );
  const { error } = await client.auth.signInWithPassword({
    email,
    password: required("DEMO_PASSWORD"),
  });
  if (error) {
    throw new Error(
      `No se pudo iniciar sesión como ${email}: ${error.message}`,
    );
  }
  await context.addCookies(
    toPlaywrightCookies(
      [...store.values()],
      "localhost",
      Math.floor(Date.now() / 1000),
    ),
  );
}
