# Cierre · CHG-009 · Verificación local rápida: la suite completa del harness pasa a la CI

> Fase 8. Documentación, trazabilidad y estado del proyecto al día.

## 1. Resumen

`verify` ejecuta ahora en local solo las pruebas del harness afectadas por el cambio (gate `harness-tests`, con `--full-harness` para la suite completa), y la suite completa es responsabilidad del job `harness-consistency` de la CI. «CI en verde» pasa a ser condición para dar un cambio por verificado, y los permisos de `git push` y `gh pr create` no cambian.

## 2. Documentación actualizada

`docs/HARNESS_SPEC.md` v1.13 (§6, §6.2, §6.3, §10, §12 con HT-32, HT-33 y HV-08, §15), `docs/TEST_PLAN.md` v1.9 (TP-19), `docs/DEFINITION_OF_DONE.md` v1.4 (§2.5), `docs/process/DEV_FLOW.md` v1.7 (§6), las skills `verification` y `dev-flow` y `CLAUDE.md`. Sin cambios en README.

## 3. Trazabilidad

CA-1 a CA-4 → P1 → HT-32 (`units.test.ts`). CA-5 a CA-7 → P2 y P3 → HT-33 (`flow.test.ts`). CA-8 y CA-9 → P4 y P5 → revisión (REV-07). CA-10 → HV-08, manual en el PR. `docs/TRACEABILITY_MATRIX.md` no se toca: no hay RF, RN ni AT nuevos.

## 4. Estado del proyecto

No es una tarea de TASK_BREAKDOWN ni cierra un hito de IMPLEMENTATION_PLAN §3; `changes/INDEX.md` regenerado con `index`.

## 5. Desviaciones

Dos. (1) Al integrar `main`, los ids HT-30, HT-31 y HV-06 ya existían con otro significado: se renumeraron a HT-32, HT-33 y HV-08 y HARNESS_SPEC pasó a v1.13 (DA-10), lo que obligó a reabrir a especificación y a una nueva aprobación de Dani; el contenido de los criterios no cambió. (2) P7 renumera los títulos de las pruebas (sin TDD, solo ids). El tiempo real de `verify` de este cambio fue alto (el gate `harness-tests` ejecutó las pruebas pesadas porque el cambio las modifica), como preveía DA-7.

## 6. Trabajo nuevo propuesto

1) `ci-db.test.ts` queda omitido como «pesada» aunque es una prueba ligera de texto de workflow: añadirla a `LIGHT_TESTS` cambia el conjunto que cita CA-1, así que se propone dentro de CHG-010 P1. 2) HC-09 exige repetir `verify` al integrar `main` con ficheros de otros cambios (DA-4 de CHG-010, cambio aparte propuesto). 3) Requisito previo de Dani antes de fusionar: `harness-consistency` obligatorio en el ruleset de `main`, porque este cambio deja su suite completa en ese check.

## 7. Pull request

Pendiente: se abre con permiso expreso de Dani. Título previsto: `ci(harness): verify local rápido y suite completa del harness en la CI [CHG-009]`.
