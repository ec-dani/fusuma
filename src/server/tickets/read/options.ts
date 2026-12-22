/**
 * Opciones de los filtros de la lista: categorías por `sort_order` y
 * responsables (rol `owner`) por nombre. Ambas tablas las lee cualquier
 * usuario autenticado (DATA_MODEL §6).
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import type { CategoryCode } from "../../../domain/categories";
import { unwrap } from "./errors";
import type { FilterOptions } from "./types";

type CategoryRow = { code: CategoryCode; name: string };
type OwnerRow = { id: string; full_name: string };

export async function getFilterOptions(
  client: SupabaseClient,
): Promise<FilterOptions> {
  const [categories, owners] = await Promise.all([
    client.from("categories").select("code, name").order("sort_order"),
    client
      .from("profiles")
      .select("id, full_name")
      .eq("role", "owner")
      .order("full_name"),
  ]);
  return {
    categories: (unwrap(categories) as unknown as CategoryRow[]).map(
      ({ code, name }) => ({ code, name }),
    ),
    assignees: (unwrap(owners) as unknown as OwnerRow[]).map((row) => ({
      id: row.id,
      name: row.full_name,
    })),
  };
}
