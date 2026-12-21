// Muestra de TP-01 CA-3: getClaims verifica la firma del token (SEC-06). No debe dar ningún error.
declare const supabase: { auth: { getClaims(): Promise<unknown> } };

export function readClaims() {
  return supabase.auth.getClaims();
}
