// Arranque único de la suite DB (C-02, CA-6, DD-4, DA-8): pila local, `db reset` y variables de entorno
// para los trabajadores. No imprime ninguna clave.
import { createClient } from "@supabase/supabase-js";
import { runSeed } from "../../../scripts/seed/seed";
import { resetDatabase, run } from "./sql";

// Contraseña de demostración solo para pruebas locales (DA-2); nunca se aplica fuera de esta ejecución.
const LOCAL_DEMO_PASSWORD = "demo-local-tests-2026";

function statusEnv(): Record<string, string> {
  const result = run(["status", "-o", "env"]);
  if (result.status !== 0) {
    throw new Error("supabase status falló: ¿está arrancada la pila local?");
  }
  const values: Record<string, string> = {};
  for (const line of result.stdout.split("\n")) {
    const match = /^([A-Z_0-9]+)="?(.*?)"?$/.exec(line.trim());
    if (match?.[1] && match[2] !== undefined) values[match[1]] = match[2];
  }
  return values;
}

export default async function setup(): Promise<void> {
  resetDatabase();
  const status = statusEnv();
  const url = status.API_URL;
  const publishableKey = status.PUBLISHABLE_KEY ?? status.ANON_KEY;
  const secretKey = status.SECRET_KEY ?? status.SERVICE_ROLE_KEY;
  if (!url || !publishableKey || !secretKey) {
    throw new Error(
      "supabase status no devolvió API_URL, PUBLISHABLE_KEY o SECRET_KEY",
    );
  }
  process.env.NEXT_PUBLIC_SUPABASE_URL = url;
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = publishableKey;
  process.env.SUPABASE_SECRET_KEY = secretKey;
  process.env.DEMO_PASSWORD ??= LOCAL_DEMO_PASSWORD;
  // El mismo código que `npm run seed` (CA-6).
  const client = createClient(url, secretKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  await runSeed(client, process.env.DEMO_PASSWORD ?? LOCAL_DEMO_PASSWORD);
}
