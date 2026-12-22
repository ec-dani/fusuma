# Verificación y revisión · CHG-009 · Verificación local rápida: la suite completa del harness pasa a la CI

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify CHG-009`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 19 |
| lint | `npm run lint` | ok | 24.1 |
| format | `npm run format:check` | ok | 8.9 |
| unit | `npm run test:unit` | ok | 44.4 |
| db | `npm run test:db` | ok | 255.9 |
| e2e | `npm run test:e2e` | no aplica | 0 |
| build | `npm run build` | ok | 14.6 |
| audit | `npm audit --audit-level=high` | ok | 4.5 |
| harness-tests | `node --test scripts/harness/test/ci-quality.test.ts scripts/harness/test/flow.test.ts scripts/harness/test/repo.test.ts scripts/harness/test/suite.test.ts scripts/harness/test/units.test.ts` | ok | 666.8 |
| harness | `node scripts/harness/cli.ts check --change CHG-009` | ok | 2.1 |

Commit verificado: `5f0ddd1c110e` · Árbol limpio: sí · Fecha (UTC): 2026-12-22T11:25:21Z
<!-- harness:gates:end -->

## 2. Criterios de aceptación

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| CA-1 | TP-19, HT-32 | Cumplido | Gate `harness-tests` y `unit` en verde sobre `5f0ddd1c110e`; prueba «un cambio solo en lib/zones.ts selecciona las ligeras y ninguna pesada» |
| CA-2 | TP-19, HT-32 | Cumplido | Pruebas de `lib/repo.ts` y de `test/helpers.ts` en `units.test.ts`, en verde |
| CA-3 | TP-19, HT-32 | Cumplido | Prueba del fichero de prueba cambiado y del fichero pesado, en verde |
| CA-4 | TP-19, HT-32 | Cumplido | Pruebas de «sin cambios del harness», orden de entrada y ficheros borrados, en verde |
| CA-5 | TP-19, HT-33 | Cumplido | Prueba de `verify` con repositorio de ejemplo; en el `verify` real de este cambio la salida lista la prueba omitida (`ci-db.test.ts`) |
| CA-6 | TP-19, HT-33 | Cumplido | Prueba de `--full-harness` con un fichero que falla y HC-09 |
| CA-7 | TP-19, HT-33 | Cumplido | Prueba que lee `harness.yml` y `.claude/settings.json` |
| CA-8 | REV-07, HV-08 | Cumplido | `git diff origin/main...HEAD` sin cambios en `.claude/settings.json`, `.githooks/`, `bashguard.ts`, `hooks.ts` ni `.github/workflows/`; `code-reviewer` lo confirma |
| CA-9 | REV-07, HV-08 | Cumplido | HARNESS_SPEC §6.3, DEFINITION_OF_DONE §2.5, DEV_FLOW §6, las skills `verification` y `dev-flow` y `CLAUDE.md` revisados por `code-reviewer` |
| CA-10 | REV-07, HV-08 | Pendiente | Manual: tras el PR, `quality` y `harness-consistency` en verde y, tras `done`, `harness-ready`; la salida de `gh pr checks` la pega Dani en el PR (DA-8) |

Tiempo real de `verify` en la máquina de Dani (DA-7): el gate `harness-tests` tardó 666,8 s, porque este cambio modifica `flow.test.ts`, `units.test.ts` y `helpers.ts` y por tanto se ejecutan las pruebas pesadas; la omisión se demuestra con HT-32 y HT-33, no con este `verify`. En otro cambio del harness que no toque esos ficheros, el gate no ejecuta `repo` ni `flow`.

## 3. Definition of Done

- §2 común: criterios con prueba (CA-1 a CA-9; CA-10 es manual y queda para el PR); gates `typecheck`, `lint`, `format`, `unit`, `db`, `build`, `audit`, `harness-tests` y `harness` en verde; TDD registrado (P1 a P6 con RED y GREEN; P4, P5 y P7 «no aplica» por ser documentación, comprobación o renumeración); HARNESS_SPEC v1.13, TEST_PLAN, DEFINITION_OF_DONE y DEV_FLOW con versión subida; sin dependencias nuevas; sin `.only`, `.skip` ni `.todo`.
- §2.5 CI en verde: pendiente de abrir el PR; no se da por verificado hasta que `quality` y `harness-consistency` pasen y no haya runs cancelados.
- §3 cambios `harness`: la guarda de push y de PR no se toca (CA-7 y CA-8).
- Nota de la ejecución: un primer `verify` sobre `2cc056e687d0` falló solo en `db` por un choque de entorno con otro carril; el mismo `test:db` pasó solo (36 ficheros, 92 pruebas, 312 s) y el `verify` definitivo salió en verde en todos los gates. `main` se integró antes de este `verify` (CHG-011, T2-09 y T3-06), con renumeración de ids a HT-32, HT-33 y HV-08 (DA-10).

## 4. Revisión de código

Veredicto: aprobado

- Bloqueantes: ninguno, en las dos revisiones (la primera, antes de integrar `main`; la segunda, sobre el diff integrado).
- Primera revisión, I1 a I4 y M1 a M4: resueltos en P6 (transitividad probada, JSDoc de `gateSpecs`, cita de DEV_FLOW y cobertura asumida en HARNESS_SPEC).
- Segunda revisión: I1 (secciones 2 a 6 sin rellenar) resuelto con este documento; I2 (el bloque de gates es de `5f0ddd1` y HEAD es posterior): solo hay commits de `changes/` entre ambos, que HC-09 tolera; `main` avanzó otra vez (T3-02, T4-10, T2-11) y, si se integra antes del PR, se repite `back`, `verify` y `advance`.
- M1 (`ci-db.test.ts` omitido como pesada): cobertura asumida, anotada para CHG-010 P1; la CI la ejecuta. M2 (P7 sin TDD): coherente, solo cambian títulos y comentarios.

## 5. Revisión de seguridad

No aplica: `security_review: not-required`; el cambio solo decide qué pruebas del harness se ejecutan en local y no toca permisos, secretos, base de datos, sesión ni clasificador; la regla `ask` de `git push` y `gh pr create` se mantiene (CA-7 y CA-8).

## 6. Ficheros fuera del alcance del plan

`scripts/harness/test/helpers.ts`: `baseEnv` borra `NODE_TEST_CONTEXT`; sin eso un `node --test` lanzado desde una prueba heredaba el contexto del ejecutor y salía siempre con 0, y la prueba de `--full-harness` (CA-6) no podía fallar. Es un auxiliar de pruebas del mismo alcance; anotado con `note` y revisado por `code-reviewer`. El resto de ficheros está en los «Ficheros» del plan, en la §7 de la especificación o son los registros del cambio y `changes/INDEX.md`.
