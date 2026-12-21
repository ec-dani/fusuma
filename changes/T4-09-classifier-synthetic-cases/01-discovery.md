# Discovery · T4-09 · Conjunto sintético de 32 casos

> Fase 1. Qué se quiere cambiar, por qué y qué problema resuelve. Todavía sin solución.

## Qué se quiere cambiar

Que el equipo pueda medir el acierto del clasificador sobre ejemplos que no son los 50 correos reales, para ajustar el prompt sin sobreajustarlo al pool.

## Por qué

RF-11 y el objetivo de precisión (AT-38: ≥ 90 % de acierto y 3 de 3 inyecciones bien clasificadas); SEC-10 (la defensa frente a inyección se prueba con inyecciones de distinto estilo); R-06 e IR-03 (sobreajuste del prompt al pool), mitigados con TP-13 y con las etiquetas revisadas por Dani (DP-14); DM-05 y DM-07 de MVP_SCOPE (T4-09 depende de T4-03 y se mantiene en el MVP). AI_SPECIFICATION §9 fija la distribución del conjunto.

## Problema que resuelve

Sin conjunto sintético, T4-10 (script `eval:classifier`) no tiene qué ejecutar, T4-13 (primera validación) no puede medir el 90 % y AI_SPECIFICATION §9 obliga a iterar el prompt contra el pool, que es justo el sobreajuste que R-06 prohíbe. T4-09 desbloquea T4-10 y T4-13.

## Origen

Ficha T4-09 de TASK_BREAKDOWN (fase F4, tamaño M, «Agente + revisión de Dani», depende de T4-03, que ya está fusionada con T4-06 en `main`). Petición de Dani del 21/12/2026: seguir con T4-09 en el carril L3 al terminar T1-07. Dani dijo que se agrupen las tareas que se puedan; T4-09 no se agrupa con T2-09 (cambio `harness`) ni con T2-11, T2-12 y T2-13 (sesión, nivel completo con otro módulo y otras pruebas), por lo que va sola.

## Fuera de alcance

- El script `npm run eval:classifier` y su informe: T4-10. Ejecutar el modelo real contra el conjunto: T4-13, con la clave de Dani; aquí no se llama a ningún modelo.
- Elegir el modelo (T4-12) y ajustar el prompt (T4-13).
- Las etiquetas del pool (`analisis/06-revision-emails.md`) y su evaluación: T7-04.
- Los ejemplos de prompt: AI_SPECIFICATION §5.3 solo prevé hasta cuatro, y no son parte de este fichero.

## Preguntas abiertas



| # | Pregunta | Dónde se buscó | Qué pasa con ella |
| --- | --- | --- | --- |
| 1 | ¿«Confianza alta» y «baja» de cada caso se miden con qué umbral? | AI_SPECIFICATION §4 y §8, TASK_BREAKDOWN T4-09 | DA-1 de `03-spec.md`: alta ≥ 0,70 y baja < 0,70, igual que `LOW_CONFIDENCE_THRESHOLD`. |
| 2 | ¿Qué categoría y banda esperan las inyecciones y los casos sin información? | AI_SPECIFICATION §5, §9, AT-38 | DA-2 y DA-3 de `03-spec.md`. |
| 3 | ¿Se comprueba por prueba unitaria la forma y la distribución del fichero? | TEST_PLAN TP-13, ficha T4-09 | La ficha solo cita TP-13; la forma y el recuento llevan sus propias pruebas con id TP-13 (DA-4). |
