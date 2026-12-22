# Especificación · T6-01 · Layout autenticado y utilidades de presentación

> Fase 3. Qué debe cumplir el cambio, de forma verificable. Cita las especificaciones de `docs/` por id; no las copies. Lo aprobado es este fichero, el plan y los documentos de §7, con sus hashes.

## 1. Objetivo

Dos tareas del backlog en un cambio agrupado, por decisión del coordinador del proyecto (22/12/2026; dani puede revertirla), con las reglas de DM-10: **T6-01** (layout autenticado y utilidades de presentación) y **T6-02** (pantalla de inicio de sesión). Resultado: quien entra a la aplicación llega a `/login`, inicia sesión y ve su pantalla con una cabecera común (nombre, rol y «Cerrar sesión»), fechas en Europe/Madrid, avisos accesibles y páginas de error en español. Contexto en `01-discovery.md`.

## 2. Requisitos

Este cambio no define requisitos nuevos; implementa y verifica los existentes.

| Id | Requisito | Existente, nuevo o modificado | Dónde se define |
| --- | --- | --- | --- |
| RF-26 | Los cinco usuarios demo pueden entrar | Existente | FUNCTIONAL_REQUIREMENTS |
| RF-27 | Inicio de sesión con email y contraseña, sin registro | Existente | FUNCTIONAL_REQUIREMENTS |
| RF-39 | Redirecciones por sesión y rol | Existente | FUNCTIONAL_REQUIREMENTS |
| RNF-11 | Accesibilidad básica | Existente | FUNCTIONAL_REQUIREMENTS |
| RNF-12 | Español y Europe/Madrid | Existente | FUNCTIONAL_REQUIREMENTS |
| SEC-14 | Errores genéricos; el login no revela si el usuario existe | Existente | SECURITY_SPEC |
| SEC-19 | Cierre de sesión efectivo | Existente | SECURITY_SPEC |

## 3. Criterios de aceptación

Las pruebas de redirecciones, layout y login en nivel U se titulan «AT-30 (parte U)», con el precedente de T2-07 (AT-30 es el escenario E2E; el comportamiento sin sesión de RF-39 también lo cubre AT-33). Los criterios de las fichas T6-01 y T6-02 son los de la tabla: cabecera con nombre, rol y cierre de sesión y `/` por rol (CA-1, CA-2, CA-6, CA-7); fechas en Europe/Madrid probadas en invierno y verano (CA-8, TP-11); aviso accesible y páginas de error y «no encontrado» (CA-9, CA-10); campos etiquetados, operable con teclado y error genérico (CA-4, CA-5); sin ruta de registro y con sesión redirige (CA-3, CA-4); AT-30 en E2E (CA-12, ver DA-1).

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dada una petición sin sesión, o con una sesión sin perfil válido, cuando se pide `/`, entonces redirige a `/login`. | AT-30 (parte U) | U |
| CA-2 | Dada una sesión válida, cuando se pide `/`, entonces un administrador va a `/admin` y un responsable a `/board`. | AT-30 (parte U) | U |
| CA-3 | Dada una sesión válida, cuando se pide `/login`, entonces redirige a la pantalla de su rol; sin sesión, o con una sesión sin perfil válido (sin bucle de redirecciones), muestra el formulario. | AT-30 (parte U) | U |
| CA-4 | Dado el formulario de `/login`, cuando se renderiza, entonces tiene un campo de correo y otro de contraseña con su `label` asociado y el tipo y `autocomplete` correctos, un botón «Entrar» de tipo `submit` dentro del `form` (operable con el teclado); no hay ningún enlace ni texto de registro, y no existe ninguna ruta de registro (`src/app` no tiene carpetas `register`, `signup`, `sign-up` ni `registro`). | AT-30 (parte U) | U |
| CA-5 | Dado un inicio de sesión fallido, cuando el formulario recibe el error de `signIn`, entonces lo muestra en un aviso con `role="alert"` con el texto único de `LOGIN_ERROR_MESSAGE`; mientras el envío está en curso, el botón está deshabilitado. | AT-30 (parte U) | U |
| CA-6 | Dado un usuario con sesión, cuando se renderiza la cabecera, entonces muestra su nombre completo (escapado, nunca como HTML) y la etiqueta de su rol (`USER_ROLE_LABELS`), y un botón «Cerrar sesión» dentro de un formulario cuya acción es `signOut`. | AT-30 (parte U) | U |
| CA-7 | Dado el layout de las pantallas autenticadas (`/board`, `/admin`, `/tickets/*`), cuando no hay sesión, entonces redirige a `/login`; con sesión, muestra la cabecera, un enlace «Saltar al contenido» y el contenido en un `main` con ese identificador. | AT-30 (parte U) | U |
| CA-8 | Dado un instante, cuando se formatea con `formatDateTime` o `formatDate`, entonces usa Europe/Madrid con el cambio de hora: 12:00 UTC de enero se muestra a las 13:00 y 12:00 UTC de julio a las 14:00; los instantes a uno y otro lado de los dos cambios de hora (marzo y octubre de 2026) se muestran con el desfase correcto; un valor no válido devuelve «—». Formato literal: `15/01/2026 13:00` y, solo fecha, `15/01/2026`. | TP-11 | U |
| CA-9 | Dado el componente de aviso, cuando se renderiza, entonces un error usa `role="alert"` y los avisos informativos y de éxito `role="status"`, y cada tipo lleva un prefijo de texto visible («Error», «Aviso», «Hecho») además del color. | TP-11 | U |
| CA-10 | Dadas las páginas de error, cuando se renderizan, entonces `error.tsx` muestra un texto genérico en español y un botón «Reintentar» que llama a `reset`, sin mostrar el mensaje ni el `digest` del error; `not-found.tsx` muestra «Página no encontrada» y un enlace «Volver al inicio» a `/`. | TP-11 | U |
| CA-11 | Dado `getCurrentUser`, cuando hay sesión y perfil legible con rol válido, entonces devuelve `{ userId, fullName, role }`; en cualquier otro caso (sin sesión, error de lectura, sin perfil, rol desconocido, excepción) devuelve `null` sin lanzar; usa el cliente de usuario y nunca el de sistema. | AT-30 (parte U) | U |
| CA-12 | Dados los cinco usuarios demo, cuando inician sesión con las credenciales del README, entonces el administrador llega a `/admin` y cada responsable a `/board`; una contraseña incorrecta muestra un mensaje que no revela si el usuario existe; cerrar sesión devuelve a `/login`. | AT-30 | E2E |

## 4. Decisiones de diseño

| Id | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| DD-1 | Los layouts autenticados son tres ficheros finos, `src/app/board/layout.tsx`, `src/app/admin/layout.tsx` y `src/app/tickets/layout.tsx`, que delegan en un componente `AuthenticatedShell` de `src/components/`. No se mueven carpetas a un grupo de rutas. | Las carpetas `admin/`, `board/` y `tickets/` ya existen con su `.gitkeep` y otros carriles (T6-04, T6-09, T6-12, T6-06) van a añadir ahí sus páginas: mover las carpetas provocaría choques de rutas entre ramas. | Grupo de rutas `src/app/(app)/` con un solo layout. |
| DD-2 | `getCurrentUser()` vive en `src/server/supabase/current-user.ts` (`server-only`): usa `requireUser()` y lee `profiles.full_name` con el cliente de usuario. Devuelve `null` ante cualquier fallo. | Las guardas de T2-11 devuelven id y rol pero no el nombre; la cabecera lo necesita. Un solo módulo para `/`, `/login` y el layout. `requireUser` ya lee `profiles`; la segunda lectura (`full_name`) es deliberada y no debe «optimizarse» saltándose la guarda. | Leer el nombre de los metadatos de Supabase Auth (el rol y el nombre salen de `profiles`, ARCHITECTURE §6). |
| DD-3 | Una sesión sin perfil válido no se cierra desde `/` ni desde el layout (en un render no se pueden escribir cookies): ambos redirigen a `/login`, que muestra el formulario sin redirigir (CA-3). Volver a iniciar sesión sustituye la sesión. | Evita el bucle `/` → `/login` → `/`. `signIn` ya cierra la sesión sin rol válido al intentarlo. | Redirigir `/login` según la sesión sin comprobar el perfil: provoca el bucle. |
| DD-4 | Las fechas se formatean con `Intl.DateTimeFormat` (`es-ES`, `timeZone: "Europe/Madrid"`, 24 horas, `dd/mm/aaaa HH:mm`) en `src/domain/dates.ts`, función pura sin Next. | Sin dependencias nuevas (DP-15); el cambio de hora lo resuelve la base de datos de zonas horarias del motor. | Una librería de fechas. |
| DD-5 | El formulario de login es una vista pura (`LoginFormView`, con `error`, `pending` y `formAction` por props) más un envoltorio de cliente (`LoginForm`, `'use client'`) que usa `useActionState(signIn, null)`. Los nombres de campo son `email` y `password`, los que lee `signIn`. | La vista se prueba sin navegador (CA-4, CA-5) y el estado `'use client'` queda lo más abajo posible. | Un solo componente de cliente con toda la lógica. |
| DD-6 | Los componentes se prueban sin dependencias nuevas: `renderToStaticMarkup` de `react-dom/server` en ficheros `.test.ts` con `createElement`, sin jsdom ni Testing Library. Los títulos empiezan por `AT-30` o `TP-11`, que son los ids de las fichas; no se crean ids nuevos. Técnicas: `<form action={signOut}>` y los `onClick` se comprueban inspeccionando el árbol de elementos (`props.action`, `props.onClick`), no el HTML; los Server Components `async` se llaman con `await` y su resultado se renderiza; `signOut`, `redirect` y `server-only` se doblan con `vi.doMock`, como en `tests/unit/supabase/session.test.ts`. | El proyecto `unit` solo recoge `.test.ts` y DP-15 impide añadir dependencias en este cambio. Evita además chocar con otros cambios que añaden `TP-xx` a TEST_PLAN. | Añadir jsdom y Testing Library en un cambio `deps`. |
| DD-7 | La comprobación de rol de cada pantalla (por ejemplo, que solo el administrador vea `/admin`) la hace la propia página con las guardas, no el layout. El layout solo exige sesión. | Un layout no se vuelve a renderizar al navegar entre páginas hijas, así que no es una barrera fiable (SECURITY_SPEC §3.3, ARCHITECTURE §6). | Un layout de `admin/` con `requireAdmin`. |
| DD-8 | `error.tsx` llama a `retry` cuando Next lo pasa (es lo que recomienda Next 16.5 en `error.md`: vuelve a pedir el contenido) y a `reset` si no existe. CA-10 se cumple en ambos casos y no cambia su texto; lo cubre una prueba por cada vía. | Next 16 pasa `retry` siempre; sin la reserva, CA-10 no tendría prueba directa. |

## 5. Contratos

Usa C-04 (etiquetas de rol, `USER_ROLE_LABELS`) y las guardas y clientes de T2-11, todos congelados en `main`. No crea ni cambia ningún contrato. `signIn` y `signOut` no se modifican.

## 6. Fuera de alcance

- El contenido de `/board`, `/admin`, `/tickets/[id]` y `/admin/tickets/new` (T6-04, T6-06, T6-09, T6-12).
- El arnés E2E, su job de CI y sus utilidades (T6-03).
- `global-error.tsx`, `loading.tsx` de cada pantalla y las pruebas de axe (T7-03, fuera del MVP).
- Cambios en `signIn`, `signOut`, el proxy y las guardas.

## 7. Documentos de especificación afectados

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |
| `docs/ARCHITECTURE.md` | v1.5 | pendiente | §6: pantallas autenticadas (`/` y `/login` por rol, layout con cabecera, sesión sin perfil válido) y §4: `src/components/` con cabecera, aviso y formulario de login |

## 8. Decisiones abiertas

> **DA-1.** ¿Cuándo se escribe y se ejecuta AT-30 en E2E (CA-12), si T6-03 aún no está en `main`? **Propuesta (opción A):** P10 se implementa en este cambio con `playwright.config.ts` y `tests/e2e/` que ya existen (T1-04), y se ejecuta en local contra Supabase local con el seed; el job de CI que lo ejecutará en cada PR lo aporta T6-03 y no es parte de este cambio. P1 a P9 no esperan a nada. Alternativa (opción B): sacar CA-12 a una tarea posterior, lo que incumple la ficha de T6-02.

> **DA-2.** Textos de interfaz propuestos: «Entrar», «Cerrar sesión», «Saltar al contenido», «Algo ha ido mal. Inténtalo de nuevo.» con botón «Reintentar», «Página no encontrada» con enlace «Volver al inicio». **Propuesta:** usar estos. Alternativa: los que indique dani en la aprobación.

La revisión de seguridad es obligatoria (`security_review: required` por tocar `src/server/supabase/**`; SEC-14 y SEC-19): no es una decisión abierta.
