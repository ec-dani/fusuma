# Verificación y revisión · CHG-005 · Reverificar un cambio en completion tras integrar main

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify CHG-005`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 9.1 |
| lint | `npm run lint` | ok | 8.4 |
| format | `npm run format:check` | no disponible | 0 |
| unit | `npm run test:unit` | ok | 4.4 |
| db | `npm run test:db` | ok | 2.5 |
| e2e | `npm run test:e2e` | no aplica | 0 |
| build | `npm run build` | ok | 14.9 |
| audit | `npm audit --audit-level=high` | ok | 4.2 |
| harness | `node scripts/harness/cli.ts check --change CHG-005` | ok | 1.3 |

Commit verificado: `6ecaa58b047c` · Árbol limpio: sí · Fecha (UTC): 2026-12-20T22:43:01Z
<!-- harness:gates:end -->

## 2. Criterios de aceptación

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| CA-1 | TP-19 HT-27 «back desde completion vuelve a verification y conserva la aprobación y 08-completion.md» | verde | gate unit/harness, commit verificado `3afba89` |
| CA-2 | TP-19 HT-27 «tras un rebase…», «tras integrar main con merge…» y «con un commit verificado inexistente…» | verde | ídem |
| CA-3 | TP-19 HT-27 «back falla con HC-01 fuera de verification y completion…» | verde | ídem |
| CA-4 | Suite completa `node --test "scripts/harness/test/*.test.ts"` (cerrada en `task done P3`) | verde | gate harness y registro de P3 en `06-tdd-log.md` |
| CA-5 | REV-03: `git grep -n -E "back\|rebase\|reopen" -- CLAUDE.md .claude changes/README.md docs/process/DEV_FLOW.md scripts/harness/lib` | cumplido | Revisión de `code-reviewer` (§4): sin frases que digan que `back` solo va a implementation ni que integrar main exija `reopen`; CLI, HARNESS_SPEC §3.2, §4.3 y §6, DEV_FLOW §6, skills `dev-flow` y `verification` coherentes |

## 3. Definition of Done

- §2 (lista común): cumplido. Alcance respetado (§6 de este fichero), pruebas con el id en el título (`TP-19 HT-27`), sin `.only`/`.skip`/`.todo`, gates en verde (§1), commits pequeños con `[CHG-005]`, sin secretos ni dependencias nuevas.
- §3.5 (scripts): cumplido. TypeScript sin dependencias, mensajes que explican cómo desbloquear (HR-08) y pruebas deterministas con repositorios temporales.
- §4: sin excepciones.

## 4. Revisión de código

Veredicto: aprobado

Sin bloqueantes. Observaciones:

- O1 (`scripts/harness/lib/zones.ts:156`, la denegación de escribir código en `completion` dice «vuelve con `back`»; ahora haría falta dos `back` hasta implementation): no bloquea y el fichero no está en el plan. Se anota como trabajo nuevo en `08-completion.md` §6.
- O2 y O3: coherentes con el plan y con la fase.

## 5. Revisión de seguridad

No aplica: `security_review: not-required`; el cambio no toca rutas de `SENSITIVE_GLOBS` ni un SEC crítico y no relaja ninguna guarda (HC-09 conserva su regla).

## 6. Ficheros fuera del alcance del plan

- `docs/HARNESS_SPEC.md` y `docs/process/DEV_FLOW.md`: no están en los «Ficheros» de las tareas, pero sí en la §7 de la especificación aprobada (v1.6 y v1.5, cambio `harness`).
- `changes/**` e `changes/INDEX.md`: registro del cambio.
