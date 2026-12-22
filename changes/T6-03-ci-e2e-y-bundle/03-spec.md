# Especificación · T6-03 · Arnés E2E y job de CI (agrupa T2-14)

> Fase 3. Qué debe cumplir el cambio, de forma verificable. Cita las especificaciones de `docs/` por id; no las copies. Lo aprobado es este fichero, el plan y los documentos de §7, con sus hashes.

## 1. Objetivo

Que cada PR y cada push a una rama distinta de `main` ejecute en GitHub Actions (a) las pruebas E2E contra la aplicación construida, con Supabase local y el clasificador falso, con sesiones de usuarios demo creadas por API y datos reiniciados por suite, y (b) una comprobación de que ningún secreto llega al bundle del navegador; y que Dani pueda marcar los dos checks como obligatorios. Un solo cambio de tipo `harness` agrupa las tareas **T6-03** (job `e2e` y su arnés) y **T2-14** (job `bundle`), con una tarea P por tarea del backlog (como DM-10). Contexto en `01-discovery.md`; impacto en `02-impact.md`.

## 2. Requisitos

| Id | Requisito | Existente, nuevo o modificado | Dónde se define |
| --- | --- | --- | --- |
| RF-28 | Aislamiento entre responsables (sin sesión no se ve nada) | Existente (no cambia) | FUNCTIONAL_REQUIREMENTS |
| RF-39 | Redirecciones por sesión y rol | Existente (no cambia) | FUNCTIONAL_REQUIREMENTS |
| RNF-05 | Los secretos no llegan al navegador | Existente (no cambia) | NON_FUNCTIONAL / SECURITY_SPEC §4 |
| SEC-08 | Secretos fuera del bundle del cliente y del repositorio (crítico) | Existente (no cambia) | SECURITY_SPEC §4 y §10 |
| AT-33 | Sin sesión se acaba en `/login` (E2E) | Existente (no cambia) | ACCEPTANCE_TESTS |
| AT-36 | Los centinelas no están en `.next/static`; ninguna variable secreta es pública; git ignora `.env*` salvo `.env.example` | Existente (no cambia) | ACCEPTANCE_TESTS |
| HT-32 | Prueba del harness que lee el texto de `e2e.yml` | Nuevo | HARNESS_SPEC §12 (§7 de este fichero) |
| HT-33 | Prueba del harness que lee el texto de `bundle.yml` | Nuevo | HARNESS_SPEC §12 (§7 de este fichero) |
| HV-08 | Validación manual de los checks `e2e` y `bundle` en el PR | Nuevo | HARNESS_SPEC §12 (§7 de este fichero) |

## 3. Criterios de aceptación

HT-32 y HT-33 son `scripts/harness/test/ci-e2e.test.ts` y `ci-bundle.test.ts`: leen el texto del workflow (sin dependencias nuevas, DP-15) con `checkE2e(texto, referencia)` y `checkBundle(texto, referencia)`, igual que `ci-db.test.ts` con HT-30, y los prueban con el fichero real y con textos defectuosos. AT-33 y AT-36 son las pruebas de producto que esos jobs ejecutan; en las filas de workflow se citan como la prueba profunda a la que sirven. Los títulos de las pruebas empiezan por su id.

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado `.github/workflows/e2e.yml`, cuando se lee, entonces `supabase/setup-cli@v3` con `version: 3.7.0` aparece antes de todos los pasos `run`, y estos son, en este orden, `npm ci`, `supabase start`, `supabase db reset`, `npx playwright install --with-deps chromium` y `npm run test:e2e`; el job se llama `e2e` y no define ninguna variable de entorno (las toma el arnés de la pila local, CA-6). | HT-32, TP-19 | U |
| CA-2 | Dado `e2e.yml`, cuando se lee, entonces hay `cache: npm` y `node-version: 24`, las versiones de `actions/checkout` y `actions/setup-node` son las de `db.yml`, `permissions` es solo `contents: read`, el checkout lleva `persist-credentials: false` y el `ref` de `db.yml`, hay `timeout-minutes: 30`, se dispara en `pull_request` y en `push` con `branches-ignore: [main]` sin filtro de rutas y la concurrencia es `e2e-${{ github.event_name }}-${{ github.head_ref \|\| github.ref_name }}` con `cancel-in-progress: true`. | HT-32, TP-19 | U |
| CA-3 | Dado `e2e.yml`, cuando se lee, entonces no contiene `secrets.`, `AI_GATEWAY`, `ANTHROPIC` ni `OPENAI`, ni un bloque `env:`, ni `continue-on-error`, ni `supabase link`, `db push`, `--linked` o `--db-url`; la única acción ajena a `checkout`, `setup-node` y `setup-cli` es `actions/upload-artifact@v4`, en un paso con `if: failure()` que sube `test-results/` con `retention-days: 7`. | HT-32, TP-19 | U |
| CA-4 | Dado un texto de `e2e.yml` que omite `supabase db reset` o la instalación de Chromium, cambia el orden de los pasos, usa otra versión de la CLI, define `env:`, usa un secreto o `continue-on-error`, apunta a un proyecto remoto, filtra por rutas, quita `pull_request`, ensancha los permisos, llama al job de otra forma, sube el artefacto sin `if: failure()` o añade otra acción ajena, cuando se pasa a `checkE2e`, entonces devuelve un error que nombra la regla rota en cada caso, y devuelve vacío para el fichero real. | HT-32, TP-19 | U |
| CA-5 | Dado `playwright.config.ts` cargado con `CI` y sin `E2E_BASE_URL`, cuando se lee, entonces `use.video` y `use.trace` son `retain-on-failure`, el reintento sigue siendo uno solo en CI y ninguno fuera, `globalSetup` apunta al arnés de E2E y el `webServer` sigue siendo `npm run build && npm run start` sobre `/favicon.ico`. | TP-20 | U |
| CA-6 | Dado el arnés de E2E, cuando `NEXT_PUBLIC_SUPABASE_URL` no está definida, entonces `playwright.config.ts` lee, **al cargarse la configuración** (el `webServer` arranca antes que el `globalSetup` y `NEXT_PUBLIC_*` se incrusta en el build) y con un ejecutor de `supabase` inyectable, `API_URL`, `PUBLISHABLE_KEY` y `SECRET_KEY` de `supabase status -o env` (con respaldo a `ANON_KEY` y `SERVICE_ROLE_KEY`), define `DEMO_PASSWORD` con un valor local, deja las cuatro variables en `process.env` y en el entorno del servidor de la aplicación, y no escribe ninguna clave en disco ni en la salida; con la variable definida, no ejecuta `supabase` (así `tests/unit/playwright-config.test.ts` y `quality` no necesitan la pila); la función que interpreta la salida rechaza una salida sin las tres claves con un mensaje que no contiene ningún valor, y una prueba comprueba que ni la salida estándar ni los ficheros del arnés contienen los valores leídos. | TP-20 | U |
| CA-7 | Dado un navegador sin sesión, cuando abre `/board`, `/admin` o `/tickets/<id>`, entonces acaba en la ruta `/login`. Cubre solo en parte AT-33: la parte «Server Action sin sesión» queda aplazada a T3-10 (DA-4). | AT-33 (parcial) | E2E |
| CA-8 | Dada la sesión de un usuario demo creada por API (sin pasar por la pantalla de login), cuando el navegador abre `/`, entonces el proxy lo deja pasar y no acaba en `/login`; vale para el responsable y para el administrador, con cookies construidas por el propio cliente de `@supabase/ssr` a partir de `signInWithPassword` con la clave publicable. | AT-33 | E2E |
| CA-9 | Dado un ticket creado con la factoría de T2-08, cuando se invoca el reinicio de datos de la suite, entonces las tablas de tickets y eventos quedan vacías y siguen estando los usuarios demo, sus perfiles y las categorías del seed, sin ejecutar `supabase db reset`. La prueba es un spec de Playwright (`tests/e2e/data-reset.spec.ts`) que usa los clientes SQL de `tests/db/harness/`. | TP-20 | E2E |
| CA-10 | Dado `.github/workflows/bundle.yml`, cuando se lee, entonces el job se llama `bundle`, usa las mismas versiones de `checkout` y `setup-node`, `cache: npm`, `node-version: 24`, `permissions: contents: read`, `persist-credentials: false`, `timeout-minutes: 15` y los mismos disparadores que `db.yml`, y sus pasos `run` son, en este orden, `npm ci`, un paso que genera los centinelas al azar y los escribe en `$GITHUB_ENV`, `npm run build` y `npx tsx scripts/check-bundle-secrets.ts` (sin `-y`: `tsx` es devDependency y no hay descarga). | HT-33, AT-36 | U |
| CA-11 | Dado `bundle.yml`, cuando se lee, entonces los centinelas son `SUPABASE_SECRET_KEY` (con el prefijo `sb_secret_`) y `AI_GATEWAY_API_KEY`, generados con `openssl rand -hex 16` (al menos 16 caracteres) en tiempo de ejecución y sin ningún valor literal en el repositorio; no contiene `secrets.` ni `continue-on-error` ni un bloque `env:`; no usa ninguna acción ajena a `checkout` y `setup-node`; y un texto que fija un centinela literal, omite el paso de generación o la comprobación, cambia el orden o ensancha los permisos hace fallar `checkBundle` con la regla rota. | HT-33, AT-36 | U |
| CA-12 | Dado `scripts/check-bundle-secrets.ts` y un directorio `.next/static` de ejemplo, cuando algún fichero (`.js`, `.map`, `.css` o `.json`, en cualquier subcarpeta) contiene el valor de un centinela, tal cual o escapado como JSON, entonces `findBundleLeaks` lo devuelve con la ruta del fichero y el nombre de la variable y nunca el valor; con un bundle limpio devuelve vacío; ignora centinelas vacíos o de menos de 16 caracteres para no dar falsos verdes ni falsos rojos. | AT-36 | U |
| CA-13 | Dado el mismo script, cuando recibe los nombres de variables de `.env.example` (DA-10), entonces `findPublicSecretNames` devuelve las que contienen `SECRET`, `API_KEY`, `TOKEN` o `PASSWORD` y empiezan por `NEXT_PUBLIC_`, y no devuelve `NEXT_PUBLIC_SUPABASE_URL` ni `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`; y `findUnignoredEnv` devuelve los `.env*` (`.env`, `.env.local`, `.env.production`, `.env.test`) que git no ignora y confirma que `.env.example` sí se versiona. | AT-36 | U |
| CA-14 | Dado el repositorio al terminar este cambio, entonces `harness.yml`, `quality.yml` y `db.yml` no cambian, la suite completa del harness pasa, el gate `e2e` de `verify` pasa contra la pila local (con `test-infra.spec.ts` y `security-headers.spec.ts` como regresión) y `git diff origin/main...HEAD` no toca `src/` ni `supabase/` (se anota en `07-verification.md`). | AT-33, TP-19 | U |
| CA-15 | Dado un push de este cambio a GitHub, cuando corren `e2e` y `bundle`, entonces los dos checks terminan en verde con los pasos de CA-1 y CA-10; se anotan las duraciones y que un fallo de prueba sube `test-results/` (se comprueba una vez con una rama de prueba o un fallo provocado y revertido, HV-08). | AT-33, HV-08 | REV |
| CA-16 | Dado el repositorio, cuando termina este cambio, entonces los checks `e2e` y `bundle` figuran como obligatorios en el ruleset de `main`. | VER-09, HV-08 | REV |

## 4. Decisiones de diseño

| Id | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| DD-1 | Un fichero y un job por workflow: `e2e.yml` con el job `e2e` y `bundle.yml` con el job `bundle` (DM-06). | Los checks tienen nombre propio y no se edita el mismo fichero en paralelo. | Añadir los jobs a `quality.yml`. |
| DD-2 | Los dos workflows copian de `db.yml` los disparadores, el grupo de concurrencia (con el evento y un prefijo propio), los permisos y el checkout. | Lo aprendido en T1-06 y T2-09: un run cancelado bloquea un check obligatorio. | Disparadores propios. |
| DD-3 | `checkE2e` y `checkBundle` leen texto, sin parser YAML, y siguen el patrón de `checkDb`. | DP-15: sin dependencias nuevas. | Añadir una librería de YAML. |
| DD-4 | Las variables de la pila local no se pasan por `env:` ni se escriben en un fichero: `playwright.config.ts` las lee de `supabase status -o env` cuando no están definidas (DA-7), al cargar la configuración. Misma fuente que el `globalSetup` de `test:db`. | Mismo comportamiento en el portátil y en CI, sin claves en el workflow y sin tocar `.env*` (SEC-08). | Exportarlas desde un paso del workflow con `$GITHUB_ENV`. |
| DD-5 | Arnés en `tests/e2e/harness/`: `supabase-env.ts` (lectura y validación de `supabase status`, invocada al cargar `playwright.config.ts` con el ejecutor inyectable), `session.ts` (cookies de sesión por API con `@supabase/ssr` y un almacén en memoria) y `data.ts` (reinicio de datos); un `global-setup.ts` solo siembra los usuarios demo con `runSeed`, el mismo código que `npm run seed`. | Las sesiones usan el formato real de cookies, y no depende de la pantalla de login (T6-01). | Rellenar el formulario de login en cada prueba. |
| DD-6 | El reinicio por suite vacía las tablas de tickets y eventos con SQL (el arnés DB de T2-08 ya ejecuta SQL contra la pila local) y conserva el seed; la factoría de T2-08 crea los datos de cada suite. | `supabase db reset` por suite tarda decenas de segundos y reinicia servicios (DA-3). | `db reset` antes de cada suite. |
| DD-7 | `scripts/check-bundle-secrets.ts` exporta funciones puras (`findBundleLeaks`, `findPublicSecretNames`, `findUnignoredEnv`) y una entrada de línea de órdenes que las junta y sale con código distinto de 0 si algo falla; no imprime valores de secretos, solo nombres de variable y rutas. Los centinelas los recibe de `process.env`. | Las funciones se prueban con casos buenos y defectuosos (AT-36 en `quality`) y el job las ejecuta sobre el build real. | Un `grep` en el workflow, que no se prueba. |
| DD-8 | Los centinelas del job `bundle` se generan al azar en el runner y no hay ningún valor literal en el repositorio. | El escáner REV-04 (`sb_secret_…` de 8 o más caracteres) rechazaría un centinela literal, y uno aleatorio no puede coincidir por azar con código ajeno. | Centinelas fijos con un formato que REV-04 no detecte. |

## 5. Contratos

Usa C-02 (factoría y clientes de pruebas DB, congelado y fusionado con T2-08) y C-03 (esquema de configuración, para la lista de variables y el prefijo de la clave secreta). No crea ni cambia ningún contrato.

## 6. Fuera de alcance

- Pantallas y E2E de cada pantalla: T6-01 y siguientes. Aquí solo el arnés y AT-33.
- «Una Server Action invocada sin sesión se rechaza» de AT-33: no hay hoy ninguna acción protegida que invocar; lo cubre la primera tarea que cree una (DA-4), que se anota en la ficha de T3-10 de TASK_BREAKDOWN al cerrar este cambio.
- Marcar los checks como obligatorios en GitHub: lo hace Dani (VER-09, CA-16), como con `quality` y `db`.
- Caché de Chromium o de imágenes de Docker para acelerar el job: solo si pasa de unos 10 minutos (se anota como trabajo nuevo).
- Restituir la comprobación de HTML de TP-20 (DA-9 de T2-11): llega con `/login`.
- Cambios en `src/` o `supabase/`.

## 7. Documentos de especificación afectados

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |
| `docs/HARNESS_SPEC.md` | Borrador v1.12 | Borrador v1.13 | §10: `e2e.yml` con el job `e2e` y `bundle.yml` con el job `bundle`, y el ruleset con `quality`, `db`, `e2e` y `bundle`; §12: HT-32, HT-33 y HV-08 nuevos. |
| `docs/TEST_PLAN.md` | Borrador v1.8 | Borrador v1.9 | §2.1: el arnés de E2E (`tests/e2e/harness/`): variables de la pila local, sesiones por API y reinicio de datos; cómo se ejecuta en local con el candado de la base. |

## 8. Decisiones abiertas

> **DA-1.** ¿Se agrupan T6-03 y T2-14 en un solo cambio? **Propuesta:** sí: las dos son de tipo `harness`, añaden un workflow cada una y editan las mismas secciones de HARNESS_SPEC; separarlas obligaría a dos aprobaciones, dos versiones consecutivas del documento y conflictos seguros, y la instrucción del 21/12/2026 es agrupar lo que se pueda. Coste: un PR más grande (dos jobs) y T2-14 espera a T6-03 para fusionarse. Alternativa: dos cambios, T6-03 y T2-14, en serie.

> **DA-2.** ¿Cómo se crean las sesiones demo «por API»? **Propuesta:** `signInWithPassword` con la clave publicable y el cliente de `@supabase/ssr` con un almacén de cookies en memoria; las cookies que escribe `setAll` (nombre del proyecto, valor troceado) pasan tal cual a `context.addCookies`, así el formato nunca diverge del de la aplicación. La contraseña de los demo es la local del seed (`DEMO_PASSWORD`). Alternativa: fabricar el JWT a mano o usar `storageState` generado a mano, que depende de detalles internos de `@supabase/ssr`.

> **DA-3.** ¿Cómo se reinician los datos por suite? **Propuesta:** `TRUNCATE` de las tablas de tickets y eventos con el SQL del arnés DB (CA-9), conservando usuarios, perfiles y categorías del seed, y datos nuevos con la factoría de T2-08 al empezar cada suite (`beforeAll`). Es rápido y no reinicia servicios. `ticket_events` tiene `REVOKE TRUNCATE` para `service_role`, así que el arnés usa la conexión de superusuario de `tests/db/harness/sql.ts` con `TRUNCATE tickets, ticket_events RESTART IDENTITY CASCADE`; se confirma en P7 que no choca con los disparadores de inmutabilidad (INV-08, AT-35) y, si choca, se usa `DELETE` y se anota. Alternativa: `supabase db reset` por suite (lento, decenas de segundos).

> **DA-4.** ¿Cómo se cumple «una Server Action sin sesión se rechaza» de AT-33 si aún no hay acciones protegidas? **Propuesta:** no se cubre aquí; queda como trabajo nuevo en `08-completion.md` para T3-10 (primera acción protegida), con su E2E, y T6-03 cubre las rutas. La ficha de T6-03 solo exige AT-33 «en E2E», y las rutas son la parte comprobable hoy. Alternativa: crear una acción de prueba solo para E2E, lo que añade código a `src/` fuera del alcance.

> **DA-5.** ¿Se suben trazas y vídeo como artefacto de CI cuando falla una prueba? **Propuesta:** sí, con `actions/upload-artifact@v4` en un paso `if: failure()` (`test-results/`, 7 días): es la única forma de ver una traza de un run de CI, y es una acción oficial de GitHub con permisos mínimos. HT-32 admite exactamente esa acción ajena y ninguna más. Riesgo: los vídeos y trazas muestran una aplicación con datos sintéticos y nunca claves; el arnés no las imprime. Alternativa: no subir nada y reproducir en local, lo que haría opaco cualquier fallo solo de CI.

> **DA-6.** ¿Cómo se implementa AT-36 («U (CI)»)? **Propuesta:** el script `scripts/check-bundle-secrets.ts` con tres funciones puras probadas por Vitest en `quality` (casos buenos y defectuosos, CA-12 y CA-13), y el job `bundle` que ejecuta el script sobre un build real con centinelas al azar (CA-10). Así la lógica se prueba sin build y la comprobación real corre en cada PR. Alternativa: una sola prueba Vitest que exige un `.next` previo, frágil en `quality`.

> **DA-7.** ¿De dónde saca el E2E las variables de Supabase? **Propuesta:** de `supabase status -o env` cuando `NEXT_PUBLIC_SUPABASE_URL` no está definida (CA-6): igual en CI y en local, sin `env:` ni `$GITHUB_ENV` en el workflow, y las claves nunca se escriben ni se imprimen (son las locales por defecto de la pila efímera, DD-4 de T2-09). Consecuencia: el gate `e2e` de `verify` ya no corre con variables ficticias, sino contra la pila local, así que usa la base y necesita el candado compartido (`.worktrees/.db-lock`), como el gate `db`. Alternativa: seguir con variables ficticias en local, lo que impide probar sesiones reales fuera de CI.

> **DA-8.** ¿Debe `security_review` ser `required`? **Propuesta:** `required`: el cambio cita SEC-08, que es crítico (HC-21), y T2-14 es el control que lo verifica. El workflow `bundle` y las sesiones por API se revisan con `security-reviewer`. Alternativa: `not-required`, que el CLI no permite si el impacto cita un SEC crítico.

> **DA-9.** ¿Qué tiempos y navegador usa `e2e`? **Propuesta:** `timeout-minutes: 30`, solo Chromium con `npx playwright install --with-deps chromium` (sin caché de navegadores) y Supabase con los valores por defecto, igual que `db.yml`; si la primera ejecución pasa de unos 10 minutos se propone caché como tarea nueva. Alternativa: caché de navegadores desde el principio, que añade una acción ajena.

> **DA-10.** ¿De dónde sale la lista de variables secretas de AT-36 (CA-13)? La ficha de T2-14 dice «variables secretas del esquema de configuración». **Propuesta:** de los nombres de `.env.example` (la lista pública de todas las variables, ARCHITECTURE §7) filtrados por `SECRET`, `API_KEY`, `TOKEN` o `PASSWORD`, porque el esquema de `src/server/config/schema.ts` solo exporta formas y no una lista de nombres, y `.env.example` ya lo valida T1-05 (TP-21). Alternativa: extraer los nombres de `schema.ts`, que acopla el script a ese fichero y exigiría tocar `src/`.
