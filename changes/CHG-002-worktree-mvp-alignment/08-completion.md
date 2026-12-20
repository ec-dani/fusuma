# Cierre · CHG-002 · Alinear CLAUDE.md y skills con DM-08 y una sola convención de worktrees

> Fase 8. Documentación, trazabilidad y estado del proyecto al día.

## 1. Resumen

Las instrucciones que leen las sesiones de Claude Code coinciden ya con DM-08: una tarea se prepara (fases 1 a 4) con sus dependencias en PR y solo su implementación espera a `main`. `next` propone solo tareas del MVP, C-09 incluye T3-12 en `CLAUDE.md` y todo worktree va en `.worktrees/<id>`, con `main` actualizado antes de crearlo y tras cada fusión y `npm ci` dentro. Es el paso 4 de MVP_SCOPE §6.2: con este cambio fusionado se pueden abrir los carriles L1 y L3.

## 2. Documentación actualizada

- `docs/process/DEV_FLOW.md` v1.3: §8, ruta única, `pull` de `main` (DA-3) y motivo completo de `npm ci` (DA-2).
- `docs/HARNESS_SPEC.md` v1.4: §3.5, ruta única; el CLI acepta cualquiera.
- `docs/TEST_PLAN.md` v1.6: REV-07.
- `docs/MVP_SCOPE.md` v1.2: §6.1 y §6.2, paso 4.
- Zona harness: `CLAUDE.md`, `.claude/skills/dev-flow/SKILL.md`, `phases.md`, `templates/02-impact.md` y `.claude/skills/sdd-workflow/SKILL.md`.
- README: sin cambios, no cambia el arranque ni los scripts.

## 3. Trazabilidad

| Origen | Cambio | Prueba |
| --- | --- | --- |
| DM-08 (MVP_SCOPE), DEFINITION_OF_DONE §1 | CLAUDE.md, dev-flow paso 0, sdd-workflow §3 (P1 a P3) | REV-07 (CA-2, CA-4, CA-6) |
| IMPLEMENTATION_PLAN §5, C-09 | CLAUDE.md (P1) | REV-07 (CA-3) |
| MVP_SCOPE §2 y §5 | `next` de dev-flow (P2) | REV-07 (CA-5) |
| MVP_SCOPE §6.1, DA-1 a DA-3 | CLAUDE.md, dev-flow, DEV_FLOW §8, HARNESS_SPEC §3.5 | REV-07 (CA-1, CA-7) |
| Harness sin cambios de código | — | TP-19 (CA-8) |

TRACEABILITY_MATRIX: sin filas nuevas. REV-07, como REV-05 y REV-06 de CHG-001, es una revisión de proceso sin requisito RF/RNF propio que mapear.

## 4. Estado del proyecto

- TASK_BREAKDOWN: sin ficha que marcar; el cambio viene de DA-7 de CHG-001. Al fusionarse, queda cumplido el paso 4 de MVP_SCOPE §6.2 y §9.
- Hito: prerrequisito de la etapa 1 (MVP_SCOPE §6.4); mitiga MR-02.
- `changes/INDEX.md` regenerado con `index`.

## 5. Desviaciones

Ninguna respecto a lo aprobado. Tras la revisión de código, `CLAUDE.md:27` se ajustó (M2 y M3) dentro de P1 y del alcance aprobado, con `back` a implementation y sin tocar especificación, plan ni `docs/`.

## 6. Trabajo nuevo propuesto

1. **Siguiente cambio `docs`:** usar `<raíz>` en el ejemplo de DEV_FLOW §8 en lugar de `D:/Code/FUSUMA` (M1 de la revisión) y marcar como hecho el paso 4 de MVP_SCOPE §6.2 y §9 tras fusionar este cambio.
2. **T1-04:** excluir `.worktrees/` en la configuración de Vitest (ya lo dice DEV_FLOW §8; recordatorio, sin tocar su ficha).
3. **Segundo cambio `harness` de CHG-001 §6, punto 2** (sigue pendiente): prefijos DM y MR en HC-03 y MVP_SCOPE como documento normativo. Podría incluir que `new` avise si `--worktree` no está en `.worktrees/` (DD-4).
4. **Aprobación desde los hilos:** `APRUEBO <id>` escrito en un hilo del proyecto no lo registra el hook (CHG-001 y CHG-002); Dani aprueba desde su terminal. Si se quiere arreglar, es un cambio `harness` con código.

## 7. Pull request

[#4](https://github.com/ec-dani/fusuma/pull/4) · `docs(harness): alinear instrucciones con DM-08 y ruta única de worktrees [CHG-002]`
