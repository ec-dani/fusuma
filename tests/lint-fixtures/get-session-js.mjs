// Muestra de TP-01 CA-3: getSession en un fichero JavaScript de src/ (SEC-06).
export function readSession(supabase) {
  return supabase.auth.getSession();
}
