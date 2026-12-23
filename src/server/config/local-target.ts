// Destino local de la base de datos (T5-06, DM-11, SEC-18). Función pura, sin `server-only` ni
// `next/*`: la usan los scripts. La lista es cerrada y se compara el host exacto, sin subcadenas.
const LOCAL_HOSTS: ReadonlySet<string> = new Set([
  "localhost",
  "127.0.0.1",
  "[::1]",
]);

/** `true` solo si la URL es http o https y su host es exactamente `localhost`, `127.0.0.1` o `[::1]`. */
export function isLocalSupabaseUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return false;
    }
    return LOCAL_HOSTS.has(parsed.hostname);
  } catch {
    return false;
  }
}
