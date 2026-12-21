# Cierre · CHG-006 · Reverificar un cambio en done con el PR sin fusionar

> Fase 8. Documentación, trazabilidad y estado del proyecto al día.

## 1. Resumen

`back` también vuelve de `done` a `verification` mientras el PR no esté fusionado: la guarda lee el `state.md` del cambio en `origin/main` (o `main`) y se niega si ya está en `done` o si no hay rama base. Un cambio en `done` que integra `main` puede ejecutar `verify` sobre el código integrado y volver a `done` con dos `advance`, sin `reopen` y sin perder la aprobación. La ayuda de HC-09 y la denegación del hook en `done` proponen ese camino. `done` queda documentado como «PR abierto y listo para fusionar».

## 2. Documentación actualizada

- `docs/HARNESS_SPEC.md` v1.7: §3.2 (diagrama, tabla y significado de `done`), §4.3, §6 (`back`), HT-27 y HT-28 en §12.
- `docs/process/DEV_FLOW.md` v1.6: §6.
- Skills `dev-flow` (paso 6, Cambios de rumbo, `phases.md`) y `verification`.

## 3. Trazabilidad

CA-1 a CA-4 → P1 y P2 → TP-19 HT-28 (cuatro pruebas en `flow.test.ts`) y HT-27 sin cambios; CA-5 → P3 → REV-03. No se añaden ids a TRACEABILITY_MATRIX: el cambio es del harness, sin RF ni tarea del backlog.

## 4. Estado del proyecto

Cambio `CHG-006`, sin ficha en TASK_BREAKDOWN ni hito de IMPLEMENTATION_PLAN §3. `changes/INDEX.md` regenerado. Desbloquea T2-01 (PR 11) cuando este cambio esté en `main`: en su worktree, merge de `main`, `back`, `verify`, commit y dos `advance`.

## 5. Desviaciones

- `scripts/harness/lib/zones.ts` se añadió a P3 (solo el texto de la denegación en `done`), con el plan ajustado sin reabrir.
- Igual que en CHG-005: hasta la fusión, los hooks usan el CLI de la raíz (el de `main`), que todavía no conoce `done → verification`.

## 6. Trabajo nuevo propuesto

- Revisión M1: `assertNotMerged` trata cualquier error de `git show` como «fichero inexistente». Propuesta: distinguir «no existe» de «error de git» y fallar en cerrado en el segundo caso.
- TEST_PLAN TP-19 sigue citando HT-01 a HT-21: actualizarlo en la consolidación.
- El `state.md` de T2-01 en su worktree dice `phase: completion` con una última fila `completion → done`: revisarlo antes de aplicarle este camino.

## 7. Pull request

https://github.com/ec-dani/fusuma/pull/12 · `feat(harness): reverificar un cambio en done con el PR sin fusionar [CHG-006]`
