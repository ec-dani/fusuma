# Plan · T6-03 · Arnés E2E y job de CI (agrupa T2-14)

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Tras la aprobación se puede ajustar (añadir una tarea, partirla, cambiar sus ficheros) sin reabrir, mientras no cambien los criterios de aceptación; `task start` sincroniza `state.md`. El progreso se registra en `state.md` y `06-tdd-log.md`.

## 1. Estrategia

Dos jobs de CI y un arnés, de lo más barato de probar a lo más caro. Los workflows se prueban como texto (HT-32 y HT-33 con `checkE2e` y `checkBundle`, patrón de `checkDb`, sin dependencias nuevas, DP-15), cada caso con su RED. La lógica de AT-36 son funciones puras en `scripts/check-bundle-secrets.ts`, con pruebas Vitest de casos buenos y defectuosos que corren en `quality`. El arnés de E2E (interpretación de `supabase status`, sesiones por API, reinicio de datos) va al final porque necesita la pila local y el candado compartido: su parte pura (interpretar la salida de `supabase status`, la configuración de Playwright) se prueba en nivel U y el resto con las pruebas E2E reales de AT-33. Orden: P1 y P2 (workflows y HT), P3 y P4 (escáner AT-36), P5 (configuración y entorno), P6 (sesiones, datos y AT-33), P7 (evidencia en GitHub). T6-03 son P1, P5 y P6; T2-14 son P2, P3 y P4; P7 las cierra.

## 2. Tareas

### P1 · `checkE2e` y `e2e.yml` (T6-03)

- **Depende de:** —
- **Ficheros:** `scripts/harness/test/ci-e2e.test.ts`, `.github/workflows/e2e.yml`
- **Pruebas:** HT-32
- **Comando:** `node --test scripts/harness/test/ci-e2e.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.7
- **Hecho cuando:** `ci-e2e.test.ts` tiene, cada uno con su RED: (1) el fichero real exige `supabase/setup-cli@v3` con `version: 3.7.0` antes de los pasos `run`, y estos son `npm ci`, `supabase start`, `supabase db reset`, `npx playwright install --with-deps chromium`, `npm run test:e2e` en ese orden (CA-1); (2) job `e2e`, caché npm, node 24, versiones de `checkout` y `setup-node` iguales a las de `db.yml`, permisos, `persist-credentials: false`, `ref`, `timeout-minutes: 30`, disparadores y concurrencia (CA-2); (3) sin secretos, `env:`, `continue-on-error`, `supabase link`/`db push`/`--linked`/`--db-url`, y la única acción ajena es `actions/upload-artifact@v4` en un paso `if: failure()` con `test-results/` y `retention-days: 7` (CA-3); (4) los textos defectuosos de CA-4 hacen fallar `checkE2e` con la regla rota y el fichero real devuelve vacío; `e2e.yml` los pone en verde. `harness.yml`, `quality.yml` y `db.yml` no cambian.

### P2 · `checkBundle` y `bundle.yml` (T2-14)

- **Depende de:** P1
- **Ficheros:** `scripts/harness/test/ci-bundle.test.ts`, `.github/workflows/bundle.yml`
- **Pruebas:** HT-33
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
- **Hecho cuando:** cada uno con su RED: `findPublicSecretNames` devuelve los nombres con `SECRET`, `API_KEY`, `TOKEN` o `PASSWORD` que empiezan por `NEXT_PUBLIC_` y no devuelve `NEXT_PUBLIC_SUPABASE_URL` ni `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`; `findUnignoredEnv` (con `git check-ignore`) devuelve los `.env*` no ignorados y confirma que `.env.example` se versiona; la entrada de línea de órdenes junta las tres comprobaciones, lee los centinelas de `process.env`, imprime solo nombres y rutas, y sale con código distinto de 0 si algo falla (CA-13). La lista de variables secretas se toma de `.env.example`. Una prueba con un bundle falso que contiene el centinela comprueba que el script falla y con uno limpio que pasa.

### P5 · Entorno de la pila local y configuración de Playwright (T6-03)

- **Depende de:** P1
- **Ficheros:** `tests/e2e/harness/supabase-env.ts`, `tests/e2e/harness/global-setup.ts`, `playwright.config.ts`, `tests/unit/e2e-harness/supabase-env.test.ts`, `tests/unit/playwright-config.test.ts`
- **Pruebas:** TP-20
- **Comando:** `npm run test:unit -- tests/unit/e2e-harness/supabase-env.test.ts tests/unit/playwright-config.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.4
- **Hecho cuando:** cada uno con su RED: la función que interpreta `supabase status -o env` devuelve URL, clave publicable y secreta (con respaldo a `ANON_KEY` y `SERVICE_ROLE_KEY`) y rechaza una salida incompleta con un mensaje sin ningún valor; si `NEXT_PUBLIC_SUPABASE_URL` ya está definida no se ejecuta `supabase`; `playwright.config.ts` pone `video` y `trace` en `retain-on-failure`, conserva el reintento (uno solo en CI) y el `webServer` sobre `/favicon.ico`, declara el `globalSetup` y pasa las variables al servidor (CA-5, CA-6). No se escribe ninguna clave en disco ni en la salida.

### P6 · Sesiones por API, reinicio de datos y AT-33 (T6-03)

- **Depende de:** P5
- **Ficheros:** `tests/e2e/harness/session.ts`, `tests/e2e/harness/data.ts`, `tests/e2e/auth-redirects.spec.ts`, `tests/unit/e2e-harness/session.test.ts`
- **Pruebas:** AT-33, TP-20
- **Comando:** `npm run test:e2e -- tests/e2e/auth-redirects.spec.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.4
- **Hecho cuando:** con el candado de la base tomado, cada uno con su RED: sin sesión, `/board`, `/admin` y `/tickets/<id>` acaban en `/login` (CA-7); con la sesión de un responsable y la de un administrador creadas por API, `/` no acaba en `/login` (CA-8), y la conversión de las cookies de `@supabase/ssr` a cookies de Playwright tiene su prueba U; el reinicio de datos vacía tickets y eventos, conserva usuarios, perfiles y categorías y no ejecuta `db reset` (CA-9). Si `TRUNCATE` choca con los disparadores de inmutabilidad (DA-3), se usa `DELETE` con el rol de sistema y se anota. Las pruebas E2E se ejecutan bajo el candado `.worktrees/.db-lock`.

### P7 · Evidencia remota de HV-08 (T6-03 y T2-14)

- **Depende de:** P1, P2, P3, P4, P5, P6
- **Ficheros:** `changes/T6-03-ci-e2e-y-bundle/07-verification.md`
- **Pruebas:** HV-08, VER-09
- **Comando:** `gh run list --branch t6-03-ci-e2e-y-bundle --limit 4`
- **TDD:** no aplica: verificación en GitHub, sin código nuevo
- **DoD:** §2
- **Hecho cuando:** tras el push de la rama (que Dani confirma), los runs de `e2e` y `bundle` están en verde con los pasos de HT-32 y HT-33 y sus duraciones, y la salida literal de `gh run view` se anota con `note` y en `07-verification.md`. El fallo provocado que sube `test-results/` y el ruleset de `main` con `e2e` y `bundle` (CA-15, CA-16) los hace Dani y su confirmación va a `08-completion.md`.

## 3. Orden y paralelismo

P1, P2, P3, P4, P5, P6 y P7, en ese orden. Sin paralelismo: P1 y P2 son pares de pruebas con el mismo patrón, P3 y P4 amplían el mismo fichero, P5 y P6 comparten `playwright.config.ts` y el arnés, y P6 necesita el candado de la base. Los subagentes solo revisan.

## 4. Riesgos del plan

- El arranque real fuera del portátil falla solo en el runner (puertos, Docker, tiempo de Chromium): se corrige la causa en un commit nuevo y se anota; no se desactiva nada. Si el job pasa de unos 10 minutos se anota caché como trabajo nuevo (DA-9).
- `TRUNCATE` choca con los disparadores de inmutabilidad (INV-08, AT-35): P6 lo detecta con su RED y se cambia a la alternativa de DA-3 sin tocar criterios.
- Las cookies troceadas de `@supabase/ssr` cambian de formato con una versión nueva: la prueba de P6 sobre la aplicación real lo detecta.
- El gate `e2e` de `verify` ahora usa la pila local: necesita el candado compartido y la pila sana; sin él, falla por el entorno y no por el código.
- Un centinela mal generado daría un verde vacío: P3 y P4 prueban el escáner con un bundle que sí lo contiene.

## 5. Definition of Done aplicable

§2 y §3.7 (operación) para los workflows y el escáner, y §3.4 (E2E) para el arnés y AT-33; revisión de seguridad obligatoria (SEC-08 crítico, HC-21). Excepción: el criterio «el servidor rechaza una Server Action sin sesión» de AT-33 queda fuera por DA-4.

## 6. Revisión previa

Pendiente de la revisión del `spec-reviewer`.
