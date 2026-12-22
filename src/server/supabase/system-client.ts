/**
 * Cliente de sistema con la clave secreta, que salta RLS (AD-05, SEC-07). Solo para
 * importar, aplicar una clasificación o registrar un fallo, y siempre después de
 * `requireAdmin`. No guarda ni refresca sesión.
 */
import "server-only";

import { createClient } from "@supabase/supabase-js";

import { getConfig } from "@/server/config";

export function createSystemClient() {
  const { url, secretKey } = getConfig().supabase;
  return createClient(url, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
