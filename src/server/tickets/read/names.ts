/**
 * Nombres de las personas (DA-2): una segunda lectura de `profiles`, legible por
 * todos los autenticados (DATA_MODEL §6), unida en memoria a las filas.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import { unwrap } from "./errors";
import type { Names } from "./mappers";

type ProfileRow = { id: string; full_name: string };

export async function loadNames(client: SupabaseClient): Promise<Names> {
  const rows = unwrap(
    await client.from("profiles").select("id, full_name"),
  ) as unknown as ProfileRow[];
  return new Map(rows.map((row) => [row.id, row.full_name]));
}
