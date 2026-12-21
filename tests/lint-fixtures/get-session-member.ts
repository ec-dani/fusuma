// Muestra de TP-01 CA-3: acceso directo a getSession (SEC-06).
declare const auth: { getSession(): Promise<unknown> };
declare const supabase: { auth: { getSession(): Promise<unknown> } };

export async function readSession() {
  await auth.getSession();
  return supabase.auth.getSession();
}
