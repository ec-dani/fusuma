# Cierre · CHG-011 · CI: la concurrencia del workflow harness distingue push y pull request

> Fase 8. Documentación, trazabilidad y estado del proyecto al día.

## 1. Resumen

El workflow `harness` agrupa ahora su concurrencia por evento y rama, como `quality` y `db`. Un run de `push` y uno de `pull_request` de la misma rama ya no se cancelan entre sí, lo que desbloquea hacer obligatorios `harness-consistency` y `harness-ready` en el ruleset de `main`. Lo hace Dani después de fusionar y de comprobar HV-07 (DA-2).

## 2. Documentación actualizada

`docs/HARNESS_SPEC.md` pasa de v1.11 a v1.12: §10 (concurrencia por evento y rama), §12 (HT-31 y HV-07). Sin cambios en README.

## 3. Trazabilidad

HT-31 (CA-1 a CA-4) → P1 y P2 → `scripts/harness/test/ci-quality.test.ts`. CA-5 → HV-07 (manual, en el PR). `docs/TRACEABILITY_MATRIX.md` no se toca: no hay RF, RN ni AT nuevos.

## 4. Estado del proyecto

No es una tarea de TASK_BREAKDOWN ni cierra un hito de IMPLEMENTATION_PLAN §3; `changes/INDEX.md` regenerado con `index`.

## 5. Desviaciones

Una: P2 se fundió con P1 y después se volvió a separar como tarea de solo comentario (TDD no aplica) para sincronizar el estado con el plan (HC-19 y HC-08). Los criterios de aceptación no cambiaron.

## 6. Trabajo nuevo propuesto

Ninguno propuesto por este cambio. Pendiente de Dani: añadir `harness-consistency` y `harness-ready` al ruleset de `main` tras HV-07 (DA-2); y CHG-009 debe renumerar su HT-31 y su versión de HARNESS_SPEC al integrar `main` (DA-4).

## 7. Pull request

Pendiente: se abre con permiso expreso de Dani. Título previsto: `ci(harness): concurrencia de harness.yml por evento y rama [CHG-011]`.
