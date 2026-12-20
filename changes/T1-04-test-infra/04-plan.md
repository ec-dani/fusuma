# Plan · T1-04 · Infraestructura de pruebas

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Este fichero no cambia tras la aprobación: el progreso se registra en `state.md` y `06-tdd-log.md`.

## 1. Estrategia

Primero Vitest, porque desbloquea al carril L2 y porque las comprobaciones de configuración de Playwright (CA-5, CA-6, CA-8) son pruebas U que lo necesitan. Después Playwright `e2e` y, al final, `smoke`. El README cierra el cambio.

En cada tarea, RED es la prueba nueva ejecutada antes de que exista el script o la configuración: falla porque falta el runner, el proyecto o la opción que la prueba exige; GREEN añade lo mínimo. Las comprobaciones de configuración importan los propios ficheros de configuración (DD-6), con `vi.stubEnv` y `vi.resetModules` para las variables, sin red ni reloj.

Niveles: U para la configuración y la prueba trivial de Vitest; DB para la trivial del proyecto `db`, sin conexión; E2E para la trivial contra la app local; SMOKE para la trivial de humo, en verde contra la app local con evidencia en `07-verification.md` (CA-4).

## 2. Tareas

### P1 · Proyecto unit de Vitest

- **Depende de:** —
- **Ficheros:** `vitest.config.ts`, `package.json`, `tests/unit/test-infra.test.ts`, `tests/unit/vitest-config.test.ts`
- **Pruebas:** TP-20
- **Comando:** `npm run test:unit -- tests/unit/test-infra.test.ts tests/unit/vitest-config.test.ts`
- **TDD:** obligatorio
- **DoD:** §2
- **Hecho cuando:** `npm run test:unit` ejecuta solo `tests/unit/**/*.test.ts` y pasa; la prueba de configuración comprueba el `include`, `exclude` con `**/.worktrees/**`, que no recoge `*.spec.ts`, `allowOnly: false` y `retry: 0` del proyecto `unit` (CA-1, CA-7 y CA-8 en su parte de Vitest).

### P2 · Proyecto db de Vitest

- **Depende de:** P1
- **Ficheros:** `vitest.config.ts`, `package.json`, `tests/db/test-infra.test.ts`, `tests/unit/vitest-config.test.ts`
- **Pruebas:** TP-20
- **Comando:** `npm run test:db -- tests/db/test-infra.test.ts`
- **TDD:** obligatorio
- **DoD:** §2
- **Hecho cuando:** `npm run test:db` ejecuta solo `tests/db/**/*.test.ts`, en serie, y pasa sin Supabase arrancado; la prueba de configuración cubre también el proyecto `db` (CA-2, CA-7 y CA-8 para `db`), y `npm run test:unit` sigue en verde sin recoger `tests/db/`.

### P3 · Configuración de Playwright e2e

- **Depende de:** P1
- **Ficheros:** `playwright.config.ts`, `tests/unit/playwright-config.test.ts`
- **Pruebas:** TP-20
- **Comando:** `npm run test:unit -- tests/unit/playwright-config.test.ts`
- **TDD:** obligatorio
- **DoD:** §2
- **Hecho cuando:** la prueba comprueba que el único proyecto es `e2e` con `testDir` en `tests/e2e` y solo Chromium; `baseURL` y `webServer` según `E2E_BASE_URL` (CA-5, CA-6); `forbidOnly: true` y `retries` 1 con `CI` y 0 sin ella (CA-8).

### P4 · Prueba E2E trivial y script test:e2e

- **Depende de:** P3
- **Ficheros:** `package.json`, `tests/e2e/test-infra.spec.ts`
- **Pruebas:** TP-20
- **Comando:** `npm run test:e2e`
- **TDD:** obligatorio
- **DoD:** §2
- **Hecho cuando:** con el puerto 3000 libre y sin `E2E_BASE_URL`, `npm run test:e2e` compila, arranca la app y la prueba «TP-20 …» recibe HTML con estado final menor que 400 en `/` (CA-3). Requisito previo: Chromium de Playwright 1.66.1 instalado (riesgo 1).

### P5 · Configuración y prueba de humo

- **Depende de:** P3
- **Ficheros:** `playwright.smoke.config.ts`, `package.json`, `tests/smoke/test-infra.spec.ts`, `tests/unit/playwright-smoke-config.test.ts`
- **Pruebas:** TP-20
- **Comando:** `npm run test:unit -- tests/unit/playwright-smoke-config.test.ts`
- **TDD:** obligatorio
- **DoD:** §2
- **Hecho cuando:** la prueba U comprueba que sin `SMOKE_BASE_URL` la configuración lanza un error que la nombra; con ella, el único proyecto es `smoke`, `testDir` en `tests/smoke`, `baseURL` igual a la variable, sin `webServer`, `forbidOnly: true` y `retries` 0 (CA-4 en su parte U, CA-8). La parte SMOKE de CA-4 (`npm run test:smoke` contra `next start` local) se ejecuta en verificación con su salida literal.

### P6 · Convención en el README

- **Depende de:** P2, P4, P5
- **Ficheros:** `README.md`
- **Pruebas:** REV-08
- **Comando:** `node -e "const s=require('fs').readFileSync('README.md','utf8');for(const k of ['test:unit','test:db','test:e2e','test:smoke','E2E_BASE_URL','SMOKE_BASE_URL','TEST_PLAN.md'])if(!s.includes(k)){console.error('Falta '+k);process.exit(1)}"`
- **TDD:** no aplica: documentación; TEST_PLAN §2.1 ya está escrita en la especificación
- **DoD:** §2
- **Hecho cuando:** la sección de comandos del README lista los cuatro scripts, las dos variables de URL y remite a TEST_PLAN §2.1 (CA-9).

## 3. Orden y paralelismo

P1 → P2 → P3 → P4 → P5 → P6, una tarea en curso cada vez (CLAUDE.md). P2 y P3 solo dependen de P1, pero las dos tocan `package.json` o comparten la prueba de configuración; no compensa paralelizar un cambio de tamaño S.

## 4. Riesgos del plan

| # | Riesgo | Qué se hará |
| --- | --- | --- |
| 1 | Chromium revisión 1260, el de Playwright 1.66.1, no está instalado en la máquina de Dani. | Antes de P4 se pide a Dani permiso para ejecutar `npx playwright install chromium` (descarga desde el CDN de Playwright). Si no lo da, P4 queda bloqueada (`block`) y P5 y P6 siguen. |
| 2 | La API de Vitest 5 o de Playwright 1.66 difiere de lo esperado (R-14). | Se consulta la documentación y los tipos instalados; si una opción de CA-8 no existe con ese nombre, se `reopen` para ajustar la especificación en vez de improvisar. |
| 3 | Importar `playwright.config.ts` desde Vitest falla por cómo se resuelve `@playwright/test` en el proceso de Vitest. | Se aísla la construcción de la configuración en una función exportada del propio fichero de configuración y se prueba esa función. Si eso no basta, `reopen` y se pasa CA-5, CA-6 y CA-8 de Playwright a `npx playwright test --list` con evidencia. |
| 4 | `next build` falla o tarda en la máquina local por causas ajenas. | Se diagnostica aparte; la prueba E2E no se relaja. Con `E2E_BASE_URL` se puede probar contra una app ya arrancada. |
| 5 | El puerto 3000 está ocupado por otra sesión (otro worktree con `next dev`). | `reuseExistingServer` solo fuera de CI; en local, si el puerto está ocupado por otra app, se para la de esta sesión o se usa `E2E_BASE_URL`. |
| 6 | L1 añade ficheros a `tests/db/` en paralelo. | Este cambio solo añade `tests/db/test-infra.test.ts`; se avisa al carril L1 al fusionar. |

## 5. Definition of Done aplicable

DEFINITION_OF_DONE §2 (lista común). Ninguna sección de §3 aplica: no hay migraciones, Server Actions, servicios, interfaz, scripts de `scripts/`, prompt ni despliegue. Sin excepciones de §4. Para §2.5 (CI en verde): el pipeline de la aplicación llega con T1-06; hasta entonces cuenta `verify` en local.

## 6. Revisión previa

<!-- Se completa tras el subagente spec-reviewer. -->
