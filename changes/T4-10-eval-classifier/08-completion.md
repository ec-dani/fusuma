# Cierre · T4-10 · Script de evaluación `eval:classifier`

> Fase 8. Documentación, trazabilidad y estado del proyecto al día.

## 1. Resumen

`npm run eval:classifier -- --set synthetic|pool` ejecuta el clasificador real contra los 32 casos sintéticos o los 50 correos del pool y escribe un informe (acierto, matriz de confusión, señalados, inválidas, reintentos, latencias p50 y p95, avisos del SDK, tokens y coste opcional) sin texto de correos. Sale con 0 si se cumple el criterio de AI_SPECIFICATION §9, con 1 si no se cumple o se interrumpe y con 2 si el uso o la configuración son inválidos. No corre en CI y rechaza el modo falso. Se añade `tests/fixtures/pool-expected.json`, el etiquetado de Dani generado desde `analisis/06-revision-emails.md`. La ejecución real la lanza Dani (T4-13 y T7-04).

## 2. Documentación actualizada

- `docs/AI_SPECIFICATION.md` §9: párrafo «Forma en código del script» (versión «pendiente», como el resto de cambios del carril).
- `docs/TEST_PLAN.md` §7: la fila «Referencia del pool» cita T4-10 (versión «pendiente»).
- `README.md`: sección «Evaluar el clasificador» con el comando, las variables, los precios opcionales y los códigos de salida; sin resultados.
- `docs/TASK_BREAKDOWN.md`: ficha T4-10.

## 3. Trazabilidad

RF-11 e SEC-10 → T4-10 → AT-38 y AT-39 (parte: script) en `tests/unit/classifier/eval/` (criteria, runner, metrics, report, datasets, cli, not-in-ci, pool-expected). La matriz ya lista AT-38 y AT-39 para RF-11 y SEC-10; no se añaden ni modifican filas. T4-10 es habilitadora sin requisito propio.

## 4. Estado del proyecto

Ficha T4-10 marcada «hecha en el cambio T4-10». Contribuye al hito de F4 (clasificador medible); T4-13 y T7-04 usan este script para medir con el modelo real. `changes/INDEX.md` regenerado con `index`.

## 5. Desviaciones

Ninguna respecto a los criterios aprobados. Se añadió una tarea al plan (P8) por dos hallazgos menores de los revisores (error inesperado sin mensaje y aviso de coste parcial); no cambia los criterios de aceptación.

## 6. Trabajo nuevo propuesto

Ninguno. Queda pendiente T3-09 (depende de T2-11, aún sin fusionar), que será un cambio aparte.

## 7. Pull request

[PR 32](https://github.com/ec-dani/fusuma/pull/32) · `feat(eval): script eval:classifier de evaluación del clasificador [T4-10]` (formato de DP-08).
