# Verificación y revisión · T2-11 · Clientes de Supabase y guardas de sesión

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify T2-11`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 24.7 |
| lint | `npm run lint` | ok | 26.5 |
| format | `npm run format:check` | ok | 8.4 |
| unit | `npm run test:unit` | ok | 46.5 |
| db | `npm run test:db` | ok | 390.7 |
| e2e | `npm run test:e2e` | ok | 45.6 |
| build | `npm run build` | ok | 27.7 |
| audit | `npm audit --audit-level=high` | ok | 6.1 |
| harness | `node scripts/harness/cli.ts check --change T2-11` | ok | 4.2 |

Commit verificado: `318a774ae9fd` · Árbol limpio: sí · Fecha (UTC): 2026-12-22T05:44:06Z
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
