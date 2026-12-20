# Verificación y revisión · CHG-004 · Harness ligero: dos niveles de tarea y una sola aprobación

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify CHG-004`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 11.5 |
| lint | `npm run lint` | ok | 15.3 |
| format | `npm run format:check` | no disponible | 0 |
| unit | `npm run test:unit` | ok | 3.3 |
| db | `npm run test:db` | ok | 2 |
| e2e | `npm run test:e2e` | no aplica | 0 |
| build | `npm run build` | ok | 12.7 |
| audit | `npm audit --audit-level=high` | ok | 7 |
| harness | `node scripts/harness/cli.ts check --change CHG-004` | ok | 1.3 |

Commit verificado: `071dad86e712` · Árbol limpio: sí · Fecha (UTC): 2026-12-20T20:53:23Z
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
