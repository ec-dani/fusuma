# Verificación y revisión · CHG-006 · Reverificar un cambio en done con el PR sin fusionar

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify CHG-006`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 16.6 |
| lint | `npm run lint` | ok | 25.5 |
| format | `npm run format:check` | no disponible | 0 |
| unit | `npm run test:unit` | ok | 6.8 |
| db | `npm run test:db` | ok | 3.1 |
| e2e | `npm run test:e2e` | no aplica | 0 |
| build | `npm run build` | ok | 17.1 |
| audit | `npm audit --audit-level=high` | ok | 7.9 |
| harness | `node scripts/harness/cli.ts check --change CHG-006` | ok | 1.1 |

Commit verificado: `fedc45b58d37` · Árbol limpio: sí · Fecha (UTC): 2026-12-21T00:29:04Z
<!-- harness:gates:end -->

## 2. Criterios de aceptación

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| CA-1 | TP-19 HT-28 «back desde done con el PR sin fusionar vuelve a verification y conserva la aprobación, 07 y 08» | verde | gate unit/harness, commit verificado `fedc45b` |
| CA-2 | TP-19 HT-28 «en done tras integrar main con merge…» y «en done con un commit verificado inexistente…» | verde | ídem |
| CA-3 | TP-19 HT-28 «back desde un done ya fusionado en la rama base, o sin rama base…» y TP-19 HT-27 «back falla con HC-01 fuera de verification y completion…» | verde | ídem |
| CA-4 | Suite completa `node --test "scripts/harness/test/*.test.ts"` (cerrada en `task done P3`); HT-01 a HT-27 sin cambios de expectativas | verde | gate harness y registro de P3 en `06-tdd-log.md` |
| CA-5 | REV-03: `git grep -n -i -E "done.*(terminal\|cerrado)\|back.*(solo\|únicamente)" -- CLAUDE.md .claude changes/README.md docs/process/DEV_FLOW.md docs/HARNESS_SPEC.md scripts/harness/lib` | cumplido | Revisión de `code-reviewer` (§4): ayuda del CLI, mensaje de `back`, ayuda de HC-09, denegación de `zones.ts`, skills `dev-flow` y `verification`, DEV_FLOW §6 y HARNESS_SPEC §3.2, §4.3 y §6 describen el mismo camino y el significado de `done` |

## 3. Definition of Done

- §2 (lista común): cumplido. Alcance respetado (§6), pruebas con el id en el título (`TP-19 HT-28`), sin `.only`/`.skip`/`.todo`, gates en verde (§1), commits pequeños con `[CHG-006]`, sin secretos ni dependencias nuevas.
- §3.5 (scripts): cumplido. TypeScript sin dependencias, la guarda falla en cerrado y explica cómo desbloquear (HR-08), pruebas deterministas con repositorios temporales.
- §4: sin excepciones.

## 4. Revisión de código

Veredicto: aprobado

Sin bloqueantes ni importantes. Menores:

- M1 (`assertNotMerged` usa `repo.show`, que devuelve `null` ante cualquier error de `git show`, no solo si falta el fichero): DA-3 solo exige fallar en cerrado sin rama base, y eso está cubierto. Se anota como trabajo nuevo en `08-completion.md` §6 (distinguir «no existe» de «error de git»).
- M2 (`HEAD~2` en la prueba del merge depende del número de commits del flujo): determinista hoy; el comentario lo explica.
- M3 (RED y GREEN con ejecutor no reconocido para `node:test`): propio del harness, no del cambio; los RED se comprobaron a mano antes del código (P1 falló por HC-01 en `back`, P2 por la ayuda de HC-09).

## 5. Revisión de seguridad

No aplica: `security_review: not-required`; no toca `SENSITIVE_GLOBS` ni un SEC crítico y no relaja ninguna guarda (HC-09 conserva su regla; la nueva transición tiene guarda).

## 6. Ficheros fuera del alcance del plan

- `docs/HARNESS_SPEC.md` y `docs/process/DEV_FLOW.md`: en la §7 de la especificación aprobada (v1.7 y v1.6, cambio `harness`).
- `changes/**` e `changes/INDEX.md`: registro del cambio.
