# Especificación · T1-04 · Infraestructura de pruebas

> Fase 3. Qué debe cumplir el cambio, de forma verificable. Cita las especificaciones de `docs/` por id; no las copies. Lo aprobado es este fichero, el plan y los documentos de §7, con sus hashes.

## 1. Objetivo

Que cada uno de los cuatro niveles automáticos (U, DB, E2E y SMOKE) tenga un comando, una configuración que cumple [TEST_PLAN](../../docs/TEST_PLAN.md) §2.1 y una prueba trivial en verde, para que las tareas siguientes puedan trabajar con TDD y registrar `tdd red|green`. Contexto: [01-discovery.md](01-discovery.md); impacto: [02-impact.md](02-impact.md).

## 2. Requisitos

| Id | Requisito | Existente, nuevo o modificado | Dónde se define |
| --- | --- | --- | --- |
| — | Niveles, herramientas y entornos de prueba | Existente | ACCEPTANCE_TESTS §1 · TEST_PLAN §2 |
| — | Id del escenario en el título de cada prueba | Existente (TEST_PLAN §1, punto 4); concretado | TEST_PLAN §2.1 (nueva) |
| — | Sin reintentos en U y DB; uno como máximo en E2E | Existente | TEST_PLAN §9 |
| — | Los worktrees de `.worktrees/` no contaminan el checkout principal | Existente | MVP_SCOPE §6.1 · DEV_FLOW §8 |
| TP-20 | Prueba complementaria de la infraestructura de pruebas | Nueva (DA-1) | TEST_PLAN §3.2 |
| REV-08 | Revisión de la convención documentada | Nueva (DA-1) | TEST_PLAN §3.2 |

Ningún RF, RNF, RN, INV ni SEC nuevo o modificado: la tarea es habilitadora.

## 3. Criterios de aceptación

Incorporan los cuatro criterios de la ficha de T1-04: el primero se reparte entre CA-1 a CA-4; el segundo, en CA-4 a CA-6; el tercero, en CA-9; el cuarto, en CA-7.

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado el repositorio sin Supabase arrancado, cuando se ejecuta `npm run test:unit`, entonces Vitest ejecuta solo el proyecto `unit` (`tests/unit/**/*.test.ts`), la prueba trivial «TP-20 …» pasa y el proceso sale con 0. | TP-20 | U |
| CA-2 | Dado el repositorio sin Supabase arrancado, cuando se ejecuta `npm run test:db`, entonces Vitest ejecuta solo el proyecto `db` (`tests/db/**/*.test.ts`), con los ficheros en serie, la prueba trivial «TP-20 …» pasa sin abrir conexión y el proceso sale con 0. | TP-20 | DB |
| CA-3 | Dado que `E2E_BASE_URL` no está definida y el puerto 3000 está libre, cuando se ejecuta `npm run test:e2e`, entonces Playwright compila y arranca la app con `next build && next start`, la prueba «TP-20 …» pide `/` y recibe una respuesta final con estado menor que 400 y tipo `text/html`, y el proceso sale con 0. | TP-20 | E2E |
| CA-4 | Dada la app arrancada en local con `next start`, cuando se ejecuta `npm run test:smoke` con `SMOKE_BASE_URL=http://localhost:3000`, entonces la prueba «TP-20 …» de `tests/smoke/` pide la URL base y recibe una respuesta final con estado menor que 400 y tipo `text/html`, sin que Playwright arranque ningún servidor. Y dado `SMOKE_BASE_URL` sin definir, cuando se carga `playwright.smoke.config.ts`, entonces lanza un error cuyo mensaje nombra `SMOKE_BASE_URL`. La parte en verde contra la app local se demuestra con la salida literal en `07-verification.md`; contra producción la ejecuta AT-40 (T8-05). | TP-20 | SMOKE, U |
| CA-5 | Dada `E2E_BASE_URL=http://127.0.0.1:4000`, cuando se carga `playwright.config.ts`, entonces `use.baseURL` vale esa URL y no hay `webServer`. Sin la variable, `use.baseURL` es `http://localhost:3000` y el `webServer` ejecuta `npm run build && npm run start` en ese puerto, con `reuseExistingServer` a `true` sin `CI` y a `false` con `CI` definida. | TP-20 | U |
| CA-6 | Dado `playwright.config.ts`, cuando se carga, entonces solo tiene el proyecto `e2e`, con `testDir` en `tests/e2e` y `testMatch` limitado a `*.spec.ts`, y ninguno llamado `smoke` ni que apunte a `tests/smoke`. Por tanto `npx playwright test` y `npm run test:e2e` nunca ejecutan el humo, tampoco en CI. | TP-20 | U |
| CA-7 | Dado `vitest.config.ts`, cuando se carga, entonces cada proyecto (`unit` y `db`) tiene un `include` dentro de su carpeta de `tests/` y un `exclude` que contiene `**/.worktrees/**`, y ningún patrón de `include` recoge `*.spec.ts`. Además, ejecutado dentro de un worktree (`.worktrees/t1-04`), `npx vitest list --project unit` lista sus propias pruebas: el `exclude` no las descarta por estar bajo una ruta absoluta con `.worktrees`. Esta segunda parte se demuestra con la salida literal en `07-verification.md`. | TP-20 | U, REV |
| CA-8 | Dadas las dos configuraciones, cuando se cargan, entonces Vitest tiene `allowOnly: false` y `retry: 0`; Playwright (las dos configuraciones) tiene `forbidOnly: true`; `playwright.config.ts` tiene `retries` 1 con `CI` definida y 0 sin ella; y `playwright.smoke.config.ts`, `retries` 0. | TP-20 | U |
| CA-11 | Dado `vitest.config.ts`, cuando se carga, entonces el `exclude` del proyecto `db` contiene `tests/db/schema/**`, y un fichero `*.test.ts` en `tests/db/schema/` no lo recoge `npm run test:db` (DA-5). | TP-20 | U |
| CA-10 | Dado `vitest.config.ts`, cuando se carga, entonces `resolve.tsconfigPaths` es `true`, y una prueba U que importa un módulo con el alias `@/` del `tsconfig.json` lo resuelve (DA-4). | TP-20 | U |
| CA-9 | Dados TEST_PLAN y el README, cuando se leen, entonces TEST_PLAN §2.1 recoge la convención (id al principio del título, extensiones, URL base, ejecución de una sola prueba) y el README lista los cuatro comandos y remite a §2.1. | REV-08 | REV |

## 4. Decisiones de diseño

| Id | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| DD-1 | Un único `vitest.config.ts` con `test.projects` `unit` y `db`; los scripts son `vitest run --project unit` y `vitest run --project db`. El proyecto `db` corre los ficheros en serie (`fileParallelism: false`). | Lo pide la ficha; Vitest 5 admite `test.projects` y `--project` (comprobado en la versión instalada, R-14). Las pruebas DB comparten una base de datos local. | Dos ficheros de Vitest: duplicaría las opciones comunes. |
| DD-2 | Pruebas solo en `tests/<nivel>/`; ninguna junto al código en `src/`. | ARCHITECTURE §4 ya las sitúa en `tests/`; así el `include` es estrecho y no puede recoger worktrees ni ficheros ajenos. | `src/**/*.test.ts`: más cómodo, pero abre el `include` a todo el árbol. |
| DD-3 | `*.test.ts` para Vitest y `*.spec.ts` para Playwright. | Ningún runner recoge las pruebas del otro, sin depender solo de las carpetas. | Una sola extensión con exclusiones por carpeta. |
| DD-4 | E2E solo con Chromium. | TP-09 (varios navegadores) está fuera del MVP (DM-03); un navegador acorta CI. | Los tres navegadores desde ahora. |
| DD-5 | La E2E y la de humo triviales solo comprueban que la URL base responde con HTML (estado final menor que 400), no textos de la página. | `/` es provisional (T1-02) y T2-12 la cambiará; la prueba no debe romperse por eso. | Comprobar el encabezado actual de la página. |
| DD-6 | Las comprobaciones de configuración (CA-5 a CA-8) son pruebas U que importan los ficheros de configuración. | Son deterministas, rápidas y protegen la configuración frente a cambios de T1-06, T2-07 o T2-08. | Revisión manual de los ficheros (REV). |
| DD-8 | Los tres ficheros de configuración solo importan tipos (`import type`) y exportan un objeto literal, sin `defineConfig` ni `devices` en tiempo de ejecución; el navegador se fija con `use.browserName: "chromium"`. | Las pruebas U de CA-5 a CA-8 importan esos ficheros desde Vitest; cargar `@playwright/test` dentro de Vitest choca porque los dos registran el mismo `expect` global («Cannot redefine property»). | `defineConfig` y `devices["Desktop Chrome"]`, que obligan a cargar `@playwright/test`. |
| DD-7 | `tests/smoke/` para las pruebas de humo, añadida a ARCHITECTURE §4 junto con los tres ficheros de configuración. | ARCHITECTURE §4 no tenía sitio para el nivel SMOKE de TEST_PLAN §2. | Dentro de `tests/e2e/`: mezclaría las dos configuraciones. |

## 5. Contratos

No usa ni cambia contratos (C-01 a C-10). T2-08 (C-02) añadirá al proyecto `db` su preparación y sus clientes sobre esta configuración, sin cambiar los scripts.

## 6. Fuera de alcance

Migrar al proyecto `db` de Vitest las pruebas `node --test` de T2-01 en `tests/db/schema/` (T2-08 o T2-10, a petición de Dani; se anota en `08-completion.md` §6). Lo de [01-discovery.md](01-discovery.md) § «Fuera de alcance»: conexión y factoría de las pruebas DB (T2-08), soporte E2E con Supabase y clasificador falso (T2-07, T4-04), CI e instalación de navegadores en el runner (T1-06), variables y `.env.example` (T1-05; `E2E_BASE_URL` y `SMOKE_BASE_URL` son de pruebas y se documentan en TEST_PLAN §2.1 y el README), lint de pruebas (T1-03), varios navegadores y accesibilidad (T7-03).

## 7. Documentos de especificación afectados

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |
| `docs/TEST_PLAN.md` | Borrador v1.6 | Borrador v1.7 | §2.1 nueva (convenciones de los runners y de los títulos); §3.2: TP-20 y REV-08; §10: TP-20 y REV-01 a REV-08. |
| `docs/ARCHITECTURE.md` | Borrador v1.3 | Borrador v1.4 | §4: `tests/smoke/`, `vitest.config.ts`, `playwright.config.ts` y `playwright.smoke.config.ts`. |
| `docs/TASK_BREAKDOWN.md` | Borrador v1.5 | Borrador v1.6 | Ficha de T1-04: «Pruebas» pasa de «Sin prueba propia» a TP-20 y REV-08. Los criterios no cambian. |
| `docs/TRACEABILITY_MATRIX.md` | Borrador v1.4 | Borrador v1.5 | §1: T1-04 sale de las tareas sin prueba propia (12 → 11). |

## 8. Decisiones abiertas

> **DA-1.** La ficha dice «Sin prueba propia», pero la convención exige un id en el título de cada prueba, también en las triviales. ¿Qué id llevan? **Propuesta:** una prueba complementaria nueva, TP-20, y REV-08 para la convención documentada, como hizo T1-09 con TP-19 y REV-03; las pruebas triviales se quedan en la suite como comprobación permanente de la infraestructura. Alternativa: titularlas con el id de la tarea (`T1-04 …`), que no es un id de prueba y T7-01 no sabría clasificar.

> **DA-2.** El `webServer` de Playwright es global: con `e2e` y `smoke` en el mismo fichero, `test:smoke` compilaría y arrancaría la app local antes de probar producción. **Propuesta:** dos ficheros, `playwright.config.ts` (proyecto `e2e`, el que usa Playwright por defecto) y `playwright.smoke.config.ts` (proyecto `smoke`, sin `webServer`, `test:smoke` = `playwright test -c playwright.smoke.config.ts`). Así «nunca corre en CI por defecto» queda garantizado por estructura, y los scripts no necesitan fijar variables (que no es portable entre Windows y Linux sin una dependencia nueva). Alternativa: un fichero con dos proyectos y `webServer` condicionado a una variable o a los argumentos del proceso, más frágil.

> **DA-4.** Las pruebas de T1-05, T3-01 y siguientes importarán módulos de `src/` con el alias `@/` del `tsconfig.json`, y Vitest no lo resuelve por defecto. Si no se decide aquí, la primera tarea que lo necesite tocará `vitest.config.ts` a la vez que el carril L2. **Propuesta:** activar `resolve.tsconfigPaths` de Vite (existe en la versión instalada; sin dependencias nuevas) en este cambio, con CA-10. Alternativa: dejarlo fuera de alcance y que lo añada la primera tarea que lo necesite.

> **DA-5.** T2-01 (carril L1, aprobado) escribe sus pruebas DB con `node --test` en `tests/db/schema/*.test.ts`. El proyecto `db` de Vitest las recogería y fallarían (no registran pruebas de Vitest), así que `npm run test:db` y el gate `db` de `verify` quedarían en rojo en cuanto se fusionen los dos cambios. Dani ha pedido que esas pruebas se migren al proyecto `db` en T2-08 o T2-10. **Propuesta:** excluir `tests/db/schema/**` del proyecto `db` hasta esa migración (CA-11), y anotar en `08-completion.md` §6 que la tarea que migre las pruebas quite la exclusión. Alternativa: limitar el `include` de `db` a otra carpeta (`tests/db/vitest/`), que obligaría a mover las pruebas después.

> **DA-3.** ¿Qué variable da la URL base de E2E? Ningún documento la nombra. **Propuesta:** `E2E_BASE_URL`, simétrica de `SMOKE_BASE_URL`; si está, Playwright no arranca la app y usa esa URL. Alternativa: `PLAYWRIGHT_BASE_URL`, más genérica pero ambigua con dos configuraciones.
