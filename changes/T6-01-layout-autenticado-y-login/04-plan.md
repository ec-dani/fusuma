# Plan · T6-01 · Layout autenticado y utilidades de presentación

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Tras la aprobación se puede ajustar (añadir una tarea, partirla, cambiar sus ficheros) sin reabrir, mientras no cambien los criterios de aceptación; `task start` sincroniza el plan con `state.md`.

## 1. Estrategia

Cambio agrupado de T6-01 y T6-02 (DM-10). Todo el comportamiento se prueba en nivel U con Vitest, sin dependencias nuevas (DD-6): lo puro (`formatDateTime`), lo de servidor con dobles (`getCurrentUser`, `redirect`) y los componentes con `renderToStaticMarkup`. Los componentes se parten en una vista pura y un envoltorio mínimo con estado para poder probarlos (DD-5). Las técnicas de prueba de componentes están en DD-6 de la especificación. Orden: primero las piezas sin dependencias (P1 a P3), después los componentes y las páginas que las usan (P4 a P9) y, al final, AT-30 en E2E (P10), que se escribe y ejecuta en local; el job de CI lo aporta T6-03 (DA-1).

## 2. Tareas

### P1 · Formato de fechas en Europe/Madrid

- **Depende de:** —
- **Ficheros:** `src/domain/dates.ts`, `tests/unit/domain/dates.test.ts`
- **Pruebas:** TP-11 (CA-8)
- **Comando:** `npm run test:unit -- tests/unit/domain/dates.test.ts`
- **TDD:** obligatorio
- **DoD:** §2
- **Hecho cuando:** RED: «TP-11 formatDateTime muestra 12:00 UTC de enero como 13:00 y de julio como 14:00», «TP-11 los instantes a uno y otro lado de los cambios de hora de marzo y octubre de 2026 tienen el desfase correcto», «TP-11 un valor no válido devuelve —»; GREEN con `Intl.DateTimeFormat` (DD-4); `formatDate` solo fecha.

### P2 · Componente de aviso

- **Depende de:** P1
- **Ficheros:** `src/components/notice.tsx`, `tests/unit/components/notice.test.ts`
- **Pruebas:** TP-11 (CA-9)
- **Comando:** `npm run test:unit -- tests/unit/components/notice.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.4
- **Hecho cuando:** RED: «TP-11 un aviso de error usa role alert y los demás role status», «TP-11 cada tipo lleva su prefijo de texto visible». Primer paso de P2: una prueba mínima que importa un `.tsx` y lo renderiza, para confirmar que Vitest lo compila (DD-6) antes de escribir el aviso; si no compilara, todos los componentes pasan a `createElement` sin JSX, con extensión `.ts`, sin tocar la configuración de Vitest (es de L3), y se anota con `note`.

### P3 · `getCurrentUser`

- **Depende de:** —
- **Ficheros:** `src/server/supabase/current-user.ts`, `tests/unit/supabase/current-user.test.ts`
- **Pruebas:** AT-30 parte U (CA-11)
- **Comando:** `npm run test:unit -- tests/unit/supabase/current-user.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.2
- **Hecho cuando:** RED: «AT-30 getCurrentUser devuelve id, nombre y rol con sesión y perfil válidos», «AT-30 getCurrentUser devuelve null sin sesión, con error de lectura, sin perfil, con rol desconocido o ante una excepción», «AT-30 getCurrentUser no importa el cliente de sistema»; dobles de `requireUser` y `createUserClient`.

### P4 · Formulario de login

- **Depende de:** P2
- **Ficheros:** `src/components/login-form.tsx`, `tests/unit/components/login-form.test.ts`
- **Pruebas:** AT-30 parte U (CA-4, CA-5)
- **Comando:** `npm run test:unit -- tests/unit/components/login-form.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.4
- **Hecho cuando:** RED: «AT-30 el formulario tiene correo y contraseña con label asociado, tipo y autocomplete correctos, y botón Entrar», «AT-30 el formulario no tiene enlace ni texto de registro», «AT-30 no existe ninguna ruta de registro en src/app», «AT-30 el error se muestra con role alert y el texto único de login», «AT-30 con el envío en curso el botón está deshabilitado»; `LoginFormView` pura y `LoginForm` de cliente con `useActionState(signIn, null)` (DD-5).

### P5 · Página `/`

- **Depende de:** P3
- **Ficheros:** `src/app/page.tsx`, `tests/unit/app/home-page.test.ts`
- **Pruebas:** AT-30 parte U (CA-1, CA-2)
- **Comando:** `npm run test:unit -- tests/unit/app/home-page.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.4
- **Hecho cuando:** RED: «AT-30 / sin sesión redirige a /login», «AT-30 / con un perfil no válido redirige a /login», «AT-30 / lleva al administrador a /admin y al responsable a /board»; dobles de `getCurrentUser` y `redirect` (que lanza); sustituye la página provisional del esqueleto.

### P6 · Página `/login`

- **Depende de:** P3, P4
- **Ficheros:** `src/app/login/page.tsx`, `tests/unit/app/login-page.test.ts`
- **Pruebas:** AT-30 parte U (CA-3)
- **Comando:** `npm run test:unit -- tests/unit/app/login-page.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.4
- **Hecho cuando:** RED: «AT-30 /login con sesión válida redirige a la pantalla del rol», «AT-30 /login sin sesión muestra el formulario», «AT-30 /login con sesión sin perfil válido muestra el formulario sin redirigir» (DD-3).

### P7 · Cabecera

- **Depende de:** P2, P3
- **Ficheros:** `src/components/app-header.tsx`, `tests/unit/components/app-header.test.ts`
- **Pruebas:** AT-30 parte U (CA-6)
- **Comando:** `npm run test:unit -- tests/unit/components/app-header.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.4
- **Hecho cuando:** RED: «AT-30 la cabecera muestra el nombre y la etiqueta del rol», «AT-30 un nombre con HTML se muestra como texto escapado», «AT-30 Cerrar sesión es un botón dentro de un formulario cuya acción es signOut».

### P8 · Estructura de las pantallas autenticadas

- **Depende de:** P3, P7
- **Ficheros:** `src/components/authenticated-shell.tsx`, `src/app/board/layout.tsx`, `src/app/admin/layout.tsx`, `src/app/tickets/layout.tsx`, `tests/unit/components/authenticated-shell.test.ts`
- **Pruebas:** AT-30 parte U (CA-7)
- **Comando:** `npm run test:unit -- tests/unit/components/authenticated-shell.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.4
- **Hecho cuando:** RED: «AT-30 el shell sin sesión redirige a /login», «AT-30 el shell con sesión muestra la cabecera, el enlace Saltar al contenido y el contenido en main con ese id», «AT-30 los tres layouts delegan en el shell» (DD-1, DD-7).

### P9 · Páginas de error y de «no encontrado»

- **Depende de:** P2
- **Ficheros:** `src/app/error.tsx`, `src/app/not-found.tsx`, `tests/unit/app/error-pages.test.ts`
- **Pruebas:** TP-11 (CA-10)
- **Comando:** `npm run test:unit -- tests/unit/app/error-pages.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.4
- **Hecho cuando:** RED: «TP-11 error muestra un texto genérico y un botón Reintentar que llama a reset», «TP-11 error no muestra el mensaje ni el digest del error», «TP-11 not-found muestra Página no encontrada y un enlace Volver al inicio a /».

### P10 · AT-30 en E2E

- **Depende de:** P5, P6, P8
- **Ficheros:** `tests/e2e-db/login.spec.ts`, `src/app/board/page.tsx` y `src/app/admin/page.tsx` (marcadores mínimos: sin página, `/board` y `/admin` dan 404 sin cabecera y AT-30 no puede cerrar sesión; T6-04 y la pantalla de administración los sustituyen) (el arnés de T6-03, ya en `main`, vive en `tests/e2e-db/`; así AT-30 corre en el job `e2e` de la CI sin un cambio posterior)
- **Pruebas:** AT-30 (CA-12)
- **Comando:** `npm run test:e2e:db -- tests/e2e-db/login.spec.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.4
- **Hecho cuando:** Se ejecuta con la pila local de Supabase (el arnés siembra los usuarios demo y reinicia datos) y corre también en el job `e2e` de T6-03, ya fusionado (DA-1 queda superada). RED: «AT-30 los cinco usuarios inician sesión y llegan a su pantalla», «AT-30 una contraseña incorrecta muestra el mismo mensaje para un usuario inexistente», «AT-30 cerrar sesión devuelve a /login». Puede pasar de entrada porque las tareas anteriores ya cumplen el comportamiento; entonces se anota como regresión con `note`.

## 3. Orden y paralelismo

P1, P2 y P3 no dependen entre sí; P4 a P9 siguen las dependencias de cada tarea; P10 espera a T6-03. Una sola tarea en curso por cambio, en el orden P1 a P10. Los ficheros de `src/app/board/`, `admin/` y `tickets/` solo reciben su `layout.tsx` (otros carriles añaden ahí sus páginas).

## 4. Riesgos del plan

- **Vitest no compila `.tsx` o los componentes:** se detecta en el RED de P2. Mitigación: componentes con `createElement` y nota; la configuración de Vitest no se toca (es de L3).
- **Next 16 distinto del esperado (R-14):** se lee `node_modules/next/dist/docs/` antes de P5, P6, P8 y P9 (`redirect`, `layout`, `error.tsx`, `useActionState`).
- **Doble de `redirect` que no refleje a Next:** `redirect` lanza `NEXT_REDIRECT`; el doble lanza un centinela y el E2E de P10 lo comprueba de verdad.
- **E2E sin el job de CI de T6-03:** P10 se verifica en local; hasta que T6-03 se fusione, AT-30 no corre en CI. Se anota en `07-verification.md`.
- **Hallazgo de revisión:** se añade una tarea al plan sin reabrir, según las reglas.

## 5. Definition of Done aplicable

DEFINITION_OF_DONE §2 (común) y §3.4 (interfaz): español, Europe/Madrid, teclado y etiquetas, estados de error previstos, sin `dangerouslySetInnerHTML`, botón deshabilitado en curso y AT en E2E (P10). La comprobación de teclado, foco y contraste se hace a mano y se anota en `07-verification.md`. Sin excepciones de §4. Revisión de seguridad obligatoria (`security_review: required`).

## 6. Revisión previa

Veredicto de `spec-reviewer`: cambios necesarios, sin bloqueantes de fondo; resueltos antes de la puerta: R1 (AT-30 ya no espera a T6-03: DA-1 con opción A), R2 (la revisión de seguridad es obligatoria, no decisión abierta), R3 (técnicas de prueba de componentes en DD-6), R4 (CA-4 amplía submit y ausencia de ruta de registro), R5 (nota sobre «AT-30 parte U»), R6 (primer paso de P2), R7 (enlace «Volver al inicio»), R8 (tablas de plantilla borradas), R10 (formato literal en CA-8) y R11 (motivo de la doble lectura en DD-2).
