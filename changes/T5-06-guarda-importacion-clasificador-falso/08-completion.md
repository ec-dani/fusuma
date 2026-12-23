# Cierre · T5-06 · El script de importación rechaza el clasificador falso fuera de local

> Fase 8. Documentación, trazabilidad y estado del proyecto al día.

## 1. Resumen

`npm run import:emails` se niega a escribir con `CLASSIFIER_MODE=fake` si la URL de Supabase no es `localhost`, `127.0.0.1` ni `[::1]`: sale con código 2 antes de crear el cliente, leer el pool o imprimir `Destino:`, y su mensaje solo nombra las variables. No hay forma de saltar la guarda. Cierra el hallazgo DA-6 de T5-03 y desbloquea T8-06 (importación en producción).

## 2. Documentación actualizada

- `README.md`: la guarda, el código de salida 2 y que no se salta (sustituye la frase «no lo hagas»).
- `docs/TASK_BREAKDOWN.md`: ficha T5-06 marcada como hecha. `docs/ARCHITECTURE.md` §5.1 y `docs/TEST_PLAN.md` (TP-24) ya los dejó CHG-013.

## 3. Trazabilidad

RF-02, RF-06 → T5-06 → TP-24 (y AT-04 para la prueba de T5-03 que pasa a `live`). La fila de `TRACEABILITY_MATRIX` ya existía por CHG-013; no hay ids nuevos.

## 4. Estado del proyecto

Ficha T5-06 de `TASK_BREAKDOWN` marcada como hecha; contribuye al hito H5 de `IMPLEMENTATION_PLAN` §3 (importación) y a la puerta de T8-06. `changes/INDEX.md` regenerado.

## 5. Desviaciones

Ninguna de los criterios. La prueba existente de T5-03 «el destino se imprime antes de llamar al servicio…» pasa a `CLASSIFIER_MODE=live` (CA-6) porque la guarda hace imposible `fake` con su URL remota; sus aserciones no cambian.

## 6. Trabajo nuevo propuesto

- Reforzar `local-target.test.ts` con `ftp://localhost`, `file://localhost/x` y `http://localhost:54321@evil.example` (observación M2 de la revisión, sin cambio de comportamiento).
- Leer la cabecera del script hasta su primer `import` en vez de `slice(0, 900)` en la prueba de documentación (M1).

## 7. Pull request

[PR 49](https://github.com/ec-dani/fusuma/pull/49): `feat(import): el script rechaza el clasificador falso fuera de local [T5-06]`.
