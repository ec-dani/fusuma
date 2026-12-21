// `npm run seed` (T2-07): crea o actualiza los usuarios demo, sus perfiles y las categorías.
// Usa solo el módulo puro de configuración (sin `server-only`) y construye su propio cliente de sistema.
import { pathToFileURL } from "node:url";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import {
  type Env,
  parseSeedConfig,
  parseSupabaseConfig,
} from "../src/server/config/schema";
import { runSeed } from "./seed/seed";

type Dependencies = {
  createClient: (url: string, key: string) => SupabaseClient;
};

const defaults: Dependencies = {
  createClient: (url, key) =>
    createClient(url, key, {
      auth: { autoRefreshToken: false, persistSession: false },
    }),
};

export async function main(
  env: Env,
  deps: Dependencies = defaults,
): Promise<void> {
  // Se valida todo antes de tocar la base (CA-4).
  const { demoPassword } = parseSeedConfig(env);
  const { url, secretKey } = parseSupabaseConfig(env);
  await runSeed(deps.createClient(url, secretKey), demoPassword);
}

const entry = process.argv[1];
if (entry && import.meta.url === pathToFileURL(entry).href) {
  main(process.env).then(
    () => console.log("Seed completado."),
    (error: unknown) => {
      console.error(error instanceof Error ? error.message : error);
      process.exitCode = 1;
    },
  );
}
