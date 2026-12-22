import type { SupabaseClient } from "@supabase/supabase-js";

export type FakeResult = { data: unknown; error: unknown };
export type Call = { table: string; method: string; args: unknown[] };

/**
 * Cliente de Supabase simulado: cada `from(tabla)` devuelve una cadena que
 * registra las llamadas y, al esperarla, resuelve el resultado de esa tabla.
 * Sirve para probar la validación y la traducción de errores sin base de datos.
 */
export function fakeClient(results: Record<string, FakeResult> = {}) {
  const calls: Call[] = [];
  const client = {
    from(table: string) {
      calls.push({ table, method: "from", args: [table] });
      const result = results[table] ?? { data: [], error: null };
      const chain: unknown = new Proxy(
        {},
        {
          get(_target, property) {
            if (property === "then") {
              return (resolve: (value: FakeResult) => unknown) =>
                resolve(result);
            }
            return (...args: unknown[]) => {
              calls.push({ table, method: String(property), args });
              return chain;
            };
          },
        },
      );
      return chain;
    },
  };
  return { client: client as unknown as SupabaseClient, calls };
}
