# Verificación y revisión · T6-03 · Arnés E2E y job de CI

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify T6-03`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 121.5 |
| lint | `npm run lint` | ok | 185.1 |
| format | `npm run format:check` | ok | 91.6 |
| unit | `npm run test:unit` | falla | 245.6 |
| db | `npm run test:db` | falla | 2434.5 |
| e2e | `npm run test:e2e` | no aplica | 0 |
| build | `npm run build` | ok | 428.7 |
| audit | `npm audit --audit-level=high` | ok | 184.8 |
| harness-tests | `node --test scripts/harness/test/ci-bundle.test.ts scripts/harness/test/ci-e2e.test.ts scripts/harness/test/ci-quality.test.ts scripts/harness/test/suite.test.ts scripts/harness/test/units.test.ts` | ok | 31.7 |
| harness | `node scripts/harness/cli.ts check --change T6-03` | ok | 49.7 |

Commit verificado: `e7c5a70de658` · Árbol limpio: sí · Fecha (UTC): 2026-12-22T12:17:01Z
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
