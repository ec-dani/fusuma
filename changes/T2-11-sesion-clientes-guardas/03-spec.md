# Especificación · T2-11 · Clientes de Supabase y guardas de sesión (con T2-13 y T2-12)

> Fase 3. Qué debe cumplir el cambio, de forma verificable. Cita las especificaciones de `docs/` por id; no las copies. Lo aprobado es este fichero, el plan y los documentos de §7, con sus hashes.

## 1. Objetivo

Que el servidor sepa quién es el usuario y qué rol tiene, sin fiarse del navegador, y que las rutas protegidas lleven a `/login` sin sesión. Un solo cambio agrupa tres tareas del backlog, con una tarea P por cada una (como DM-10): **T2-11** (cliente de usuario con cookies, cliente de sistema `server-only` y las guardas `requireUser` y `requireAdmin`), **T2-13** (Server Actions `signIn` y `signOut`) y **T2-12** (`proxy.ts`). Contexto en `01-discovery.md`; impacto en `02-impact.md`.

## 2. Requisitos

| Id | Requisito | Existente, nuevo o modificado | Dónde se define |
| --- | --- | --- | --- |
| RF-27 | Inicio de sesión con email y contraseña | Existente (no cambia) | FUNCTIONAL_REQUIREMENTS |
| RF-28 | Permisos en servidor y base de datos | Existente (no cambia) | FUNCTIONAL_REQUIREMENTS |
| RF-39 | Destino por rol y redirección a `/login` | Existente (no cambia) | FUNCTIONAL_REQUIREMENTS |
| SEC-06 | `getClaims` y rol de `profiles` | Existente (crítico) | SECURITY_SPEC §10 |
| SEC-07 | Clave secreta solo tras comprobar al administrador | Existente (crítico) | SECURITY_SPEC §10 |
| SEC-14 | Errores genéricos, el login no revela si el usuario existe | Existente | SECURITY_SPEC §10 |
| SEC-19 | Cierre de sesión efectivo | Existente | SECURITY_SPEC §10 |

## 3. Criterios de aceptación

Las pruebas unitarias usan dobles de `@supabase/ssr` y `@supabase/supabase-js` y de `next/headers` y `next/navigation`; TP-12 usa la pila local real con el arnés de T2-08. Los E2E de AT-30 y AT-33 (necesitan las pantallas) los cierran T6-02 y T6-03.

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado el cliente de usuario, cuando se crea, entonces usa la URL y la clave publicable de `getConfig().supabase` y las cookies de la petición, nunca la clave secreta; un `setAll` que lanza al escribir cookies (Server Component) se ignora solo en esa escritura y no altera lo que devuelve `getClaims`. Dado el cliente de sistema, entonces usa la clave secreta, no guarda sesión ni la refresca, y el fuente de su módulo importa `server-only` (se comprueba leyendo el fichero, no cargándolo). | TP-10 | U |
| CA-2 | Dado `requireUser()` sin sesión (sin claims, con error de `getClaims`, sin `sub`, o con un `role` de claims distinto de `authenticated`, p. ej. un JWT `anon` con firma válida), cuando se invoca, entonces devuelve `forbidden` sin consultar `profiles`; la identidad sale de `getClaims()` y `getSession()` no se usa en servidor (lo vigila la regla de lint de T1-03). | TP-10, TP-01 | U |
| CA-3 | Dado un usuario con sesión, cuando se invoca `requireUser()`, entonces consulta `profiles` filtrando por `id` igual al `sub` de los claims (la política de lectura deja ver todos los perfiles) y devuelve su id y su `role` (`admin` u `owner`); si el perfil no existe, devuelve un valor de `role` distinto de esos dos, o la consulta falla o lanza una excepción, devuelve `forbidden`. | TP-10 | U |
| CA-4 | Dado un responsable, cuando se invoca `requireAdmin()`, entonces devuelve `forbidden`; dado un administrador, devuelve éxito; y un `user_metadata.role = 'admin'` o `app_metadata` en los claims no concede nada si `profiles.role` no es `admin`. Si `getClaims()` lanza una excepción, devuelve `forbidden`. | TP-10 | U |
| CA-5 | Dada la pila local, cuando un usuario real con `user_metadata.role = 'admin'` pero rol `owner` en `profiles` pasa por la guarda de administrador con su sesión, entonces recibe `forbidden`, y un administrador real recibe éxito. | TP-12 | DB |
| CA-6 | Dada la acción `signIn`, cuando el email no tiene la forma esperada o supera el límite, falta la contraseña, un campo no es texto (p. ej. un fichero en el `FormData`), el usuario no existe o la contraseña es incorrecta, entonces el resultado es siempre el mismo `AuthState` con el mensaje genérico, sin el email ni el motivo; y si la validación falla no se llama a Supabase. | TP-18 | U |
| CA-7 | Dada una sesión iniciada con éxito, cuando `signIn` termina, entonces lee el rol de `profiles` con el id de `data.user.id` y el administrador va a `/admin` y el responsable a `/board`; si el perfil no se puede leer o el rol no es `admin` ni `owner`, la sesión se cierra y el resultado es el mensaje genérico. | TP-18 | U |
| CA-8 | Dada la acción `signOut`, cuando se invoca con el cliente real de `@supabase/ssr`, un almacén de cookies falso y `fetch` sustituido, entonces llama a `auth.signOut()` con el alcance elegido en DA-7, las cookies de sesión quedan borradas del almacén y redirige a `/login`; si la llamada falla, la redirección se produce igualmente (el `redirect()` va fuera del `try/catch`). | TP-18 | U |
| CA-9 | Dado el proxy, cuando llega una petición sin sesión (o con `getClaims` con error o que lanza) a `/`, `/board`, `/admin` o `/tickets/<id>`, entonces responde con una redirección cuyo `Location` es exactamente `/login` del mismo origen, sin parámetros, y con las cookies que haya limpiado el cliente; solo `/login` exacto pasa sin redirección (`/login/`, `/login/x`, `/loginx`, `//login` y `/LOGIN` se tratan como protegidas). | TP-17 | U |
| CA-10 | Dado `config.matcher`, definido como constante literal en `src/proxy.ts`, cuando se evalúa envolviéndolo en `^…$`, entonces excluye `_next/static`, `_next/image`, `favicon.ico` y los ficheros con extensión, e incluye `/`, `/login`, `/board`, `/admin` y `/tickets/<id>`. | TP-17 | U |
| CA-11 | Dado el proxy, cuando atiende una petición con sesión, entonces refresca el token con `getClaims()`, copia a la respuesta las cookies y las cabeceras que entrega `setAll` (`Cache-Control` y relacionadas) y no consulta `profiles` ni llama a `getSession()` (DP-05); sin `SUPABASE_SECRET_KEY` la lectura de configuración lanza y la petición falla con 500, como la aplicación entera (T1-05). | TP-17 | U |

## 4. Decisiones de diseño

| Id | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| DD-1 | Las guardas se parten en un **núcleo** `src/server/supabase/guards.ts`, que recibe el cliente y no importa Next, y dos **envoltorios** `session.ts` (`requireUser()` y `requireAdmin()`, `server-only`, con el cliente de usuario de las cookies). | El núcleo se prueba con dobles y con un cliente real de la pila, sin cookies (CA-4 y CA-5). | Probar solo los envoltorios con cookies simuladas. |
| DD-2 | `signIn` y `signOut` van en `src/server/actions/auth.ts` (`"use server"`, solo exportaciones asíncronas). El texto genérico y el destino por rol viven en `src/domain/auth.ts`, puro. | Un fichero `"use server"` no puede exportar constantes ni funciones síncronas; el dominio es puro y se prueba solo. | Todo en el fichero de la acción. |
| DD-3 | Según DA-3, el proxy deniega por defecto: toda ruta que pasa el `matcher` exige sesión salvo `/login`. `isPublicPath` vive en `src/server/supabase/route-access.ts`, puro, sin `server-only`; `config.matcher` va literal en `src/proxy.ts` porque Next lo analiza estáticamente. | Una ruta nueva nace protegida; olvidarse de añadirla a una lista de protegidas la dejaría pública. | Lista de rutas protegidas. |
| DD-4 | Según DA-5, el proxy lee la URL y la clave publicable con `parseSupabaseConfig(process.env)` de `schema.ts` (regla 9 de ARCHITECTURE §7.1, condicionada a esa decisión). | `index.ts` es `server-only`; se supone que el proxy no puede importarlo (como `instrumentation.ts`) y P8 lo comprueba antes de fijarlo. | `process.env.NEXT_PUBLIC_*` directo, que saltaría la validación. |
| DD-5 | Ningún error de sesión se detalla al exterior: las guardas devuelven `forbidden` ante cualquier fallo, también una excepción (cierran en fallo). No se añade un log nuevo. | SEC-14. | Códigos distintos para «sin sesión» y «sin permiso» (DA-1). |

## 5. Contratos

Usa, sin cambiarlos, C-01 (RLS de `profiles`), C-02 (cliente de pruebas), C-03 (configuración) y C-04 (catálogo de errores). Las firmas de las guardas (`requireUser`, `requireAdmin`) y el tipo `AuthState` de `signIn` son nuevos; los consumirán T3-10 y siguientes, y C-09 los incluirá al congelarse.

## 6. Fuera de alcance

- Pantalla de login y formularios (T6-02) y E2E de AT-30 y AT-33 (T6-02, T6-03).
- Server Actions de negocio (T3-10 y siguientes).
- Prueba de no filtración de la clave secreta en el bundle (T2-14).
- Límite de intentos de inicio de sesión: lo aplica Supabase Auth.
- Redirigir a un usuario con sesión que abre `/login`: lo decidirá la página (T6-02).
- Regla para T5-04 y T5-05: llamar a `requireAdmin()` antes de crear el cliente de sistema; este cambio no puede imponerlo desde `system-client.ts`.

## 7. Documentos de especificación afectados

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |
| `docs/ARCHITECTURE.md` | Borrador v1.5 | pendiente | §7.1: regla 9 y tabla de módulos, con `proxy.ts` leyendo `process.env` solo para `parseSupabaseConfig`. Condicionado a DA-5: si Dani elige la alternativa, se revierte. |

## 8. Decisiones abiertas

> **DA-1.** ¿Qué devuelven las guardas sin sesión o sin rol suficiente? El catálogo de errores (C-04) no tiene «sin sesión». **Propuesta:** un resultado `{ ok: true, session: { userId, role } }` o `{ ok: false, code: "forbidden" }`, con el mismo `forbidden` en los dos casos: el usuario ve el mismo mensaje y no se amplía C-04. Las acciones lo devuelven tal cual y la redirección al login la hace el proxy. Alternativa: lanzar un error o añadir `unauthenticated` al catálogo, lo que obligaría a reabrir C-04.

> **DA-2.** ¿Qué forma tiene `signIn`? **Propuesta:** `signIn(prev: AuthState, formData: FormData): Promise<AuthState>` con `type AuthState = { error: string } | null`, pensada para `useActionState` de T6-02; en éxito llama a `redirect()` y no devuelve. `signOut(): Promise<void>` cierra la sesión y redirige a `/login`. Alternativa: un objeto `{ email, password }` en lugar de `FormData`, más cómodo de probar y menos para formularios nativos.

> **DA-3.** ¿Qué hace el proxy con rutas y con `/`? **Propuesta:** deniega por defecto (DD-3): todo lo que pasa el `matcher` exige sesión salvo `/login`, incluida `/` (la página `/` redirige por rol, DP-05); la redirección a `/login` no lleva parámetro `next`, para no abrir una redirección a destinos ajenos. Alternativa: recordar la ruta de origen con `next=<ruta>` validada contra una lista.

> **DA-4.** ¿Cómo se prueba TP-12? **Propuesta:** contra el núcleo `guards.ts` con un cliente real autenticado del arnés (`clientFor`) y un usuario creado con `user_metadata.role = 'admin'` y rol `owner` en `profiles` (CA-5). No se prueban los envoltorios con cookies reales; los cubren los dobles de CA-1 a CA-4. Alternativa: levantar Next en la prueba DB, que es lento y es el cometido de los E2E.

> **DA-5.** ¿De dónde saca el proxy la configuración de Supabase? **Propuesta:** `parseSupabaseConfig(process.env)` de `schema.ts` (DD-4), con la regla 9 de ARCHITECTURE §7.1 ampliada. Exige también la clave secreta, que ya es obligatoria en toda ejecución real; el build no ejecuta el proxy (TP-15). Alternativa: añadir un `parsePublicSupabaseConfig` a `schema.ts`, que cambiaría el contrato C-03.

> **DA-6.** ¿Un cambio agrupado o tres? **Propuesta:** uno solo, `T2-11`, con tres tareas del backlog (T2-11, T2-13, T2-12), por la orden de Dani del 22/12/2026 y porque las tres son una pieza de seguridad que se revisa mejor junta. `security_review` es `required` (SEC-06 y SEC-07). Alternativa: tres cambios, tres puertas de aprobación y tres PR, con más espera.

> **DA-7.** ¿`signOut` cierra solo la sesión de este navegador o todas las del usuario? **Propuesta:** `scope: "global"` (el valor por defecto de Supabase), que revoca todos los tokens del usuario y hace el cierre efectivo (SEC-19). Alternativa: `local`, que solo borra las cookies y no revoca el token en el servidor.

> **DA-8.** ¿La prueba TP-12 (DB, P4) lleva TDD? **Propuesta:** `TDD: no aplica`, como prueba de caracterización contra la pila real de un comportamiento que P2 ya cubre con RED y dobles (CA-3 y CA-4); P4 la confirma con una sesión real. Alternativa: escribirla antes de P2 con un núcleo ingenuo que lea el rol de los claims, para que falle primero, a costa de reordenar P2 y P4.

> **DA-9.** (Surgida en la implementación, P8.) El proxy redirige a `/login` toda ruta protegida, y `/login` aún no existe (T6-01), así que `/` y las rutas inexistentes pasan a responder 307 y Playwright no daba el servidor por listo. **Propuesta aplicada:** cambio mínimo en lo que ya existía, sin tocar los criterios de T1-04 ni T1-07: `webServer.url` de `playwright.config.ts` pasa a `/favicon.ico` (fuera del `matcher`), `tests/unit/playwright-config.test.ts` ajusta esa URL, y los specs `tests/e2e/test-infra.spec.ts` (TP-20) y `tests/e2e/security-headers.spec.ts` (TP-03) esperan 307 a `/login` con `maxRedirects: 0`, manteniendo las cuatro cabeceras en las redirecciones. La comprobación de HTML de TP-20 vuelve con T6-01 / T2-14. Alternativa: dejar T2-11 sin proxy hasta T6-01, lo que retrasa la protección de rutas.

> **DA-10.** (Revisión de seguridad S1 y revisión de código M3.) El `matcher` de CA-10 excluye cualquier ruta que acabe en `.<extensión>`, así que una ruta como `/board/x.json` o un handler futuro `/api/export.csv` no pasa por el proxy y solo la protegen las guardas de cada página, acción o handler. Hoy no existe ninguna. **Propuesta:** mantener CA-10 tal cual y fijar la regla para T3-10, T5-xx y T6-xx: toda página, acción o handler nuevo llama a `requireUser` o `requireAdmin`. Alternativa: acotar la exclusión a extensiones de estáticos conocidas (`ico`, `png`, `svg`, `jpg`, `webp`, `css`, `js`, `txt`, `woff2`), lo que cambia CA-10 y exige `reopen` y nueva aprobación.
