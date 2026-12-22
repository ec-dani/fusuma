/**
 * Qué rutas se pueden ver sin sesión (SEC-06, DP-05). Deniega por defecto: solo `/login`, y con
 * comparación exacta, así que `/login/`, `/login/x`, `/loginx`, `//login` o `/LOGIN` son
 * protegidas. Puro: sin Next ni `server-only`, para probarlo sin cookies.
 */
const PUBLIC_PATHS: ReadonlySet<string> = new Set(["/login"]);

export function isPublicPath(pathname: string): boolean {
  return PUBLIC_PATHS.has(pathname);
}
