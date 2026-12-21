// Muestra de TP-01 CA-3: acceso computado a getSession (SEC-06).
declare const supabase: { auth: { getSession(): Promise<unknown> } };

export function readSession() {
  return supabase.auth["getSession"]();
}
