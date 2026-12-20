# Impact analysis · T1-04 · Infraestructura de pruebas

> Fase 2. Qué toca el cambio, con ids y secciones concretas. Cada dimensión se responde o se marca «No aplica: <motivo>».

## Requisitos

- No cumple ni cambia ningún RF, RN ni INV: es una tarea habilitadora (ficha: «Cubre: Habilitadora»).
- Habilita la verificación de todos los requisitos con prueba automática: los 40 AT automáticos de ACCEPTANCE_TESTS y TP-01 a TP-18 (TEST_PLAN §3). Sin este cambio ninguno puede pasar por `tdd red|green`.
- RNF-01 (TypeScript estricto): los ficheros de configuración y las pruebas son TypeScript y entran en `npm run typecheck` (el `tsconfig.json` incluye `**/*.ts`). No se relaja nada.
- RNF-07 (historial legible): sin efecto directo; los commits siguen el formato de IMPLEMENTATION_PLAN §7.
- TEST_PLAN §1, punto 4 (id en el título) y §9 (sin reintentos en U y DB; como máximo uno en E2E): se aplican en la configuración de los runners.

## Arquitectura

- ARCHITECTURE §4 (estructura): usa `tests/unit/`, `tests/db/` y `tests/e2e/`, que ya existen vacías. Falta una carpeta para las pruebas de humo: se propone `tests/smoke/` y se actualiza §4 (especificación §4 y §7).
- Ficheros nuevos en la raíz: configuración de Vitest y de Playwright. Ninguno está en `src/`, así que no afecta a las reglas de importación de ARCHITECTURE §4 (dominio y servicios sin Next).
- `package.json`, sección `scripts`: cuatro líneas nuevas (`test:unit`, `test:db`, `test:e2e`, `test:smoke`). Sin dependencias nuevas: Vitest 5.1.2 y `@playwright/test` 1.66.1 ya están con versión exacta (T1-02, DP-15).
- `.gitignore`: ya ignora `/test-results/`, `/playwright-report/` y `/blob-report/`. No cambia.
- Ninguna decisión AD cambia. AD-07 y el resto no se tocan.

## Modelo de datos

No aplica: no hay tablas, funciones, vistas, políticas ni migraciones. El proyecto `db` de Vitest solo se declara; la conexión a Supabase local y la factoría llegan con T2-08 (C-02). Este cambio no toca `supabase/` (carril L1).

## Seguridad

- No toca ningún control SEC, la sesión, las Server Actions, la clave secreta ni el clasificador. `security_review: not-required` es correcto.
- Las pruebas no leen secretos ni llaman al modelo real (DEFINITION_OF_DONE §2.3). La prueba E2E trivial arranca la app sin variables de Supabase, que hoy no las necesita para la página `/`.
- `SMOKE_BASE_URL` apunta a la URL pública; no es un secreto. La prueba de humo trivial solo hace un GET y no escribe nada.
- Superficie nueva: ninguna en la aplicación.

## Clasificador IA

No aplica: no toca el contrato C-06, el prompt, el esquema, el modelo ni la evaluación. El clasificador falso (C-07) es de T4-04.

## Funcionalidades afectadas

- Ninguna pantalla ni flujo de usuario cambia.
- Cambia el flujo de desarrollo: aparecen los comandos `npm run test:unit|db|e2e|smoke`, que el harness ya espera (HARNESS_SPEC §6.2: los gates `unit`, `db` y `e2e` pasan de «no disponible» a ejecutarse cuando existe el script). Desde la fusión, `verify` de cualquier cambio ejecutará `unit` siempre, y `db` o `e2e` según los ficheros que toque.
- El README documenta los comandos (DEFINITION_OF_DONE §2.5: cambian los scripts).
- Ningún AT existente puede romperse: todavía no hay pruebas.

## Dependencias y contratos

- Depende de T1-02, fusionada en la base inicial (`650cff1`). Puede implementarse en cuanto se apruebe.
- No usa ni cambia contratos C-01 a C-10. Prepara el terreno de C-02 (T2-08), que añadirá al proyecto `db` su preparación y sus clientes sin cambiar los scripts.
- Bloquea a T1-05, T1-06, T1-07, T1-10, T3-01 (DM-05) y al carril L2 entero (MVP_SCOPE §6.3).
- Choques (IMPLEMENTATION_PLAN §6.4, MVP_SCOPE §6.4): `package.json` (`scripts`) lo tocan también T1-03 y T2-07 (L3, después que esta) y T4-10 y T5-03 (L2); conflicto trivial al rebasar. L1 (T2-01, en curso) trabaja en `supabase/` y `tests/db/`: este cambio añade un fichero en `tests/db/` (la prueba trivial), sin tocar ningún fichero existente. Se avisará al carril L1 de que existe.
- T2-08 escribirá en `tests/db/` y quizá en la configuración de Vitest (preparación global del proyecto `db`): tendrá que partir de esta configuración.

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| R-14 (cambios de API en versiones recientes): Vitest 5 y Playwright 1.66 pueden diferir de lo conocido. | La configuración se escribe contra los tipos instalados (`node_modules/vitest/dist/*.d.ts`, `vitest --help`). Comprobado ya: Vitest 5 admite `test.projects` y `--project <nombre>`. |
| Nuevo: Chromium revisión 1260, el que exige Playwright 1.66.1, no está instalado en la máquina de Dani; hay revisiones 1161 y 1217. | `npx playwright install chromium` antes de la tarea E2E. Es la descarga de un binario de Chromium desde el CDN de Playwright, así que la confirma Dani. En CI la instala T1-06. |
| Nuevo: el `webServer` de Playwright es global; si `smoke` comparte fichero con `e2e`, cada ejecución de humo compilaría y arrancaría la app local. | DA-2 de la especificación: dos ficheros de configuración. |
| Nuevo: la prueba E2E trivial depende de `next build`, que tarda y puede fallar por causas ajenas. | La prueba solo comprueba que `/` responde con HTML; no comprueba textos provisionales de T1-02 que T2-12 cambiará. |
| IR-08 (E2E inestables): se aplica TEST_PLAN §9 desde el principio (`retries` 1 solo en CI para E2E, 0 en U y DB). | Configuración en la especificación §4. |
| Nuevo: Vitest recogería pruebas de otros worktrees si su `include` fuese `**/*.test.ts`. | `include` limitado a `tests/unit/` y `tests/db/` y `exclude` explícito de `**/.worktrees/**`, comprobado por una prueba. |

## Skills aplicadas

- `dev-flow` y `sdd-workflow`: fases, plantillas y forma de citar por id.
- `tdd-workflow` (§ comando por tarea): el `Comando` de cada tarea debe ejecutar solo sus pruebas en segundos; por eso los scripts aceptan una ruta (`npm run test:unit -- <fichero>`).
- `supabase-security` y `ai-classification`: no aplican (sin base de datos ni clasificador).
