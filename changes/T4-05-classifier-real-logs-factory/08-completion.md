# Cierre · T4-05 · Clasificador real sobre AI SDK y traducción de errores

> Fase 8. Documentación, trazabilidad y estado del proyecto al día.

## 1. Resumen

Cambio agrupado de tres tareas del carril L2: T4-05 (intento real sobre AI SDK con traducción de errores a los seis códigos), T4-07 (log de cada intento y de los avisos, sin contenido) y T4-08 (`createClassifier` y `getClassifier()`, una instancia por proceso). Además, los reintentos de T4-06 ganan el gancho `onAttempt`, el tope de `retry-after` solo para `rate_limited` y la normalización de `retryAfterMs` (DA-3). Sin llamadas al modelo real.

## 2. Documentación actualizada

- `docs/AI_SPECIFICATION.md` §3, §7 y §10; `docs/IMPLEMENTATION_PLAN.md` (DP-08); `docs/TEST_PLAN.md` §7; `docs/TASK_BREAKDOWN.md` (fichas T4-05, T4-07 y T4-08). Versiones «pendiente» (solo `docs` y `harness` suben versión).
- README: no cambia.
- Documentación de `ai` 7.1.15 usada: `node_modules/ai/docs/03-ai-sdk-core/55-testing.mdx` (modelo simulado) y las clases de error exportadas por `ai` (`APICallError`, `NoObjectGeneratedError`, `NoOutputGeneratedError`, `LoadAPIKeyError`, `NoSuchModelError`); la traducción de errores del Gateway se comprobó en `node_modules/ai/dist` (`wrapGatewayError`, `getRetryDelayInMs`).

## 3. Trazabilidad

RF-07, RF-08 y RNF-03 (T4-05, AT-06, AT-09, AT-43) y RNF-13 (T4-07, TP-05, AT-08, REV-02 manual): ya estaban en TRACEABILITY_MATRIX con estas tareas; no hay filas nuevas ni modificadas.

## 4. Estado del proyecto

Fichas T4-05, T4-07 y T4-08 marcadas «hecha en el cambio T4-05». Contribuyen al hito del clasificador (IMPLEMENTATION_PLAN §3); queda pendiente T4-09 (etiquetas de Dani) y T4-10. `changes/INDEX.md` regenerado con `index`.

## 5. Desviaciones

Una más que lo aprobado: P8 (hallazgo I1 del code-reviewer: un error del Gateway con estado 429, 408 o 5xx no debe acabar en `config_error`). Criterios sin cambios. Decisiones DA-4 y DA-7 aplicadas con la propuesta al aprobar Dani.

## 6. Trabajo nuevo propuesto

- Leer un fichero de escenarios del falso para E2E (DA-4): a la tarea de E2E que lo necesite, usando `parseFakeScenario`.
- T4-10 y el flujo de importación deben tratar `config_error` como parada del lote (S1 de la revisión de seguridad).
- Pendientes de T4-06 §6: `Object.hasOwn` en el falso (S4) y tope de `latencyMs` del falso.

## 7. Pull request

https://github.com/ec-dani/fusuma/pull/24 · «feat(classifier): intento real, logs y factoría [T4-05]»
