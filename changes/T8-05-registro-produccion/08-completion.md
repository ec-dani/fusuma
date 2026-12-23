# Cierre · T8-05 · Despliegue de producción

> Fase 8. Documentación, trazabilidad y estado del proyecto al día.

## 1. Resumen

Deja en el repositorio el registro de lo que Dani hizo a mano en producción el 23/12/2026: cierre de T8-02, seed (T8-03), despliegue con la primera clasificación real por OIDC (T8-05), importación de los 50 correos con volcado y logs (T8-06), pruebas de humo hechas a mano (T8-07) y proyecto de Vercel (T1-08, declarado por Dani). Alinea los textos de «duración < 120 s» con la desviación ya aceptada en CHG-013 (DA-4): la importación tardó 12 min 18 s por el ritmo del plan gratuito. No cambia código ni configuración.

## 2. Documentación actualizada

`docs/DEPLOYMENT_PLAN.md` v1.5 (§6, fila del pool de 50 correos) y `docs/ACCEPTANCE_TESTS.md` v1.6 (AT-40). `docs/TASK_BREAKDOWN.md`: criterios de T7-04 y T8-06 y estado de las seis fichas (es de registro, sin versión). `docs/FUNCTIONAL_REQUIREMENTS.md` (RNF-10) no cambia.

## 3. Trazabilidad

T1-08, T8-02, T8-03, T8-05, T8-06 y T8-07 → VER-08, TP-03, VER-06, REV-02, VER-01 y AT-40 (manual), evidencia en `evidencia-produccion.md`. TRACEABILITY_MATRIX: sin filas nuevas ni modificadas.

## 4. Estado del proyecto

Fichas de T1-08, T8-02, T8-03, T8-05, T8-06 y T8-07 marcadas como hechas el 23/12/2026; `changes/INDEX.md` regenerado. Contribuye a las puertas de despliegue de F8: quedan T8-08 (README final, de otro carril) y T8-09 (comprobación del día de entrega). Los hitos de IMPLEMENTATION_PLAN §3 no se marcan aquí.

## 5. Desviaciones

- Un solo cambio agrupado para seis tareas (DA-1).
- La importación tardó 12 min 18 s, por encima de los 120 s de RNF-10 y AT-40; desviación aceptada con DA-4 de CHG-013 y registrada, sin afirmar que RNF-10 se cumpla (DA-2).
- AT-40 se hizo a mano: no existe prueba automática (DA-3).
- Producción tiene 52 tickets y no 50 (DA-4).
- T1-08 consta como declarada por Dani (DA-5).
- Tres criterios de ficha marcados con matiz en la evidencia §7: variables del seed solo de sesión (T8-03), destino impreso comprobado de forma indirecta (T8-06) y «CI en verde» sin dato propio (T8-05).

## 6. Trabajo nuevo propuesto

- Automatizar AT-40 en `tests/smoke/` (iniciar sesión con los cinco usuarios, contar tickets, mover y deshacer): mejora posterior a la entrega. Referencias: AT-40, TEST_PLAN §2.1.
- Añadir el código HTTP del Gateway a la traza `classifier.call`: habría ahorrado un paso en el incidente de `CLASSIFIER_MODEL`. Referencias: AI_SPECIFICATION §7, `src/server/classifier/live.ts`.
- README final (T8-08): recoger la duración real de la importación (12 min 18 s a 4 por minuto), los 52 tickets de producción y que AT-40 fue manual.
- Igualar los privilegios por defecto de `service_role` entre local y producción (propuesta de CHG-015, DA-2), si se quiere que las pruebas locales reproduzcan producción.
- Repetir el volcado de datos (VER-06) justo antes de la entrega: los datos de hoy se pueden regenerar, los de las pruebas finales no.

## 7. Pull request

https://github.com/ec-dani/fusuma/pull/56 · `docs(despliegue): registro de producción de T1-08, T8-02, T8-03, T8-05, T8-06 y T8-07 [T8-05]`
