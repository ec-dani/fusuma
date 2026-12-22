# Discovery · T4-10 · Script de evaluación `eval:classifier`

> Fase 1. Qué se quiere cambiar, por qué y qué problema resuelve. Todavía sin solución.

## Qué se quiere cambiar

Que Dani, y el propio carril, puedan medir con el modelo real la precisión del clasificador sobre el conjunto sintético y sobre el pool, con un informe comparable entre ejecuciones y un código de salida que diga si se cumple el criterio.

## Por qué

La precisión es el único criterio cuantitativo de la evaluación (R-05). AI_SPECIFICATION §9 fija los criterios (sintético ≥ 90 % y 3 de 3 inyecciones; pool ≥ 45 de 50 y `MAIL-017` en `acceso`) y exige un script que informe de acierto, matriz de confusión, porcentaje de señalados, salidas inválidas, reintentos, latencia p50 y p95, avisos del SDK y coste. DP-06 decide versionar la referencia del pool en `tests/fixtures/pool-expected.json`, generada desde `analisis/06-revision-emails.md`. RF-11 y SEC-10 (inyección) se comprueban con AT-38 y AT-39.

## Problema que resuelve

Sin el script, T4-13 (primera validación con el sintético), T7-04 (validación con el pool, AT-39) y T7-05 (ensayo general con el modelo real) no tienen cómo ejecutarse, y la precisión del prompt solo se descubriría al final (R-05). Hoy existen el clasificador real (T4-05), el conjunto sintético (T4-09) y la factoría, pero ninguna forma de medirlos.

## Origen

Ficha T4-10 de TASK_BREAKDOWN: «Script que ejecuta el clasificador real contra el conjunto sintético o el pool y emite el informe». Criterios: modos `--set synthetic` y `--set pool` con la referencia del pool de `analisis/06-revision-emails.md` según DP-06; informe completo; código de salida distinto de 0 si no se cumple el criterio de §9; no se ejecuta en CI. Pruebas: AT-38 y AT-39, en su parte de script. Dependencias T4-08 y T4-09, fusionadas en `main` (PR 24 y PR 25). Petición de Dani del 22/12/2026: tras fusionar el PR 27, actualizar `main` y agrupar las siguientes tareas del carril L2 que se puedan.

## Fuera de alcance

- **Ejecutar la evaluación con el modelo real.** Cuesta dinero y usa la clave de Dani: solo la lanza Dani o quien él pida en ese momento (SEC-17, IR-14). Este cambio entrega el script y sus pruebas con el clasificador falso, nunca el modelo real.
- **T3-09 (consultas de lectura).** Depende de T2-11, que L3 aún implementa; va en su propio cambio cuando T2-11 esté en `main`.
- **T4-13, T7-04 y T7-05.** Usan el script con la clave de Dani. T4-12 (elección del modelo) no es de este carril.
- **Cambiar el prompt, el esquema o el modelo.** Si la medición no llega, es trabajo de T4-13.
- **El README con los resultados de las iteraciones.** Lo escriben T4-13 y T7-04 con datos reales; aquí solo se documenta cómo ejecutar el script.

## Preguntas abiertas

| # | Pregunta | Dónde se buscó | Qué pasa con ella |
| --- | --- | --- | --- |
| 1 | ¿De dónde salen los precios por token para el «coste según tokens»? No hay tabla de precios en `docs/` ni en la configuración. | AI_SPECIFICATION §9 y §10, SECURITY_SPEC, ARCHITECTURE §7. | DA en la especificación: precios opcionales por argumento (`--price-in`, `--price-out`, por millón de tokens); sin ellos, el informe da los tokens y dice que no calculó el coste. |
| 2 | ¿Cuándo «se cumple el criterio» en modo pool si algún correo falla por error del clasificador (no hay categoría)? | AI_SPECIFICATION §9. | DA: un fallo cuenta como no acertado, y `config_error` detiene la ejecución con salida distinta de 0 (§7). |
| 3 | ¿Qué cuenta como «señalado» en el informe? | AI_SPECIFICATION §4 y DOMAIN_MODEL §2 (umbral de baja confianza). | DA: señalado = confianza menor que `LOW_CONFIDENCE_THRESHOLD` (0,7 por defecto, AI_SPECIFICATION §8), con el mismo umbral que la aplicación. |
