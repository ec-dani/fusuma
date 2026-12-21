// Muestra de TP-01 CA-3: getSession con encadenado opcional (SEC-06).
declare const auth: { getSession(): Promise<unknown> } | undefined;

export function readSession() {
  return auth?.getSession();
}
