// Muestra de TP-01 CA-3: getSession desestructurado de auth (SEC-06).
declare const supabase: { auth: { getSession(): Promise<unknown> } };

export function readSession() {
  const { getSession } = supabase.auth;
  return getSession();
}
