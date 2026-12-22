# Verificación y revisión · CHG-009 · Verificación local rápida: la suite completa del harness pasa a la CI

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify CHG-009`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 27.7 |
| lint | `npm run lint` | ok | 36.3 |
| format | `npm run format:check` | ok | 5.5 |
| unit | `npm run test:unit` | ok | 27.9 |
| db | `npm run test:db` | ok | 4 |
| e2e | `npm run test:e2e` | no aplica | 0 |
| build | `npm run build` | ok | 27.3 |
| audit | `npm audit --audit-level=high` | ok | 9.1 |
| harness-tests | `node --test scripts/harness/test/ci-quality.test.ts scripts/harness/test/flow.test.ts scripts/harness/test/repo.test.ts scripts/harness/test/suite.test.ts scripts/harness/test/units.test.ts` | ok | 892.3 |
| harness | `node scripts/harness/cli.ts check --change CHG-009` | ok | 4 |

Commit verificado: `861076d81419` · Árbol limpio: sí · Fecha (UTC): 2026-12-21T22:10:23Z
<!-- harness:gates:end -->

## 2. Criterios de aceptación

<!-- RELLENAR: cada CA de la especificación, la prueba que lo demuestra y su resultado en la última ejecución (gate y commit). -->

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |

## 3. Definition of Done

<!-- RELLENAR: DEFINITION_OF_DONE §2 y la sección de §3 del tipo de tarea, punto por punto: cumplido (con evidencia), o no aplica (con motivo). -->

## 4. Revisión de código

<!-- RELLENAR: veredicto del subagente code-reviewer (aprobado / cambios necesarios), hallazgos por severidad y cómo se resolvió cada bloqueante. Formato del veredicto: «Veredicto: aprobado». -->

## 5. Revisión de seguridad

<!-- RELLENAR: veredicto del subagente security-reviewer si state.md dice security_review: required. Si no, «No aplica: <motivo>». -->

## 6. Ficheros fuera del alcance del plan

<!-- RELLENAR: cada fichero modificado que no está en los «Ficheros» del plan, con su justificación. Si no hay, escribe «Ninguno.» -->
