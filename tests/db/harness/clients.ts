// Clientes de pruebas por rol (C-02, CA-7): un usuario demo autenticado, `anon` y la clave secreta.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getEnv } from "./env";

const options = {
  auth: { autoRefreshToken: false, persistSession: false },
} as const;

export function anonClient(): SupabaseClient {
  const env = getEnv();
  return createClient(env.url, env.publishableKey, options);
}

export function secretClient(): SupabaseClient {
  const env = getEnv();
  return createClient(env.url, env.secretKey, options);
}

const sessions = new Map<string, Promise<SupabaseClient>>();

async function signIn(email: string): Promise<SupabaseClient> {
  const env = getEnv();
  const client = createClient(env.url, env.publishableKey, options);
  const { error } = await client.auth.signInWithPassword({
    email,
    password: env.demoPassword,
  });
  if (error) {
    throw new Error(
      `No se pudo iniciar sesión como ${email}: ${error.message}`,
    );
  }
  return client;
}

/** Cliente autenticado como un usuario demo; la sesión se reutiliza dentro de la ejecución. */
export function clientFor(email: string): Promise<SupabaseClient> {
  let session = sessions.get(email);
  if (!session) {
    session = signIn(email);
    sessions.set(email, session);
  }
  return session;
}
