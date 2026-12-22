# Especificación · CHG-013 · Reparto para la entrega: recortes del MVP y dependencias de T8

> Nivel ligero (docs/HARNESS_SPEC.md §3.6): un solo fichero con lo que debe cumplir el cambio y las tareas para hacerlo.

## 1. Objetivo

Dejar en `docs/` el reparto que dani aceptó el 22/12/2026 (MVP_SCOPE DM-11): recortar lo que el enunciado no exige, añadir la guarda contra clasificaciones falsas (T5-06) y quitar de T8 las dependencias que ya no aplican, porque queda poco tiempo para la entrega.

## 2. Criterios de aceptación

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado MVP_SCOPE, cuando se lee DM-11, entonces T6-11 y T7-01 están fuera del MVP, T6-05 es solo el menú «Mover a…», T6-07 solo «Reintentar», T6-10, T6-12 y el reintento siguen dentro y CHG-012 va después de la entrega. | REV-10 | REV |
| CA-2 | Dado TASK_BREAKDOWN, cuando se leen las fichas T7-04 y T7-05, entonces son un solo cambio y una sola ejecución con el modelo real, con AT-39 contada sobre la base local tras importar. | REV-10 | REV |
| CA-3 | Dado TASK_BREAKDOWN, cuando se lee T5-06, entonces exige que el script de importación rechace `CLASSIFIER_MODE=fake` contra una base que no sea local, con la prueba TP-24, y T8-06 depende de ella e importa por terminal. | REV-10 | REV |
| CA-4 | Dado el índice de TASK_BREAKDOWN, cuando se leen T8-01 y T8-05, entonces ninguna depende de T7-01 ni de T6-11, y T8-05 depende de las tareas de interfaz que quedan y del ensayo T7-05. | REV-10 | REV |
| CA-5 | Dados los documentos de la sección 5, cuando se comparan, entonces no contradicen DM-11, suben de versión y `check` pasa. | REV-10 | REV |

## 3. Tareas

### P1 · Aplicar DM-11 en los documentos

- **Depende de:** —
- **Ficheros:** `docs/MVP_SCOPE.md`, `docs/TASK_BREAKDOWN.md`, `docs/FUNCTIONAL_REQUIREMENTS.md`, `docs/ACCEPTANCE_TESTS.md`, `docs/TEST_PLAN.md`, `docs/TRACEABILITY_MATRIX.md`, `docs/IMPLEMENTATION_PLAN.md`, `docs/DEPLOYMENT_PLAN.md`, `docs/ARCHITECTURE.md`, `docs/PRODUCT_SPEC.md`, `docs/DEFINITION_OF_DONE.md`
- **Pruebas:** REV-10
- **Comando:** `node scripts/harness/cli.ts check`
- **TDD:** no aplica: cambio solo de documentación
- **DoD:** §2.1
- **Hecho cuando:** los documentos recogen DM-11 y `check` pasa

## 4. Fuera de alcance

- Implementar cualquier tarea, incluida T5-06: la hacen otros cambios.
- Tocar los worktrees o los cambios en curso de otras tareas (T6-05, T6-11 y los demás).
- Recalcular las oleadas, la ruta crítica y los carriles de MVP_SCOPE §5 y §6 e IMPLEMENTATION_PLAN §6, y los recuentos de TRACEABILITY_MATRIX §1: quedan marcados como anteriores a DM-11.
- Desinstalar `@dnd-kit` (sería un cambio `deps`).

## 5. Documentos de especificación afectados

Además cambian, sin entrar en la tabla porque el harness no los trata como normativos: MVP_SCOPE (v1.2 a v1.3, DM-11), TASK_BREAKDOWN (v1.7 a v1.8: T5-06 y las fichas T6-05, T6-07, T6-11, T7-01, T7-04, T7-05, T8-01, T8-05 y T8-06) y TRACEABILITY_MATRIX (v1.6 a v1.7).

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |
| `docs/FUNCTIONAL_REQUIREMENTS.md` | v1.4 | v1.5 | RF-18 y RF-35 |
| `docs/ACCEPTANCE_TESTS.md` | v1.4 | v1.5 | AT-01 y AT-20 |
| `docs/TEST_PLAN.md` | v1.11 | v1.12 | TP-24, REV-10, AT-01, AT-04, AT-39 y puerta de despliegue |
| `docs/IMPLEMENTATION_PLAN.md` | v1.3 | v1.4 | H7 y dependencias de T8 |
| `docs/DEPLOYMENT_PLAN.md` | v1.3 | v1.4 | Importación por terminal |
| `docs/ARCHITECTURE.md` | v1.5 | v1.6 | Sin `@dnd-kit`; guarda del script |
| `docs/PRODUCT_SPEC.md` | v1.1 | v1.2 | Importación por script |
| `docs/DEFINITION_OF_DONE.md` | v1.5 | v1.6 | Recuento del MVP |

## 6. Decisiones abiertas

> **DA-1.** El enunciado no pide que el administrador mueva estados (RF-35 viene de D-05), pero sin el selector del detalle no le queda ningún control: su vista no tiene tablero. **Propuesta:** dejarlo así en el MVP, con RF-35 cubierto en servidor (AT-29), y contarlo en el README. Alternativa: poner en el detalle, solo para el administrador, el mismo menú «Mover a…» de T6-05 (tarea pequeña más).

> **DA-2.** dani ya está con T8-01, pero la ficha la hace depender de tareas de interfaz que aún no están en `main`. **Propuesta:** que T8-01 dependa solo de T2-06 (crear el proyecto no necesita la interfaz) y que la puerta quede en T8-05, que pasa a listar esas tareas. Alternativa: mantener las dependencias de T8-01 salvo T6-11.

> **DA-3.** ¿Cómo se mide AT-39 en una sola ejecución? El script de importación no compara con la referencia. **Propuesta:** importar en la base local y comparar `model_category_code` con `tests/fixtures/pool-expected.json`, sin más llamadas al modelo. Alternativa: ejecutar además `eval:classifier` sobre el pool, que son otras 50 llamadas y más riesgo de 429.

> **DA-4.** RNF-10 pide importar en menos de 2 minutos (es un requisito inferido, no del enunciado) y el plan gratis puede responder 429. **Propuesta:** si los 50 quedan clasificados y el tiempo pasa de 120 s solo por los 429, no bloquea el despliegue; se anota la duración en el README. Si apruebas, RNF-10 no cambia y la excepción queda registrada aquí. Alternativa: exigir los 120 s y repetir.

> **DA-5.** ¿Qué es una base «local» para T5-06? **Propuesta:** la URL de Supabase con host `localhost`, `127.0.0.1` o `[::1]`, sin opción para saltarse la guarda. Alternativa: una variable que permita forzarlo.
