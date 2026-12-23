# Discovery · T4-13 · Primera validación con el conjunto sintético

> Fase 1. Qué se quiere cambiar, por qué y qué problema resuelve. Todavía sin solución.

## Qué se quiere cambiar

Que se sepa pronto, con el modelo elegido y la clave real, si el clasificador alcanza la precisión pedida con el conjunto sintético, y que el proveedor acepte la opción `disallowPromptTraining`.

## Por qué

RF-11 y SEC-10; AT-38 (≥ 90 % y 3 de 3 inyecciones); R-05 (la precisión es el único criterio cuantitativo); R-16 y D-07 (`openai/gpt-5-mini`, T4-12). Descubrirlo al final dejaría sin margen para corregir el prompt.

## Problema que resuelve

Hoy el modelo está elegido pero no probado: no sabemos si el prompt `clasificador-v1` llega al 90 %, si el Gateway acepta `disallowPromptTraining` con ese modelo ni cuánto cuesta una ejecución. T7-04, T7-05 y el despliegue dependen de ese resultado.

## Origen

Ficha T4-13 de `docs/TASK_BREAKDOWN.md` (depende de T4-10, fusionada, y de T4-12, en PR 42). Reparto de Dani del 22/12/2026: T4-13 va antes de T7-04 y T7-05 en una sola ejecución con el modelo real.

## Fuera de alcance

- Ejecutar el pool de 50 correos (AT-39): lo cubre T7-04/T7-05.
- Cambiar el prompt sin que el resultado lo exija; solo se corrigen reglas generales, nunca casos del pool (IR-03).
- Llamar al modelo real en CI (SEC-17).

## Preguntas abiertas

Ninguna.


| # | Pregunta | Dónde se buscó | Qué pasa con ella |
| --- | --- | --- | --- |
