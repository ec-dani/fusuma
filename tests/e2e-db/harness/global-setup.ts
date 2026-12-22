// Arranque único del E2E con base de datos (T6-03, DD-5): solo siembra los usuarios demo con el mismo
// código que `npm run seed`. Las variables ya las dejó `playwright.db.config.ts` en `process.env`.
import { createClient } from "@supabase/supabase-js";
import { runSeed } from "../../../scripts/seed/seed";

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Falta ${name} para sembrar los usuarios demo`);
  return value;
}

export default async function globalSetup(): Promise<void> {
  const client = createClient(
    required("NEXT_PUBLIC_SUPABASE_URL"),
    required("SUPABASE_SECRET_KEY"),
    { auth: { autoRefreshToken: false, persistSession: false } },
  );
  await runSeed(client, required("DEMO_PASSWORD"));
}
