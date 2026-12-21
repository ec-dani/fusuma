// Muestra de TP-01 CA-3: getSession desestructurado con alias (SEC-06).
declare const supabase: { auth: { getSession(): Promise<unknown> } };

export function readSession() {
  const { getSession: readSessionCookie } = supabase.auth;
  return readSessionCookie();
}
