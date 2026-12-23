# Cierre · T7-04 · Validación con el pool (AT-39)

> Fase 8. Documentación, trazabilidad y estado del proyecto al día.

## 1. Resumen

T7-04 y T7-05 se cumplen con una sola ejecución con el modelo real: el pool acierta 50 de 50 (`gpt-5.4-nano`, prompt `clasificador-v1`), se importaron 50 de 50 sin fallos y `MAIL-017` queda en `acceso` y «Nuevo». Se añade `npm run compare:pool`, que mide el pool desde la base local sin repetir la llamada al modelo.

## 2. Documentación actualizada

`README.md` (resultado y matriz, `compare:pool`), `docs/TASK_BREAKDOWN.md` (fichas de T7-04 y T7-05 como hechas) y `docs/AI_SPECIFICATION.md` §9 (medición del pool desde la base local), esta con versión «pendiente».

## 3. Trazabilidad

RF-11 y SEC-10 → T7-04 → AT-39 (CA-1, CA-2, CA-4); RF-06, RNF-10 y RNF-13 → T7-05 → AT-04 con el modelo real (CA-3) y REV-02 (CA-5). `docs/TRACEABILITY_MATRIX.md` no cambia: no hay ids nuevos.

## 4. Estado del proyecto

Fichas de T7-04 y T7-05 con `**Estado:** hecha` y casillas marcadas, salvo la línea «duración < 120 s» de T7-05, que no se marca ni se edita. Hito: la validación del clasificador (R-05) queda cumplida con el pool; D-07 queda medida. `changes/INDEX.md` regenerado.

## 5. Desviaciones

- **Duración (RNF-10, ficha de T7-05):** 736572 ms (12,3 min) frente a < 120 s. Causa: el ritmo de 4 por minuto que exige el plan gratuito del Gateway (límite por minuto). La excepción solo consta como propuesta en `changes/CHG-013-reparto-recortes-entrega/03-spec.md` (DA-4); los textos de `docs/` (DEPLOYMENT_PLAN §6, TASK_BREAKDOWN T7-05 y T8-06, AT-40 y RNF-10) siguen literales y los alinea L1 en un cambio aparte. Con un plan de pago el ritmo se quita y la importación vuelve a los segundos.
- Se añadió la tarea P3 por un hallazgo del revisor (la matriz se comprueba celda a celda), sin cambiar criterios.
- Dos verificaciones fallaron solo en `db` sin que el gate guarde qué prueba cayó; `test:db` aislado (57 ficheros, 153 pruebas) y una tercera verificación sobre el mismo commit pasaron en verde. Causa no determinada, probablemente carga o interferencia sobre la base local compartida (hipótesis, detalle en `07-verification.md` §1). Propuesta de cambio `harness`: que el gate `db` guarde la salida de la prueba que falla.
- La ejecución de producción (T8-06) la hace Dani con su propia base y su propio plan.

## 6. Trabajo nuevo propuesto

- Alinear el umbral de 120 s con la excepción del plan gratuito en `DEPLOYMENT_PLAN` §6, `TASK_BREAKDOWN` (T7-05, T8-06), AT-40 y RNF-10: lo asume L1 con la aprobación de Dani.
- Guardar la salida de los comandos de las tareas CHECK en el registro TDD (hoy solo «exit 0»): propuesta de cambio `harness`.

## 7. Pull request

Pendiente: se abre tras el permiso de Dani para el push.
