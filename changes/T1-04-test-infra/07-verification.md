# Verificación y revisión · T1-04 · Infraestructura de pruebas

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify T1-04`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 11.2 |
| lint | `npm run lint` | ok | 14.2 |
| format | `npm run format:check` | no disponible | 0 |
| unit | `npm run test:unit` | ok | 4.7 |
| db | `npm run test:db` | ok | 3.5 |
| e2e | `npm run test:e2e` | ok | 33.4 |
| build | `npm run build` | ok | 25.6 |
| audit | `npm audit --audit-level=high` | ok | 11.3 |
| harness | `node scripts/harness/cli.ts check --change T1-04` | ok | 3.7 |

Commit verificado: `752611276dee` · Árbol limpio: sí · Fecha (UTC): 2026-12-20T12:04:29Z
<!-- harness:gates:end -->

## 2. Criterios de aceptación

Las pruebas automáticas corrieron en `verify` sobre `752611276dee` (§1). Las evidencias manuales se tomaron sobre el mismo commit el 2026-12-20 entre las 12:06 y las 12:08 UTC; la salida literal está en §2.1.

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| CA-1 | TP-20 (`tests/unit/test-infra.test.ts`) | Pasa | Gate `unit`; §2.1 (a): `vitest list --project unit` solo lista ficheros de `tests/unit/`. |
| CA-2 | TP-20 (`tests/db/test-infra.test.ts`) | Pasa | Gate `db`, sin Supabase arrancado; la prueba comprueba que corre en el proyecto `db` y que este va en serie. §2.1 (b). |
| CA-3 | TP-20 (`tests/e2e/test-infra.spec.ts`) | Pasa | Gate `e2e` (33,4 s, con `next build && next start`). |
| CA-4 | TP-20 (`tests/smoke/test-infra.spec.ts`, `tests/unit/playwright-smoke-config.test.ts`) | Pasa | Parte U: gate `unit`. Parte SMOKE: §2.1 (c), `npm run test:smoke` contra `next start` local, autorizado por Dani en el hilo el 20/12/2026; sin la variable, error que nombra `SMOKE_BASE_URL`. |
| CA-5 | TP-20 (`tests/unit/playwright-config.test.ts`) | Pasa | Gate `unit`: casos de `E2E_BASE_URL` y `reuseExistingServer` con y sin `CI`. |
| CA-6 | TP-20 (`tests/unit/playwright-config.test.ts`, `playwright-smoke-config.test.ts`) | Pasa | Gate `unit`; §2.1 (d): `npx playwright test --list` solo lista el proyecto `e2e`. |
| CA-7 | TP-20 (`tests/unit/vitest-config.test.ts`) | Pasa | Gate `unit`; §2.1 (a): ejecutado dentro de `.worktrees/t1-04`, Vitest lista sus propias pruebas, así que el `exclude` no las descarta por la ruta absoluta. |
| CA-8 | TP-20 (las tres pruebas de configuración) | Pasa | Gate `unit`. |
| CA-9 | REV-08 | Cumple | `task done T1-04 P7` ejecutó la comprobación del README (registro #24); TEST_PLAN v1.7 §2.1 contiene la convención. |
| CA-10 | TP-20 (`tests/unit/vitest-config.test.ts`) | Pasa | Gate `unit`: `resolve.tsconfigPaths` y `import("@/app/page")`. |
| CA-11 | TP-20 (`tests/unit/vitest-config.test.ts`) | Pasa (configuración) | Gate `unit`: el `exclude` de `db` contiene `tests/db/schema/**`. La parte de comportamiento no se puede demostrar aún: `tests/db/schema/` no existe hasta que se fusione T2-01. Al rebasar sobre T2-01 se repetirá `vitest list --project db` (`08-completion.md` §6). |

### 2.1 Salida de las comprobaciones manuales

(a) `npx vitest list --project unit` (extracto: 19 pruebas, todas `[unit] tests/unit/…`):

```text
[unit] tests/unit/playwright-config.test.ts > Configuración de Playwright, proyecto e2e > TP-20 el único proyecto es e2e, en tests/e2e, solo *.spec.ts y con Chromium
[unit] tests/unit/test-infra.test.ts > Infraestructura de pruebas, nivel U > TP-20 el proyecto unit de Vitest ejecuta pruebas
[unit] tests/unit/vitest-config.test.ts > Configuración de Vitest, proyecto unit > TP-20 unit excluye los worktrees de .worktrees/
[unit] tests/unit/vitest-config.test.ts > Configuración de Vitest, proyecto db > TP-20 db excluye las pruebas node:test de T2-01 en tests/db/schema
```

(b) `npx vitest list --project db`:

```text
[db] tests/db/test-infra.test.ts > Infraestructura de pruebas, nivel DB > TP-20 el proyecto db ejecuta pruebas sin abrir conexión
[db] tests/db/test-infra.test.ts > Infraestructura de pruebas, nivel DB > TP-20 el proyecto db ejecuta sus ficheros en serie
```

(c) Con `npm run start` arrancado en local, `SMOKE_BASE_URL=http://localhost:3000 npm run test:smoke` (2026-12-20T12:06:33Z, commit `7526112`):

```text
Running 1 test using 1 worker

  ok 1 [smoke] › tests\smoke\test-infra.spec.ts:3:1 › TP-20 la URL de SMOKE_BASE_URL responde con HTML (1.0s)

  1 passed (3.2s)
```

Y `npm run test:smoke` sin la variable:

```text
Error: Falta SMOKE_BASE_URL: la URL pública contra la que se ejecuta el humo (TEST_PLAN §2.1).
```

(d) `npx playwright test --list`:

```text
Listing tests:
  [e2e] › tests\e2e\test-infra.spec.ts:3:1 › TP-20 la app local responde con HTML en la URL base
Total: 1 test in 1 file
```

## 3. Definition of Done

DEFINITION_OF_DONE §2. Ninguna sección de §3 aplica (plan §5).

| Punto | Estado | Evidencia |
| --- | --- | --- |
| §2.1 Criterios de la ficha | Cumple | Los cuatro criterios están repartidos en CA-1 a CA-9 (spec §3) y todos pasan (§2). |
| §2.1 Sin trabajo de otra tarea | Cumple | Conexión DB, soporte E2E, CI y `.env.example` quedan fuera; lo descubierto va a `08-completion.md` §6. |
| §2.1 Contratos | No aplica | No toca C-01 a C-10. |
| §2.2 TypeScript estricto | Cumple | Gate `typecheck`; sin `any` ni `@ts-ignore` (las pruebas tipan la configuración con tipos locales o `PlaywrightTestConfig`). |
| §2.2 Lint y formato | Cumple | Gate `lint`. `format:check` aún no existe (T1-03); los ficheros nuevos se formatearon con `prettier --write`. |
| §2.2 Sin código muerto ni `console.log` | Cumple | Revisado en el diff. |
| §2.2 Sin dependencias nuevas | Cumple | `package.json` solo cambia en `scripts`; `package-lock.json` intacto. Chromium se instaló con el permiso de Dani y no es una dependencia del repositorio. |
| §2.2 Identificadores en inglés, textos en español | Cumple | Variables y opciones en inglés; títulos de pruebas y mensajes en español. |
| §2.3 Pruebas de la ficha en verde con id | Cumple | TP-20 en los cuatro niveles; todos los títulos empiezan por `TP-20`. REV-08 hecha. |
| §2.3 Cada prueba se vio fallar | Cumple con desviación | P3, P4 y P6: RED con aserciones que fallan. P5: RED por script ausente, aceptado por código de salida. P1 y P2: con Vitest, el harness exige su informe y no acepta un script ausente, así que el RED se hizo con el script y una configuración mínima ya escritos. Tres pruebas no se vieron fallar: la trivial U, el `include` de `unit` y la DB «sin abrir conexión». Bitácora de `state.md`; se propone trabajo `harness` en `08-completion.md` §6. |
| §2.3 Camino de error | Cumple | Configuración de humo sin `SMOKE_BASE_URL` (prueba U y salida §2.1 c). |
| §2.3 Ninguna prueba desactivada | Cumple | No había pruebas previas de la aplicación; sin `.only`, `.skip` ni `.todo` (además, `allowOnly: false` y `forbidOnly: true`). |
| §2.3 Sin modelo real ni secretos | Cumple | Ninguna prueba lee secretos ni llama al modelo. |
| §2.4 Seguridad | Cumple / no aplica | Sin secretos ni entradas externas nuevas; sin logs de contenido; sin mensajes al usuario. |
| §2.5 PR con la plantilla | Pendiente | En completion. |
| §2.5 CI en verde | Cumple en local | El pipeline de la aplicación llega con T1-06; `verify` en verde (§1). CI del harness, en el PR. |
| §2.5 Revisado por otro agente | Ver §4 | |
| §2.5 Fusión squash | Pendiente | La hace Dani. |
| §2.5 README | Cumple | Comandos de prueba, `E2E_BASE_URL`, `SMOKE_BASE_URL`, instalación de Chromium y enlace a TEST_PLAN §2.1. |

## 4. Revisión de código

Subagente `code-reviewer` sobre el diff frente a `origin/main` en `19de40c`.

Veredicto: aprobado

Sin bloqueantes. Hallazgos y qué se hizo:

| Id | Severidad | Hallazgo | Resolución |
| --- | --- | --- | --- |
| I1 | Importante | El RED de P1 y P2 no es el del plan §1: se escribió la configuración mínima antes, y tres pruebas no se vieron fallar. La nota de P1 decía que aplicaba también a P5, y no fue así. | Desviación documentada en §3 (fila §2.3). Nota corregida con `note`. Trabajo `harness` propuesto en `08-completion.md` §6. |
| I2 | Importante | Aserciones no nulas `!` sin comentario en las pruebas (coding-standards §3). | No se puede corregir en este cambio: tras `back`, HC-19 no deja reabrir tareas `done` (limitación ya anotada por T1-09), y sin tarea en curso la zona de pruebas está cerrada. Se volvió a verification sin tocar código. Va a `08-completion.md` §6 como corrección para la siguiente tarea de L3 que toque estas pruebas. |
| M1 | Menor | La segunda mitad de CA-11 no tiene evidencia real: `tests/db/schema/` aún no existe. | Evidencia de CA-11 corregida en §2; se repetirá tras rebasar sobre T2-01. |
| M2 | Menor | La prueba DB repite la aserción de `fileParallelism` de la prueba U. | Se acepta: es lo que dio un RED real en P2. |
| M3 | Menor | El GREEN de P5 formateó la prueba E2E con prettier. | Se acepta: solo formato, sin cambio de comportamiento. |
| M4 | Menor | `trace: "retain-on-failure"` no lo pide ningún CA. | Se acepta: es inocuo y ayuda a diagnosticar fallos de E2E (IR-08). |

## 5. Revisión de seguridad

No aplica: `security_review: not-required`. El cambio no toca Supabase, la sesión, las Server Actions, secretos ni el clasificador (02-impact.md § Seguridad).

## 6. Ficheros fuera del alcance del plan

- `docs/TEST_PLAN.md`, `docs/ARCHITECTURE.md`, `docs/TASK_BREAKDOWN.md`, `docs/TRACEABILITY_MATRIX.md`: especificación del cambio (03-spec.md §7), confirmados antes de la aprobación.
