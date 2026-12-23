# Cierre · T8-01 · Supabase de producción y migraciones (T8-01 y T8-02)

> Fase 8. Documentación, trazabilidad y estado del proyecto al día.

## 1. Resumen

Deja en el repositorio el registro de lo que Dani hizo a mano en producción: el proyecto Supabase (T8-01) y las migraciones (T8-02), con las consultas de solo lectura de TP-04 y su comparación con local, sin claves, ref ni correos. Esa comparación encontró que `service_role` no tenía privilegios de tabla en producción, lo que se corrigió con CHG-015 (PR 51), aplicada y verificada con Q10. T8-01 queda hecha; T8-02 queda pendiente de dos confirmaciones.

## 2. Documentación actualizada

`docs/TASK_BREAKDOWN.md`: fichas de T8-01 (hecha) y T8-02 (pendiente de confirmar), solo marcas de estado. Sin cambio de versión de ningún documento.

## 3. Trazabilidad

T8-01 y T8-02 → VER-04, VER-08 y TP-04 (producción), evidencia en `evidencia-produccion.md` y consultas en `tp-04-produccion.md`. TRACEABILITY_MATRIX: sin filas nuevas.

## 4. Estado del proyecto

Ficha T8-01 marcada como hecha el 23/12/2026; T8-02 con su estado pendiente. `changes/INDEX.md` regenerado. Contribuye al hito de despliegue (F8); T8-03 (seed) ejecutado por Dani el 23/12/2026 y se registra con T8-05.

## 5. Desviaciones

- Un solo cambio agrupado para T8-01 y T8-02 (DA-1).
- T8-02 no se marca hecha: faltan la salida literal de `signUp` rechazado (VER-08) y la confirmación de que nada se creó desde el panel. Las salidas literales de la primera aplicación de las nueve migraciones no se conservan.
- Las consultas de TP-04 son once (Q1 a Q11), no nueve: Q10 y Q11 se añadieron al aparecer diferencias en producción.

## 6. Trabajo nuevo propuesto

- Cerrar T8-02: cuando Dani aporte la salida literal de `signUp` y confirme que nada se creó desde el panel, marcar su ficha como hecha y anotar la evidencia (cambio `docs` pequeño). Referencias: VER-08, T8-02.
- Marcar T8-03 con el despliegue (T8-05), cuando los cinco usuarios inicien sesión.

## 7. Pull request

https://github.com/ec-dani/fusuma/pull/53 · `chore(despliegue): registro de Supabase y migraciones en producción [T8-01]`
