# Verificación y revisión · CHG-010 · Verificación local: solo las pruebas de base de datos de la tarea, la suite completa en la CI

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify CHG-010`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 22.8 |
| lint | `npm run lint` | ok | 29.6 |
| format | `npm run format:check` | ok | 13.9 |
| unit | `npm run test:unit` | ok | 77.8 |
| db | `npm run test:db (sin pruebas relacionadas)` | no aplica | 0 |
| e2e | `npm run test:e2e` | no aplica | 0 |
| build | `npm run build` | ok | 51.3 |
| audit | `npm audit --audit-level=high` | ok | 26.2 |
| harness-tests | `node --test scripts/harness/test/ci-db.test.ts scripts/harness/test/ci-quality.test.ts scripts/harness/test/flow.test.ts scripts/harness/test/repo.test.ts scripts/harness/test/suite.test.ts scripts/harness/test/units.test.ts` | ok | 2034.2 |
| harness | `node scripts/harness/cli.ts check --change CHG-010` | ok | 16.2 |

Commit verificado: `8a8e768ecebc` · Árbol limpio: sí · Fecha (UTC): 2026-12-22T15:18:42Z
<!-- harness:gates:end -->

## 2. Criterios de aceptación

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| CA-1 | TP-19, HT-36 | Cumplido | `units.test.ts`: fichero propio, auxiliar sin extensión, transitividad y ciclo; gates `unit` y `harness-tests` en verde sobre `a808ebd1f22e` |
| CA-2 | TP-19, HT-36 | Cumplido | `units.test.ts`: `src/` por ruta relativa y por `@/`, selección vacía si nadie lo importa, y directorio con `index.ts` con el lector real (P5, hallazgo B1) |
| CA-3 | TP-19, HT-36 | Cumplido | `units.test.ts`: ocho disparadores de suite completa y el indicador `full` |
| CA-4 | TP-19, HT-36 | Cumplido | `units.test.ts`: orden de entrada, ficheros borrados y solo borrados |
| CA-5 | TP-19, HT-37 | Cumplido | `flow.test.ts`: cambio solo en `scripts/harness` o en `scripts/eval-classifier.ts` deja `db` en «no aplica»; el `verify` real de este cambio también lo dejó así. La prueba DB borrada se prueba en HT-36 porque borrar un fichero de pruebas lo frena otra regla del ejemplo |
| CA-6 | TP-19, HT-37 | Cumplido | `flow.test.ts`: comando `npm run test:db -- tests/db/a.test.ts`, anotación de omitidas y mensaje de la CI |
| CA-7 | TP-19, HT-37 | Cumplido | `flow.test.ts`: `--full-db` ejecuta `npm run test:db`, un fichero que falla deja `db` en «falla» y un bloque sin la fila `db` falla HC-09 |
| CA-8 | TP-19, HT-37 | Cumplido | `flow.test.ts` lee `.claude/settings.json` (`ask` de `git push` y `gh pr create`) y `db.yml` (`supabase db reset` y `npm run test:db`); el diff no toca `.claude/settings.json`, `.githooks/`, `bashguard.ts`, `hooks.ts` ni `.github/workflows/` |
| CA-9 | REV-03, HV-10 | Cumplido | HARNESS_SPEC §6 y §6.2, skill `verification`, `CLAUDE.md` y DEFINITION_OF_DONE §2.5 revisados por `code-reviewer` |
| CA-10 | REV-03, HV-10 | Pendiente | Manual: tras el PR, el job `db` pasa con la suite completa y sigue en el ruleset; la salida la aporta Dani en el PR |

## 3. Definition of Done

- §2 común: criterios con prueba (CA-1 a CA-9; CA-10 es manual); gates `typecheck`, `lint`, `format`, `unit`, `build`, `audit`, `harness-tests` y `harness` en verde, `db` «no aplica» (el cambio solo toca el harness); HARNESS_SPEC v1.15, TEST_PLAN v1.11 y DEFINITION_OF_DONE v1.5 con versión subida; sin dependencias nuevas; sin `.only`, `.skip` ni `.todo`.
- §2.5 CI en verde: pendiente de abrir el PR; no se da por verificado hasta que `quality`, `db` y `harness-consistency` pasen.
- §3 cambios `harness`: la guarda de push y de PR no se toca (CA-8).
- TDD: P1, P2 y P5 con RED y GREEN. P3 pasó a «TDD no aplica» durante la implementación: el parseo de `--full-db` y la rama `fullDb` salieron en P2 al compartir `gateSpecs`, así que su RED no podía fallar; sus pruebas (CA-7 y CA-8) fallarían sin ese código. P4 es documentación. La desviación consta en el plan y en la bitácora.
- Nota de la ejecución: el primer `verify` salió en verde sobre `34ea026d5eb2`; tras el hallazgo B1 se hizo P5 y se repitió `verify` sobre `a808ebd1f22e` (todos los gates en verde, `harness-tests` 768,5 s). Los dos con el candado de la base de datos tomado y liberado.

## 4. Revisión de código

Veredicto: aprobado

- Primera pasada: cambios necesarios. B1 (bloqueante): un import de directorio sin extensión (`@/server/config` → `config/index.ts`) lanzaba EISDIR en el lector real del gate `db`; resuelto en P5 con `readFileIfFile` y la prueba HT-36 del lector real. Segunda pasada: aprobado, sin bloqueantes ni importantes.
- Riesgos aceptados, sin cambiar criterios (propuesta de cambio aparte si Dani los quiere cerrar):
  - I1: el predicado de CA-5 no cuenta como disparador `src/domain/**` ni los ficheros de configuración (`package.json`, `package-lock.json`, `tsconfig.json`, `vitest.config.ts`), y `verify --full-db` en una rama sin disparador no ejecuta nada. Esos casos solo los ve el job `db` de la CI.
  - M1: el cierre estático no ve imports con extensión `.js` ni `vi.mock('@/…')`; el repositorio no los usa hoy.
  - M5: con muchas pruebas seleccionadas, el comando puede acercarse al límite de longitud de línea de Windows.
  - M6: la prueba de B1 llama directamente a `readFileIfFile`; si `verify.ts` volviera a `readTextIfExists`, no fallaría. Falta la prueba de integración `HT-37 verify resuelve …` que citaba P5; se propone en un cambio posterior.
  - M7: el RED de P5 se registró solo por código de salida (la función aún no existía), sin reproducir el EISDIR literal.

## 5. Revisión de seguridad

No aplica: `security_review: not-required`; el cambio solo decide qué pruebas de base de datos ejecuta `verify` en local y no toca permisos, secretos, migraciones, sesión ni clasificador; la regla `ask` de `git push` y `gh pr create` se mantiene (CA-8).

## 6. Ficheros fuera del alcance del plan

`CLAUDE.md` y `.claude/skills/verification/SKILL.md` (P4, en el plan); `scripts/harness/lib/harnesstests.ts` con `readFileIfFile` y `scripts/harness/lib/verify.ts` (P1, P2 y P5, en el plan); `scripts/harness/cli.ts` (P2, en el plan por `--full-db`). `scripts/harness/test/flow.test.ts` está en el plan de P5 pero no se tocó en P5 (M6). `docs/TEST_PLAN.md` y `docs/DEFINITION_OF_DONE.md` están en la §7 de la especificación. Ficheros que no están en los «Ficheros» de ninguna tarea: ninguno más.
