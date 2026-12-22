# Plan · T6-03 · Arnés E2E y job de CI (agrupa T2-14)

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Tras la aprobación se puede ajustar (añadir una tarea, partirla, cambiar sus ficheros) sin reabrir, mientras no cambien los criterios de aceptación; `task start` sincroniza `state.md`. El progreso se registra en `state.md` y `06-tdd-log.md`.

## 1. Estrategia

Dos jobs de CI y un arnés, de lo más barato de probar a lo más caro. Los workflows se prueban como texto (HT-34 y HT-35 con `checkE2e` y `checkBundle`, patrón de `checkDb`, sin dependencias nuevas, DP-15), cada caso con su RED. La lógica de AT-36 son funciones puras en `scripts/check-bundle-secrets.ts`, con pruebas Vitest de casos buenos y defectuosos que corren en `quality`. El arnés de E2E (interpretación de `supabase status`, sesiones por API, reinicio de datos) va al final porque necesita la pila local y el candado compartido: su parte pura (interpretar la salida de `supabase status`, la configuración de Playwright) se prueba en nivel U y el resto con las pruebas E2E reales de AT-33. Orden: P1 y P2 (workflows y HT), P3 y P4 (escáner AT-36), P5 (configuración y entorno), P6 (sesiones y AT-33), P7 (reinicio de datos), P8 (evidencia en GitHub). T6-03 son P1, P5, P6 y P7; T2-14 son P2, P3 y P4; P8 las cierra.

## 2. Tareas

### P1 · `checkE2e` y `e2e.yml` (T6-03)

- **Depende de:** —
- **Ficheros:** `scripts/harness/test/ci-e2e.test.ts`, `.github/workflows/e2e.yml`
- **Pruebas:** HT-34, TP-19
- **Comando:** `node --test scripts/harness/test/ci-e2e.test.ts scripts/harness/test/ci-quality.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.7
- **Hecho cuando:** `ci-e2e.test.ts` tiene, cada uno con su RED: (1) el fichero real exige `supabase/setup-cli@v3` con `version: 3.7.0` antes de los pasos `run`, y estos son `npm ci`, `supabase start`, `supabase db reset`, `npx playwright install --with-deps chromium`, `npm run test:e2e`, `npm run test:e2e:db` en ese orden (CA-1); (2) job `e2e`, caché npm, node 24, versiones de `checkout` y `setup-node` iguales a las de `db.yml`, permisos, `persist-credentials: false`, `ref`, `timeout-minutes: 30`, disparadores y concurrencia (CA-2); (3) sin secretos, `env:`, `continue-on-error`, `supabase link`/`db push`/`--linked`/`--db-url`, y la única acción ajena es `actions/upload-artifact@v4` en un paso `if: failure()` con `test-results/` y `retention-days: 7` (CA-3); (4) los textos defectuosos de CA-4 hacen fallar `checkE2e` con la regla rota y el fichero real devuelve vacío; `e2e.yml` los pone en verde. `harness.yml`, `quality.yml` y `db.yml` no cambian.

### P2 · `checkBundle` y `bundle.yml` (T2-14)

- **Depende de:** P1
- **Ficheros:** `scripts/harness/test/ci-bundle.test.ts`, `.github/workflows/bundle.yml`
- **Pruebas:** HT-35, AT-36
- **Comando:** `node --test scripts/harness/test/ci-bundle.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.7
- **Hecho cuando:** `ci-bundle.test.ts` tiene, cada uno con su RED: (1) el fichero real exige, en este orden, `npm ci`, la generación al azar de los centinelas (`openssl rand`, con prefijo `sb_secret_` para `SUPABASE_SECRET_KEY`) en `$GITHUB_ENV`, `npm run build` y `npx tsx scripts/check-bundle-secrets.ts` (CA-10); (2) job `bundle`, caché npm, node 24, versiones de `checkout` y `setup-node`, permisos, `persist-credentials: false`, `timeout-minutes: 15` y disparadores iguales a `db.yml`; (3) sin secretos, `env:`, `continue-on-error`, centinelas literales ni acciones ajenas a `checkout` y `setup-node` (CA-11); (4) los textos defectuosos de CA-11 fallan y el real pasa; `bundle.yml` los pone en verde.

### P3 · `findBundleLeaks` (T2-14)

- **Depende de:** —
- **Ficheros:** `scripts/check-bundle-secrets.ts`, `tests/unit/scripts/check-bundle-secrets.test.ts`
- **Pruebas:** AT-36
- **Comando:** `npm run test:unit -- tests/unit/scripts/check-bundle-secrets.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.7
- **Hecho cuando:** con un directorio temporal como `.next/static`, cada caso con su RED: el valor de un centinela en un `.js`, en un `.map`, en un `.css` o `.json`, en una subcarpeta, tal cual y escapado como JSON, se devuelve con ruta y nombre de variable y nunca el valor; un bundle limpio devuelve vacío; un centinela vacío o de menos de 16 caracteres se ignora; los ficheros binarios (`.woff2`, `.png`) no se leen (CA-12).

### P4 · `findPublicSecretNames`, `findUnignoredEnv` y la entrada de línea de órdenes (T2-14)

- **Depende de:** P3
- **Ficheros:** `scripts/check-bundle-secrets.ts`, `tests/unit/scripts/check-bundle-secrets.test.ts`
- **Pruebas:** AT-36
- **Comando:** `npm run test:unit -- tests/unit/scripts/check-bundle-secrets.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.7
- **Hecho cuando:** cada uno con su RED: `findPublicSecretNames` devuelve los nombres con `SECRET`, `API_KEY`, `TOKEN` o `PASSWORD` que empiezan por `NEXT_PUBLIC_` y no devuelve `NEXT_PUBLIC_SUPABASE_URL` ni `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`; `findUnignoredEnv` (con `git check-ignore`) devuelve los `.env*` no ignorados y confirma que `.env.example` se versiona; la entrada de línea de órdenes junta las tres comprobaciones, lee los centinelas de `process.env`, imprime solo nombres y rutas, y sale con código distinto de 0 si algo falla (CA-13). La lista de variables secretas se toma de `.env.example` y `findMissingFromExample` comprueba que las del esquema de configuración están en él (DA-10). Una prueba con un bundle falso que contiene el centinela comprueba que el script falla y con uno limpio que pasa.

### P5 · Entorno de la pila local y configuración de Playwright (T6-03)

- **Depende de:** —
- **Ficheros:** `tests/e2e-db/harness/supabase-env.ts`, `tests/e2e-db/harness/global-setup.ts`, `playwright.db.config.ts`, `playwright.config.ts`, `package.json`, `tests/unit/e2e-harness/supabase-env.test.ts`, `tests/unit/playwright-config.test.ts`
- **Pruebas:** TP-20
- **Comando:** `npm run test:unit -- tests/unit/e2e-harness/supabase-env.test.ts tests/unit/playwright-config.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.4
- **Hecho cuando:** cada uno con su RED: la función que interpreta `supabase status -o env` devuelve URL, clave publicable y secreta (con respaldo a `ANON_KEY` y `SERVICE_ROLE_KEY`) y rechaza una salida incompleta con un mensaje sin ningún valor; `playwright.db.config.ts` (script `test:e2e:db`, proyecto `e2e-db`) la invoca al cargarse, con un ejecutor de `supabase` inyectable, y no ejecuta `supabase` si `NEXT_PUBLIC_SUPABASE_URL` ya está definida; su `globalSetup` solo siembra con `runSeed`; `playwright.config.ts` pasa `video` y `trace` a `retain-on-failure`, conserva el reintento (uno en CI) y el `webServer` sobre `/favicon.ico` y añade los valores de relleno sin sobrescribir los definidos (CA-5, CA-6); las pruebas U de ambas configuraciones corren sin pila. Una prueba comprueba que ni la salida estándar ni los ficheros del arnés contienen los valores leídos.

### P6 · Cookies de sesión por API (T6-03)

- **Depende de:** P5
- **Ficheros:** `tests/e2e-db/harness/session.ts`, `tests/unit/e2e-harness/session.test.ts`
- **Pruebas:** TP-20
- **Comando:** `npm run test:unit -- tests/unit/e2e-harness/session.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.4
- **Hecho cuando:** cada uno con su RED: la conversión de las cookies que escribe `@supabase/ssr` (troceadas, con `maxAge`, `sameSite`, `httpOnly`) a cookies de Playwright tiene su prueba U y descarta las que el cliente borra; `signInAs(context, email)` inicia sesión con `signInWithPassword` y la clave publicable usando el cliente de `@supabase/ssr` con un almacén de cookies en memoria y las añade al contexto (CA-8). Su comprobación contra la aplicación real es la de P9.

### P7 · Reinicio de datos por suite (T6-03)

- **Depende de:** P5
- **Ficheros:** `tests/e2e-db/harness/data.ts`, `tests/e2e-db/data-reset.spec.ts`
- **Pruebas:** TP-20
- **Comando:** `npm run test:e2e:db -- tests/e2e-db/data-reset.spec.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.4
- **Hecho cuando:** con el candado tomado, un ticket creado con la factoría de T2-08 desaparece tras el reinicio, junto con sus eventos, y siguen estando los usuarios demo, sus perfiles y las categorías, sin `db reset` (CA-9); se confirma que `TRUNCATE … RESTART IDENTITY CASCADE` por la conexión de superusuario no choca con los disparadores de inmutabilidad y, si choca, se usa `DELETE` y se anota (DA-3).

### P9 · AT-33 en E2E: rutas sin sesión y con sesión por API (T6-03)

- **Depende de:** P6, P7
- **Ficheros:** `tests/e2e-db/auth-redirects.spec.ts`
- **Pruebas:** AT-33
- **Comando:** `npm run test:e2e:db -- tests/e2e-db/auth-redirects.spec.ts`
- **TDD:** no aplica: caracteriza el proxy ya fusionado en T2-11, sin código de producción nuevo; la prueba pasó al primer intento y las sesiones tuvieron su RED en P6
- **DoD:** §2, §3.4
- **Hecho cuando:** con el candado de la base tomado, sin sesión `/board`, `/admin` y `/tickets/<id>` acaban en `/login` (CA-7, parcial por DA-4) y con la sesión de un responsable y la de un administrador creadas por API `/` no acaba en `/login` (CA-8); `test-infra.spec.ts` y `security-headers.spec.ts` siguen en verde con `npm run test:e2e` (regresión de CA-14).

### P10 · Hallazgos de la revisión: pila solo local y nombres exactos (T6-03)

- **Depende de:** P4, P5
- **Ficheros:** `tests/e2e-db/harness/supabase-env.ts`, `tests/unit/e2e-harness/supabase-env.test.ts`, `scripts/check-bundle-secrets.ts`, `tests/unit/scripts/check-bundle-secrets.test.ts`
- **Pruebas:** TP-20, AT-36
- **Comando:** `npx vitest run tests/unit/e2e-harness/supabase-env.test.ts tests/unit/scripts/check-bundle-secrets.test.ts`
- **TDD:** obligatorio
- **RED esperado:** con `NEXT_PUBLIC_SUPABASE_URL` no local `resolveStackEnv` lanza un error sin el valor; `findPublicSecretNames` marca `NEXT_PUBLIC_X_PUBLISHABLE_KEY` y solo exime las dos variables de Supabase.
- **DoD:** §2, §3.4
- **Hecho cuando:** el arnés E2E con base de datos nunca siembra ni usa una URL que no sea `127.0.0.1`, `localhost` o `[::1]` (hallazgo S1 de la revisión de seguridad, SEC-07/SEC-08) y el escáner solo exime `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (hallazgo M2). No cambia ningún criterio de aceptación.

### P8 · Evidencia remota de HV-09 (T6-03 y T2-14)

- **Depende de:** P1, P2, P3, P4, P5, P6, P7, P9, P10
- **Ficheros:** `changes/T6-03-ci-e2e-y-bundle/07-verification.md`
- **Pruebas:** HV-09, VER-09
- **Comando:** `gh run list --branch t6-03-ci-e2e-y-bundle --limit 4`
- **TDD:** no aplica: verificación en GitHub, sin código nuevo
- **DoD:** §2
- **Hecho cuando:** tras el push de la rama (que Dani confirma), los runs de `e2e` y `bundle` están en verde con los pasos de HT-34 y HT-35 y sus duraciones, y la salida literal de `gh run view` se anota con `note` y en `07-verification.md` fuera del bloque que escribe el CLI. El fallo provocado que sube `test-results/` y el ruleset de `main` con `e2e` y `bundle` (CA-15, CA-16) los hace Dani y su confirmación va a `08-completion.md`, no a esta tarea.

## 3. Orden y paralelismo

P1 a P7, P9, P10 y P8, en ese orden. Sin paralelismo: P1 y P2 son pares de pruebas con el mismo patrón, P3 y P4 amplían el mismo fichero, P5 a P7 comparten `playwright.config.ts` y el arnés, y P6 y P7 necesitan el candado de la base. Los subagentes solo revisan.

## 4. Riesgos del plan

- El arranque real fuera del portátil falla solo en el runner (puertos, Docker, tiempo de Chromium): se corrige la causa en un commit nuevo y se anota; no se desactiva nada. Si el job pasa de unos 10 minutos se anota caché como trabajo nuevo (DA-9).
- `TRUNCATE` choca con los disparadores de inmutabilidad (INV-08, AT-35): P7 lo detecta con su RED y se cambia a la alternativa de DA-3 sin tocar criterios.
- Las cookies troceadas de `@supabase/ssr` cambian de formato con una versión nueva: la prueba de P6 sobre la aplicación real lo detecta.
- El gate `e2e` de `verify` no cambia (valores de relleno, sin pila ni candado), así que no choca con CHG-009 ni CHG-010; `test:e2e:db` solo lo ejecutan CI y quien toque el arnés, bajo el candado.
- Un centinela mal generado daría un verde vacío: P3 y P4 prueban el escáner con un bundle que sí lo contiene.

## 5. Definition of Done aplicable

§2 y §3.7 (operación) para los workflows y el escáner, y §3.4 (E2E) para el arnés y AT-33; revisión de seguridad obligatoria (SEC-08 crítico, HC-21). Excepción: el criterio «el servidor rechaza una Server Action sin sesión» de AT-33 queda fuera por DA-4.

## 6. Revisión previa

`spec-reviewer`: «cambios necesarios» con cinco bloqueantes y nueve observaciones; todo resuelto. R1 (TP-19 añadido a las pruebas de P1), R2 (la lectura de `supabase status` ocurre al cargar `playwright.config.ts` con ejecutor inyectable, el `globalSetup` solo siembra, P5 adapta `loadConfig`; CA-6, DD-4, DD-5 y TEST_PLAN §2.1 alineados), R3 (P6 partida en P6 sesiones y AT-33 y P7 reinicio de datos, cada una con su fichero de prueba y su comando; la evidencia pasa a P8), R4 (nombre unificado `findPublicSecretNames` y DA-10 sobre el origen de la lista), R5 (CA-7 declara AT-33 parcial y DA-4 fija que el pendiente se anota en la ficha de T3-10). Observaciones: O1 (CA-1 a CA-4 y CA-10 y CA-11 citan solo HT-34 y HT-35), O2 (P8 limitada a lo que hace el agente), O3 (`npx tsx` sin `-y`), O4 (centinela con `openssl rand -hex 16`), O5 (DA-3 concreta `TRUNCATE … RESTART IDENTITY CASCADE` por superusuario), O6 (regresión de las dos suites E2E existentes en P6), O7 (P5 sin dependencia), O8 (HV-09 reordenada), O9 (prueba de que no se imprimen claves en P5). Preguntas para Dani, resumidas en la puerta: DA-4, DA-10 y DA-7.
