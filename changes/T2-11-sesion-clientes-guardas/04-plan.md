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
- **Hecho cuando:** la prueba (RED) exige que `createUserClient()` llame a `createServerClient` con la URL y la clave publicable de `getConfig().supabase` y un adaptador de cookies de `next/headers`, y que `createSystemClient()` use la clave secreta con `persistSession: false` y `autoRefreshToken: false`; que `system-client.ts` importe `server-only` y ninguno de los dos use la clave secreta en el cliente de usuario (CA-1); después los dos módulos (GREEN). Un `setAll` que falla en un Server Component se ignora, como documenta `@supabase/ssr`.

### P2 · Núcleo de las guardas con `getClaims` y `profiles` (T2-11)

- **Depende de:** P1
- **Ficheros:** `src/server/supabase/guards.ts`, `tests/unit/supabase/guards.test.ts`
- **Pruebas:** TP-10
- **Comando:** `npm run test:unit -- tests/unit/supabase/guards.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.2
- **Hecho cuando:** con un doble del cliente, en este orden y cada uno con su RED: (1) sin claims o con error de `getClaims` → `forbidden` sin consultar `profiles` y sin llamar a `getSession` (CA-2); (2) con sesión, devuelve `userId` y el rol de `profiles`, y `forbidden` si el perfil no existe o la lectura falla (CA-3); (3) `requireAdmin` rechaza al responsable, acepta al administrador y no se deja engañar por `user_metadata.role = 'admin'` en los claims (CA-4). El módulo no importa Next.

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
- **TDD:** obligatorio
- **DoD:** §2, §3.2
- **Hecho cuando:** con la pila local, un usuario creado con `user_metadata.role = 'admin'` y rol `owner` en `profiles` recibe `forbidden` del núcleo de la guarda con su propio cliente autenticado, y un administrador real recibe éxito (CA-5). Se ejecuta con el candado `.worktrees/.db-lock`. La prueba limpia el usuario que crea.

### P5 · Dominio del acceso: mensaje genérico y destino por rol (T2-13)

- **Depende de:** —
- **Ficheros:** `src/domain/auth.ts`, `tests/unit/domain/auth.test.ts`
- **Pruebas:** TP-18
- **Comando:** `npm run test:unit -- tests/unit/domain/auth.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** `LOGIN_ERROR_MESSAGE` es un texto único, sin el email ni el motivo, y `destinationForRole` devuelve `/admin` para `admin` y `/board` para `owner` (CA-6, CA-7). El módulo es puro y no importa Next.

### P6 · Server Actions `signIn` y `signOut` (T2-13)

- **Depende de:** P3, P5
- **Ficheros:** `src/server/actions/auth.ts`, `tests/unit/actions/auth.test.ts`
- **Pruebas:** TP-18
- **Comando:** `npm run test:unit -- tests/unit/actions/auth.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.2
- **Hecho cuando:** con dobles del cliente y de `redirect`: email inválido, contraseña vacía, usuario inexistente y contraseña incorrecta devuelven exactamente el mismo `AuthState` (CA-6); un inicio correcto lee el rol de `profiles` y redirige a `/admin` o `/board`, y si el perfil no se puede leer cierra la sesión y devuelve el mensaje genérico (CA-7); `signOut` llama a `auth.signOut()` y redirige a `/login`, también si falla (CA-8). El fichero solo exporta funciones asíncronas.

### P7 · Acceso por ruta y `matcher` del proxy (T2-12)

- **Depende de:** —
- **Ficheros:** `src/server/supabase/route-access.ts`, `tests/unit/proxy/route-access.test.ts`
- **Pruebas:** TP-17
- **Comando:** `npm run test:unit -- tests/unit/proxy/route-access.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.2
- **Hecho cuando:** `isPublicPath` solo acepta `/login`, y la expresión del `matcher` excluye `_next/static`, `_next/image`, `favicon.ico` y los ficheros con extensión e incluye `/`, `/login`, `/board`, `/admin` y `/tickets/<id>` (CA-9, CA-10). El módulo es puro, sin `server-only`.

### P8 · `proxy.ts`: refresco de sesión y redirección (T2-12)

- **Depende de:** P7
- **Ficheros:** `src/proxy.ts`, `tests/unit/proxy/proxy.test.ts`
- **Pruebas:** TP-17
- **Comando:** `npm run test:unit -- tests/unit/proxy/proxy.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.2
- **Hecho cuando:** con doble de `@supabase/ssr`: sin sesión redirige a `/login` en `/`, `/board`, `/admin` y `/tickets/x` y deja pasar `/login` (CA-9); con sesión llama a `getClaims()`, copia las cookies actualizadas a la respuesta y no consulta `profiles` ni llama a `getSession` (CA-11); lee la configuración con `parseSupabaseConfig(process.env)` (DD-4). Después de la implementación, `npm run build` sigue en verde sin variables de entorno.


## 3. Orden y paralelismo

P1 → P2 → P3 → P4 → P5 → P6 → P7 → P8. Sin paralelismo: una tarea en curso a la vez y P6 necesita P3 y P5. P4 usa la base local: se ejecuta con el candado.

## 4. Riesgos del plan

- `@supabase/ssr` 0.12.7 o Next 16 se comportan distinto a lo documentado (cookies en el proxy, `getClaims` en cada petición): se comprueba contra la guía de la versión instalada y se ajusta el doble; no se inventa una API.
- `parseSupabaseConfig(process.env)` en el proxy falla o es lento: se anota y se pide decisión a Dani (DA-5).
- `getClaims()` en cada petición suma latencia: se asume (ARCHITECTURE §6); si se mide un problema, es trabajo nuevo.
- El candado de la base está ocupado por otro carril durante P4 y `verify`: se espera y se avisa si pasa de 30 minutos.
- Un doble permisivo en los tests de seguridad: cada comprobación de seguridad se prueba también con el caso que debe fallar y se muta una a una.

## 5. Definition of Done aplicable

§2 y §3.2 (Server Actions: primero la sesión, después Zod y después el resto; errores genéricos; TP-10), más §3.3 para el dominio de P5. La fusión espera a `quality`, `db`, `harness-consistency` y `harness-ready` en verde, y a las revisiones `code-reviewer` y `security-reviewer`.

## 6. Revisión previa

Pendiente: se pasa `spec-reviewer` antes de solicitar la aprobación.
