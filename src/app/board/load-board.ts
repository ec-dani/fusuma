/**
 * Carga de `/board` (CA-1, CA-12): comprueba el rol antes de leer. El tablero es del
 * responsable (DA-3 de T3-09): el administrador va a `/admin` sin que se llame a `getBoard`,
 * y cualquier otro caso (sin sesión, perfil ilegible, rol desconocido) a `/login`. Las
 * dependencias llegan inyectadas; `page.tsx` las cablea. Una `ReadError` no se captura:
 * llega al límite de error de T6-01 (SEC-14).
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import type { UserRole } from "../../domain/enums";
import type { BoardColumn } from "../../server/tickets/read/types";

export type BoardDeps = {
  getCurrentUser: () => Promise<{ role: UserRole } | null>;
  createClient: () => Promise<SupabaseClient>;
  getBoard: (client: SupabaseClient) => Promise<BoardColumn[]>;
  /** `redirect` de Next: lanza, no devuelve. */
  redirect: (path: string) => never;
};

export async function loadBoard(deps: BoardDeps): Promise<BoardColumn[]> {
  const user = await deps.getCurrentUser();
  if (user?.role === "admin") return deps.redirect("/admin");
  if (user?.role !== "owner") return deps.redirect("/login");
  return deps.getBoard(await deps.createClient());
}
