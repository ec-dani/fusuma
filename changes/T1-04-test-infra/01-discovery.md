# Discovery · T1-04 · Infraestructura de pruebas

> Fase 1. Qué se quiere cambiar, por qué y qué problema resuelve. Todavía sin solución.

## Qué se quiere cambiar

Que cualquier tarea del proyecto pueda escribir una prueba en cualquiera de los cuatro niveles automáticos (U, DB, E2E y SMOKE de [ACCEPTANCE_TESTS](../../docs/ACCEPTANCE_TESTS.md) §1), verla fallar y verla pasar con un único comando por nivel, y que cada prueba se pueda trazar hasta su requisito por el id de su título.

## Por qué

- La regla de oro del proyecto es TDD con registro en el harness: `tdd red|green` ejecuta el `Comando` de cada tarea del plan (HARNESS_SPEC §6.1) y HC-08 exige ese registro. Sin Vitest y Playwright configurados no hay comando que ejecutar ([MVP_SCOPE](../../docs/MVP_SCOPE.md) §3, fila T1-04: «Sin Vitest y Playwright no hay TDD ni HC-08»).
- Los niveles y su herramienta ya están decididos: ACCEPTANCE_TESTS §1 y [TEST_PLAN](../../docs/TEST_PLAN.md) §2 (U y DB con Vitest, E2E y SMOKE con Playwright, E2E sobre `next build && next start`).
- TEST_PLAN §1, punto 4: una prueba por escenario con su id en el título, para que T7-01 compruebe automáticamente que existen todas.
- MVP_SCOPE §6.1 y DEV_FLOW §8: las sesiones en paralelo trabajan en worktrees dentro de `.worktrees/`, y el checkout principal no debe recoger sus pruebas.

## Problema que resuelve

Hoy `package.json` no tiene `test:unit`, `test:db`, `test:e2e` ni `test:smoke`, y `tests/` solo contiene `.gitkeep`. Vitest 5.1.2 y Playwright 1.66.1 están instalados (T1-02) pero sin configurar. `verify` marca los gates de pruebas como «no disponible» (HARNESS_SPEC §6.2).

Tareas bloqueadas por ello: T3-01 y T1-10 (DM-05: TP-11 y TP-07 necesitan Vitest), T1-05, T1-06 y T1-07, todo el carril L2 (MVP_SCOPE §6.3: «Desde que T1-04 está en `main`») y, en cadena, cualquier tarea con TDD.

## Origen

Ficha `T1-04 · Infraestructura de pruebas` de [TASK_BREAKDOWN](../../docs/TASK_BREAKDOWN.md) (F1, tamaño S, depende de T1-02, ya fusionada en la base inicial `650cff1`). Primera tarea del carril L3 (MVP_SCOPE §6.3), prioritaria porque desbloquea L2. Alcance literal: configurar Vitest (proyectos `unit` y `db`) y Playwright (proyectos `e2e` y `smoke`) con la convención de nombres que permite trazar cada prueba.

## Fuera de alcance

| Qué | Por qué o quién lo hace |
| --- | --- |
| Conexión a Supabase local, factoría y clientes autenticados de las pruebas DB | T2-08 (contrato C-02). La prueba trivial de nivel DB de este cambio no abre conexión. |
| Arrancar la app con Supabase y el clasificador falso en E2E (`CLASSIFIER_MODE=fake`, seed) | T2-07 (soporte E2E) y T4-04. Aquí E2E arranca la app tal como está. |
| Pipeline de CI que ejecuta estas pruebas e instala los navegadores en el runner | T1-06. |
| Variables de entorno de la aplicación y `.env.example` | T1-05. |
| Reglas de lint para pruebas (prohibir `.only` en el código) | T1-03 tiene el lint; aquí solo se configura el runner para rechazar `.only`. |
| Pruebas de varios navegadores (TP-09) y accesibilidad (TP-08) | T7-03, fuera del MVP (DM-03). |
| Cobertura de líneas en CI | TEST_PLAN §1, punto 6: informativa; la publica T1-06 si procede. |

## Preguntas abiertas

| # | Pregunta | Dónde se buscó | Qué pasa con ella |
| --- | --- | --- | --- |
| 1 | ¿Qué id llevan las pruebas triviales? La ficha dice «sin prueba propia», pero la convención exige un id en cada título. | TASK_BREAKDOWN, TEST_PLAN §3.2, ACCEPTANCE_TESTS | Pasa a la especificación como DA-1 (propuesta: una prueba complementaria nueva en TEST_PLAN §3.2). |
| 2 | ¿Qué variable da la `baseURL` de E2E? La ficha solo nombra `SMOKE_BASE_URL`. | ARCHITECTURE §7, TEST_PLAN §2, DEPLOYMENT_PLAN | DA-3 en la especificación. |
| 3 | ¿Un fichero de Playwright con dos proyectos o dos ficheros? El `webServer` de Playwright es global y arrancaría la app local también al ejecutar `smoke`. | Documentación de Playwright 1.66 | DA-2 en la especificación. |
| 4 | ¿Dónde viven las pruebas de humo? ARCHITECTURE §4 no tiene carpeta para ellas. | ARCHITECTURE §4, TEST_PLAN §2 | Decisión de diseño en la especificación (`tests/smoke/`) y ARCHITECTURE §4 actualizada. |
| 5 | El navegador que pide Playwright 1.66.1 (Chromium revisión 1260) no está instalado en esta máquina. | `node_modules/playwright-core/browsers.json`, `%LOCALAPPDATA%\ms-playwright` | Riesgo del plan: `npx playwright install chromium` es una descarga y necesita el permiso de Dani. |
