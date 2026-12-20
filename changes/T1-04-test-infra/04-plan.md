# Plan · T1-04 · Infraestructura de pruebas

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Este fichero no cambia tras la aprobación: el progreso se registra en `state.md` y `06-tdd-log.md`.

## 1. Estrategia

Primero Vitest, porque desbloquea al carril L2 y porque las comprobaciones de configuración de Playwright (CA-5, CA-6, CA-8) son pruebas U que lo necesitan. Después Playwright `e2e` y, al final, `smoke`. El bloque del README se escribe en planning, porque el harness solo deja escribir `README.md` en specification, planning y completion (HARNESS_SPEC §11); la última tarea solo lo comprueba.

En cada tarea, RED es la prueba nueva ejecutada antes de que exista el script, el proyecto o la opción que exige. En P1, P2 y P5 el RED es que falta el script (`npm` sale con error porque no existe): el harness lo acepta por el código de salida (HARNESS_SPEC §6.1), pero no es un fallo de comportamiento. Se acepta así porque el comportamiento a probar es precisamente que el script existe y ejecuta la prueba; en P3, P4 y P6 el RED sí es una aserción que falla.

Las comprobaciones de configuración importan los propios ficheros (DD-6), que solo importan tipos (DD-8), con `vi.stubEnv` y `vi.resetModules` para las variables, sin red ni reloj.

Niveles: U para la configuración y la prueba trivial de Vitest; DB para la trivial del proyecto `db`, sin conexión; E2E para la trivial contra la app local; SMOKE para la trivial de humo, en verde contra la app local con evidencia en `07-verification.md` (CA-4).

Nota: el harness ejecuta los `Comando` de `tdd` con `CI=1`. Con eso, en P5 `reuseExistingServer` es `false` y `retries` es 1: el puerto 3000 tiene que estar libre.

## 2. Tareas

### P1 · Proyecto unit de Vitest

- **Depende de:** —
- **Ficheros:** `vitest.config.ts`, `package.json`, `tests/unit/test-infra.test.ts`, `tests/unit/vitest-config.test.ts`
- **Pruebas:** TP-20
- **Comando:** `npm run test:unit -- tests/unit/test-infra.test.ts tests/unit/vitest-config.test.ts`
- **TDD:** obligatorio
- **DoD:** §2
- **Hecho cuando:** `npm run test:unit` ejecuta solo `tests/unit/**/*.test.ts` y pasa; la prueba de configuración comprueba del proyecto `unit` el `include`, el `exclude` con `**/.worktrees/**`, que no recoge `*.spec.ts`, `allowOnly: false` y `retry: 0`; y `resolve.tsconfigPaths` con una importación por `@/` (CA-1, CA-7, CA-8 y CA-10 en su parte de Vitest).

### P2 · Script test:db y prueba DB trivial

- **Depende de:** P1
- **Ficheros:** `vitest.config.ts`, `package.json`, `tests/db/test-infra.test.ts`
- **Pruebas:** TP-20
- **Comando:** `npm run test:db -- tests/db/test-infra.test.ts`
- **TDD:** obligatorio
- **DoD:** §2
- **Hecho cuando:** `npm run test:db` ejecuta solo `tests/db/**/*.test.ts` y pasa sin Supabase arrancado (CA-2), y `npm run test:unit` sigue en verde sin recoger `tests/db/`.

### P3 · Configuración del proyecto db

- **Depende de:** P2
- **Ficheros:** `vitest.config.ts`, `tests/unit/vitest-config.test.ts`
- **Pruebas:** TP-20
- **Comando:** `npm run test:unit -- tests/unit/vitest-config.test.ts`
- **TDD:** obligatorio
- **DoD:** §2
- **Hecho cuando:** la prueba de configuración cubre el proyecto `db`: `include` en `tests/db/`, `exclude` con `**/.worktrees/**`, ficheros en serie (`fileParallelism: false`), `allowOnly: false`, `retry: 0` y `tests/db/schema/**` excluida (CA-2, CA-7, CA-8 y CA-11 para `db`).

### P4 · Configuración de Playwright e2e

- **Depende de:** P1
- **Ficheros:** `playwright.config.ts`, `tests/unit/playwright-config.test.ts`
- **Pruebas:** TP-20
- **Comando:** `npm run test:unit -- tests/unit/playwright-config.test.ts`
- **TDD:** obligatorio
- **DoD:** §2
- **Hecho cuando:** la prueba comprueba que el único proyecto es `e2e`, con `testDir` en `tests/e2e`, `testMatch` limitado a `*.spec.ts` y `browserName` `chromium`; `baseURL`, `webServer` y `reuseExistingServer` según `E2E_BASE_URL` y `CI` (CA-5, CA-6); `forbidOnly: true` y `retries` 1 con `CI` y 0 sin ella (CA-8).

### P5 · Prueba E2E trivial y script test:e2e

- **Depende de:** P4
- **Ficheros:** `package.json`, `tests/e2e/test-infra.spec.ts`
- **Pruebas:** TP-20
- **Comando:** `npm run test:e2e`
- **TDD:** obligatorio
- **DoD:** §2
- **Hecho cuando:** con el puerto 3000 libre y sin `E2E_BASE_URL`, `npm run test:e2e` compila, arranca la app y la prueba «TP-20 …» recibe HTML con estado final menor que 400 en `/` (CA-3). El comando tarda unos minutos y no segundos (tdd-workflow §1) porque incluye `next build`, que el nivel E2E exige (TEST_PLAN §2); es la única tarea así. Requisito previo: Chromium de Playwright 1.66.1 instalado (riesgo 1).

### P6 · Configuración y prueba de humo

- **Depende de:** P4
- **Ficheros:** `playwright.smoke.config.ts`, `package.json`, `tests/smoke/test-infra.spec.ts`, `tests/unit/playwright-smoke-config.test.ts`
- **Pruebas:** TP-20
- **Comando:** `npm run test:unit -- tests/unit/playwright-smoke-config.test.ts`
- **TDD:** obligatorio
- **DoD:** §2
- **Hecho cuando:** la prueba U comprueba que sin `SMOKE_BASE_URL` la configuración lanza un error que la nombra; con ella, el único proyecto es `smoke`, `testDir` en `tests/smoke`, `testMatch` limitado a `*.spec.ts`, `baseURL` igual a la variable, sin `webServer`, `forbidOnly: true` y `retries` 0 (CA-4 en su parte U, CA-6, CA-8). La parte SMOKE de CA-4 (`npm run test:smoke` contra `next start` local) se ejecuta en verificación y su salida literal va a `07-verification.md`.

### P7 · Convención en el README

- **Depende de:** P2, P5, P6
- **Ficheros:** `README.md`
- **Pruebas:** REV-08
- **Comando:** `node -e "const s=require('fs').readFileSync('README.md','utf8');for(const k of ['test:unit','test:db','test:e2e','test:smoke','E2E_BASE_URL','SMOKE_BASE_URL','TEST_PLAN §2.1'])if(!s.includes(k)){console.error('Falta '+k);process.exit(1)}"`
- **TDD:** no aplica: documentación, escrita ya en planning porque el harness no deja escribir el README durante la implementación
- **DoD:** §2
- **Hecho cuando:** el comando sale con 0: el README lista los cuatro scripts y las dos variables de URL y remite a TEST_PLAN §2.1 (CA-9). Si al implementar algo del README deja de ser cierto, se corrige en completion.

## 3. Orden y paralelismo

P1 → P2 → P3 → P4 → P5 → P6 → P7, una tarea en curso cada vez (CLAUDE.md). P4 solo depende de P1, pero no compensa paralelizar un cambio de tamaño S.

## 4. Riesgos del plan

| # | Riesgo | Qué se hará |
| --- | --- | --- |
| 1 | Chromium revisión 1260, el de Playwright 1.66.1, no está instalado en la máquina de Dani. | Antes de P5 se pide a Dani permiso para ejecutar `npx playwright install chromium` (descarga desde el CDN de Playwright). Sin él, P5 queda bloqueada (`block`), P6 y P7 siguen, y el gate `e2e` de `verify` no puede pasar. |
| 2 | La API de Vitest 5 o de Playwright 1.66 difiere de lo esperado (R-14). | Se consultan los tipos instalados; las opciones de CA-8 y `resolve.tsconfigPaths` ya están comprobadas. Si otra no existe con ese nombre, `reopen` para ajustar la especificación en vez de improvisar. |
| 3 | Importar la configuración de Playwright desde Vitest carga `@playwright/test` y choca con el `expect` de Vitest. | DD-8: las configuraciones solo importan tipos. Si aun así falla, `reopen` y CA-5, CA-6 y CA-8 de Playwright pasan a `npx playwright test --list` con evidencia. |
| 4 | `next build` falla o tarda en la máquina local por causas ajenas. | Se diagnostica aparte; la prueba E2E no se relaja. |
| 5 | El puerto 3000 está ocupado (otra sesión con `next dev`). Con `CI=1`, que pone el harness, Playwright no reutiliza el servidor y el comando falla. | Antes de P5 se comprueba que el puerto está libre; si no, se avisa en lugar de parar procesos de otras sesiones. |
| 6 | L1 añade ficheros a `tests/db/` en paralelo: T2-01 escribe pruebas `node --test` en `tests/db/schema/`, y las dos ramas suben TEST_PLAN a v1.7. | `tests/db/schema/**` excluida (DA-5, CA-11). La segunda rama que se fusione rebasa, sube TEST_PLAN a v1.8 y, como cambia un documento aprobado, hace `reopen` y pide de nuevo la aprobación. |
| 7 | La prueba de CA-10 necesita un módulo de `src/` que importar por `@/`, y hoy solo hay la app provisional. | Importa `@/app/page`, que existirá siempre, y solo comprueba que exporta una función. |

## 5. Definition of Done aplicable

DEFINITION_OF_DONE §2 (lista común). Ninguna sección de §3 aplica: no hay migraciones, Server Actions, servicios, interfaz, scripts de `scripts/`, prompt ni despliegue. Sin excepciones de §4. Para §2.5 (CI en verde): el pipeline de la aplicación llega con T1-06; hasta entonces cuenta `verify` en local.

## 6. Revisión previa

Subagente `spec-reviewer`, veredicto inicial «cambios necesarios», con dos bloqueantes, los dos resueltos:

- **R1.** El harness deniega escribir `README.md` en implementation. Resuelto: el bloque del README se escribe en planning y P7 solo lo comprueba.
- **R2.** Las aserciones del proyecto `db` no se ejecutaban con el `Comando` de su tarea. Resuelto: P2 se parte en P2 (script y prueba trivial) y P3 (configuración de `db`), cada una con su comando.

Observaciones aplicadas: O1 → DD-8 (configuraciones con `import type`); O2 → explicado en §1; O3 → `reuseExistingServer` en CA-5 y efecto de `CI=1` en §1 y riesgo 5; O4 → motivo en P5; O5 → `testMatch` en CA-6, P4, P6 y TEST_PLAN §2.1; O6 → segunda parte de CA-7 con evidencia; O7 → DA-4 y CA-10 (`resolve.tsconfigPaths`); O8 → el comando de P7 busca «TEST_PLAN §2.1». O9 confirma DA-1 a DA-3, versiones y opciones de CA-8; nada que cambiar.

Tras la revisión, el choque con T2-01 añadió DA-5 y CA-11 (exclusión de `tests/db/schema/**`), sin nueva revisión por ser una línea de configuración con su prueba.

Preguntas del revisor para Dani, que van en el resumen de la puerta: permiso para instalar Chromium, y que la parte SMOKE de CA-4 se demuestre con la salida de una ejecución local en `07-verification.md`, fuera de `tdd`.
