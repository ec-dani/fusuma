# Cierre · CHG-005 · Reverificar un cambio en completion tras integrar main

> Fase 8. Documentación, trazabilidad y estado del proyecto al día.

## 1. Resumen

`back` también vuelve de `completion` a `verification`. Un cambio ya verificado que integra `main` (rebase o merge) puede ahora ejecutar `verify` sobre el código integrado y regresar a `completion` con `advance`, sin `reopen` y sin perder la aprobación. La ayuda de HC-09 propone ese camino en `completion`. Se probó sobre este mismo cambio: tras rebasar sobre `main` con T1-05, HC-09 falló, y `back`, `verify` y `advance` lo dejaron en `completion` con la aprobación intacta.

## 2. Documentación actualizada

- `docs/HARNESS_SPEC.md` v1.6: §3.2 (diagrama y tabla), §4.3, §6 (`back`) y HT-27 en §12.
- `docs/process/DEV_FLOW.md` v1.5: §6.
- Skills `dev-flow` (Cambios de rumbo, `phases.md`) y `verification`.

## 3. Trazabilidad

CA-1 a CA-4 → P1 y P2 → TP-19 HT-27 (cuatro pruebas en `flow.test.ts`); CA-5 → P3 → REV-03. No se añaden ids a TRACEABILITY_MATRIX: el cambio es del harness, sin RF ni tarea del backlog.

## 4. Estado del proyecto

Cambio `CHG-005`, sin ficha en TASK_BREAKDOWN ni hito de IMPLEMENTATION_PLAN §3. `changes/INDEX.md` regenerado. Desbloquea el cierre de T2-01 y T3-01 cuando este cambio esté en `main`.

## 5. Desviaciones

Ninguna. Un efecto a tener en cuenta: los hooks de Claude Code usan el CLI de la raíz del repositorio (`${CLAUDE_PROJECT_DIR}`), que hasta la fusión es el de `main` y rechaza con HC-01 el historial `completion → verification`. Es transitorio; el CLI del worktree y el CI (que ejecuta el código del PR) lo aceptan.

## 6. Trabajo nuevo propuesto

- `scripts/harness/lib/zones.ts:156` (revisión O1): la denegación de escribir código en `completion` dice «vuelve con `back`», pero ahora hacen falta dos `back` hasta implementation. Propuesta: precisarlo en un cambio `harness` pequeño.
- TEST_PLAN TP-19 sigue citando HT-01 a HT-21: actualizarlo en la consolidación.

## 7. Pull request

Pendiente: Dani confirma el push y la creación del PR. Título previsto: `feat(harness): reverificar un cambio en completion tras integrar main [CHG-005]`.
