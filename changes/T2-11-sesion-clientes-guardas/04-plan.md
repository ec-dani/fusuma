# Plan · T2-11 · Clientes de Supabase y guardas de sesión

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Tras la aprobación se puede ajustar (añadir una tarea, partirla, cambiar sus ficheros) sin reabrir, mientras no cambien los criterios de aceptación; `task start` sincroniza `state.md`. El progreso se registra en `state.md` y `06-tdd-log.md`.

## 1. Estrategia

Se construye de dentro afuera y cada tarea deja el repositorio en verde: primero los dos clientes (P1), luego el núcleo de las guardas (P2) y sus envoltorios (P3), la prueba DB de TP-12 (P4), después las acciones de login (P5 y P6) y por último el proxy (P7 y P8). Las pruebas U usan dobles de `@supabase/ssr`, `@supabase/supabase-js`, `next/headers` y `next/navigation`; la DB (TP-12) usa la pila local con el arnés de T2-08. Antes de escribir código de Next se lee `proxy.md` y la guía de cookies de la versión instalada (R-14). Cada tarea P corresponde a una del backlog: P1 a P4 a T2-11, P5 y P6 a T2-13, P7 y P8 a T2-12.

## 2. Tareas

### P1 · Clientes de usuario y de sistema (T2-11)

- **Depende de:** —
- **Ficheros:** `src/server/supabase/user-client.ts`, `src/server/supabase/system-client.ts`, `tests/unit/supabase/clients.test.ts`
- **Pruebas:** TP-10
- **Comando:** `npm run test:unit -- tests/unit/supabase/clients.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.2
- **Hecho cuando:** los módulos que importan `server-only` o `getConfig` se prueban con `vi.mock("server-only", () => ({}))` y un doble de `getConfig`, como en `tests/unit/config/`; la prueba (RED) exige que `createUserClient()` llame a `createServerClient` con la URL y la clave publicable de `getConfig().supabase` y un adaptador de cookies de `next/headers`, y que `createSystemClient()` use la clave secreta con `persistSession: false` y `autoRefreshToken: false`; que `system-client.ts` importe `server-only` y que el fuente de `system-client.ts` contenga el import de `server-only`, leyendo el fichero (CA-1); un `setAll` que lanza se ignora solo en la escritura de cookies; después los dos módulos (GREEN). Un `setAll` que falla en un Server Component se ignora, como documenta `@supabase/ssr`.

### P2 · Núcleo de las guardas con `getClaims` y `profiles` (T2-11)

- **Depende de:** P1
- **Ficheros:** `src/server/supabase/guards.ts`, `tests/unit/supabase/guards.test.ts`
- **Pruebas:** TP-10, TP-01
- **Comando:** `npm run test:unit -- tests/unit/supabase/guards.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.2
- **Hecho cuando:** con un doble del cliente, en este orden y cada uno con su RED: (1) sin claims, con error de `getClaims`, sin `sub` o con `role` de claims distinto de `authenticated` → `forbidden` sin consultar `profiles` (CA-2); (2) con sesión, consulta `profiles` filtrando por `id` igual al `sub`, devuelve `userId` y el rol, y `forbidden` si el perfil no existe, el rol no es `admin` ni `owner`, o la consulta falla o lanza (CA-3); (3) `requireAdmin` rechaza al responsable, acepta al administrador, no se deja engañar por `user_metadata.role = 'admin'` ni por `app_metadata`, y una excepción de `getClaims` da `forbidden` (CA-4). Cada punto con su caso que debe fallar y mutado una a una. El módulo no importa Next. La ausencia de `getSession` la vigila la regla de lint de T1-03 (TP-01), que se comprueba con `npm run lint`.

### P3 · Envoltorios `requireUser` y `requireAdmin` (T2-11)

- **Depende de:** P2
- **Ficheros:** `src/server/supabase/session.ts`, `tests/unit/supabase/session.test.ts`
- **Pruebas:** TP-10
- **Comando:** `npm run test:unit -- tests/unit/supabase/session.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.2
- **Hecho cuando:** `session.ts` (`server-only`) crea el cliente de usuario con las cookies y delega en el núcleo; la prueba comprueba, con doble de `createUserClient`, que sin sesión devuelve `forbidden`, que un responsable es rechazado por `requireAdmin` y que no se crea el cliente de sistema (CA-2, CA-4).

### P4 · Prueba DB de que `user_metadata` no concede nada (T2-11)

- **Depende de:** P2
- **Ficheros:** `tests/db/security/tp-12-admin-guard.test.ts`
- **Pruebas:** TP-12
- **Comando:** `npm run test:db -- tests/db/security/tp-12-admin-guard.test.ts`
- **TDD:** no aplica: prueba de caracterización contra la pila real de un comportamiento que P2 ya cubre con RED y dobles (DA-8)
- **DoD:** §2, §3.2
- **Hecho cuando:** con la pila local, un usuario creado con `user_metadata.role = 'admin'` y rol `owner` en `profiles` recibe `forbidden` del núcleo de la guarda con su propio cliente autenticado, y un administrador real recibe éxito (CA-5). El usuario se crea con `secretClient().auth.admin.createUser({ user_metadata })` y una fila de `profiles` (`full_name` entre 1 y 120), inicia sesión con `signInWithPassword` y se borra en `afterAll`, también si la prueba falla; sin tocar C-02. Se ejecuta con el candado `.worktrees/.db-lock`.

### P5 · Dominio del acceso: mensaje genérico y destino por rol (T2-13)

- **Depende de:** —
- **Ficheros:** `src/domain/auth.ts`, `tests/unit/domain/auth.test.ts`
- **Pruebas:** TP-18
- **Comando:** `npm run test:unit -- tests/unit/domain/auth.test.ts`
- **TDD:** obligatorio
- **DoD:** §2
- **Hecho cuando:** `LOGIN_ERROR_MESSAGE` es un texto único, sin el email ni el motivo, y `destinationForRole` devuelve `/admin` para `admin` y `/board` para `owner` (CA-6, CA-7). El módulo es puro y no importa Next.

### P6 · Server Actions `signIn` y `signOut` (T2-13)

- **Depende de:** P3, P5
- **Ficheros:** `src/server/actions/auth.ts`, `tests/unit/actions/auth.test.ts`
- **Pruebas:** TP-18
- **Comando:** `npm run test:unit -- tests/unit/actions/auth.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.2
- **Hecho cuando:** con dobles del cliente y de `redirect`: email inválido o demasiado largo, contraseña vacía, un campo que no es texto, usuario inexistente y contraseña incorrecta devuelven exactamente el mismo `AuthState`, y con entrada inválida no se llama a Supabase (CA-6); un inicio correcto lee el rol de `profiles` con `data.user.id` y redirige a `/admin` o `/board`, y si el perfil no se puede leer o su rol no es `admin` ni `owner` cierra la sesión y devuelve el mensaje genérico (CA-7); `signOut`, con el `createServerClient` real, un almacén de cookies falso y `fetch` sustituido, borra las cookies de sesión, usa el alcance de DA-7 y redirige a `/login` fuera del `try/catch`, también si la llamada falla (CA-8). El fichero solo exporta funciones asíncronas.

### P7 · Acceso por ruta y `matcher` del proxy (T2-12)

- **Depende de:** —
- **Ficheros:** `src/server/supabase/route-access.ts`, `tests/unit/proxy/route-access.test.ts`
- **Pruebas:** TP-17
- **Comando:** `npm run test:unit -- tests/unit/proxy/route-access.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.2
- **Hecho cuando:** `isPublicPath` acepta solo `/login` exacto y rechaza `/login/`, `/login/x`, `/loginx`, `//login`, `/LOGIN` y `/login?next=x` como ruta con parámetros (CA-9). El módulo es puro, sin `server-only`.

### P8 · `proxy.ts`: refresco de sesión y redirección (T2-12)

- **Depende de:** P7
- **Ficheros:** `src/proxy.ts`, `tests/unit/proxy/proxy.test.ts`
- **Pruebas:** TP-17
- **Comando:** `npm run test:unit -- tests/unit/proxy/proxy.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.2
- **Hecho cuando:** con doble de `@supabase/ssr`: sin sesión, o con `getClaims` con error o que lanza, redirige a `/login` (`Location` exacto, mismo origen) en `/`, `/board`, `/admin` y `/tickets/x`, conserva en la redirección las cookies que limpie el cliente y deja pasar `/login` (CA-9); `config = { matcher: ["<literal>"] }` va literal en `src/proxy.ts`, y la prueba lo importa y lo evalúa envuelto en `^…$` (CA-10); con sesión llama a `getClaims()`, copia cookies y cabeceras de `setAll` a la respuesta y no consulta `profiles` ni llama a `getSession` (CA-11); antes de fijar DD-4 se comprueba si el proxy puede importar `getConfig` (si no, `parseSupabaseConfig(process.env)`); lee la configuración con `parseSupabaseConfig(process.env)` (DD-4). Después de la implementación, `npm run build` sigue en verde sin variables de entorno.


### P9 · Ajustes que descubrió la verificación (T2-11)

- **Depende de:** P8
- **Ficheros:** `tests/unit/actions/auth.test.ts`, `tests/unit/proxy/proxy.test.ts`, `tests/unit/supabase/clients.test.ts`, `playwright.config.ts`, `tests/unit/playwright-config.test.ts`, `tests/e2e/test-infra.spec.ts`, `tests/e2e/security-headers.spec.ts`
- **Pruebas:** TP-10, TP-17, TP-18
- **Comando:** `npm run test:unit -- tests/unit/actions tests/unit/proxy tests/unit/supabase`
- **TDD:** no aplica: ajustes de datos de prueba y de la configuración E2E que detectaron `verify` (REV-04 en `test:db` y el arranque de Playwright); no cambian comportamiento de producción
- **DoD:** §2, §3.2
- **Hecho cuando:** los valores ficticios de las claves en los tests de P1, P6 y P8 no coinciden con el patrón de REV-04 (`sb_publishable_test123`, como el resto del repositorio); `webServer.url` de Playwright apunta a `/favicon.ico` y los specs TP-20 y TP-03 esperan 307 a `/login` con `maxRedirects: 0` (DA-9); `verify T2-11` en verde.

### P10 · Hallazgos de la revisión (T2-11)

- **Depende de:** P9
- **Ficheros:** `src/proxy.ts`, `src/server/supabase/guards.ts`, `src/server/supabase/session.ts`, `src/server/actions/auth.ts`, `tests/unit/proxy/proxy.test.ts`, `tests/unit/supabase/clients.test.ts`, `tests/unit/supabase/guards.test.ts`, `tests/e2e/security-headers.spec.ts`
- **Pruebas:** TP-17, TP-10, TP-03
- **Comando:** `npm run test:unit -- tests/unit/proxy tests/unit/supabase`
- **TDD:** obligatorio (el RED es la prueba de que el proxy no acepta un token cuyo `role` no es `authenticated`)
- **DoD:** §2, §3.2
- **Hecho cuando:** el proxy exige `role === "authenticated"` además de un `sub` no vacío (alineado con CA-2); `GuardRole` es `UserRole` de `@/domain/enums` y el resultado `forbidden` es una única constante congelada que reutiliza `session.ts`; `signIn` valida el correo con `z.email()`; la prueba del `setAll` que lanza comprueba que `getClaims` sigue devolviendo los mismos claims; TP-03 recupera una comprobación de las cuatro cabeceras en un 404 que no pasa por el proxy (`/ruta-que-no-existe.txt`); `verify T2-11` en verde.

## 3. Orden y paralelismo

P1 → P2 → P3 → P4 → P5 → P6 → P7 → P8 → P9 → P10. Sin paralelismo: una tarea en curso a la vez y P6 necesita P3 y P5. P4 usa la base local: se ejecuta con el candado.

## 4. Riesgos del plan

- `@supabase/ssr` 0.12.7 o Next 16 se comportan distinto a lo documentado (cookies en el proxy, `getClaims` en cada petición): se comprueba contra la guía de la versión instalada y se ajusta el doble; no se inventa una API.
- `parseSupabaseConfig(process.env)` en el proxy falla o es lento: se anota y se pide decisión a Dani (DA-5).
- `getClaims()` en cada petición suma latencia: se asume (ARCHITECTURE §6); si se mide un problema, es trabajo nuevo.
- El candado de la base está ocupado por otro carril durante P4 y `verify`: se espera y se avisa si pasa de 30 minutos.
- Un doble permisivo en los tests de seguridad: cada comprobación de seguridad se prueba también con el caso que debe fallar y se muta una a una.

## 5. Definition of Done aplicable

§2, más de §3.2 solo lo que aplica: la sesión antes que nada y los errores genéricos (TP-10, TP-18). T2-11 y T2-12 no tienen sección propia en §3; «primero la sesión y después Zod» no rige en `signIn`, que valida la entrada porque aún no hay sesión. La fusión espera a `quality`, `db`, `harness-consistency` y `harness-ready` en verde, y a las revisiones `code-reviewer` y `security-reviewer`.

## 6. Revisión previa

Pendiente: se pasa `spec-reviewer` antes de solicitar la aprobación.
