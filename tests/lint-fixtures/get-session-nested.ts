// Muestra de TP-01 CA-3: getSession con desestructuración anidada (SEC-06).
declare const supabase: { auth: { getSession(): Promise<unknown> } };

export function readSession() {
  const {
    auth: { getSession },
  } = supabase;
  return getSession();
}
