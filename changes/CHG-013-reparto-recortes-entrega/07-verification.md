# Verificación y revisión · CHG-013 · Reparto para la entrega: recortes del MVP y dependencias de T8

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify CHG-013`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 19.4 |
| lint | `npm run lint` | ok | 29 |
| format | `npm run format:check` | ok | 8 |
| unit | `npm run test:unit` | ok | 72.8 |
| db | `npm run test:db (sin pruebas relacionadas)` | no aplica | 0 |
| e2e | `npm run test:e2e` | no aplica | 0 |
| build | `npm run build` | ok | 65.8 |
| audit | `npm audit --audit-level=high` | ok | 42 |
| harness-tests | `node --test (sin pruebas afectadas)` | no aplica | 0 |
| harness | `node scripts/harness/cli.ts check --change CHG-013` | ok | 17.1 |

Commit verificado: `7cefa7500ee1` · Árbol limpio: sí · Fecha (UTC): 2026-12-22T23:03:23Z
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
