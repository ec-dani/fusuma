# Cierre · CHG-015 · Permisos mínimos de service_role sobre las tablas

> Fase 8. Documentación, trazabilidad y estado del proyecto al día.

## 1. Resumen

Una migración nueva concede a `service_role` los privilegios de tabla mínimos que el servidor y el seed usan (`SELECT` en `tickets`; `SELECT`, `INSERT` y `UPDATE` en `profiles` y `categories`) y le retira `TRUNCATE`. Sin ella, en el Supabase de producción (donde `service_role` solo tenía `TRUNCATE`) fallarían el seed de T8-03, la importación y el reintento. Una prueba TP-04 nueva recrea el estado de producción dentro de una transacción que se deshace.

## 2. Documentación actualizada

`docs/DATA_MODEL.md` §6 «Privilegios»: privilegios de `service_role` y su motivo (versión nueva «pendiente»; la sube la consolidación, tipo `fix`).

## 3. Trazabilidad

SEC-02 y SEC-03 (mínimo privilegio) → CHG-015 P1 → TP-04 (cuatro pruebas en `tests/db/schema/tp-04-service-role-grants.test.ts`); AT-41 actualizado con la migración nueva. CA-2 sobre `ticket_events` comprueba el estado heredado de T2-04, porque la migración no lo toca. TRACEABILITY_MATRIX: sin filas nuevas (no hay ids nuevos).

## 4. Estado del proyecto

CHG-015 no tiene ficha propia en TASK_BREAKDOWN. Desbloquea T8-02 (aplicar migraciones en producción) y T8-03 (seed de producción), que siguen abiertas hasta que Dani aplique la migración y repita Q10. `changes/INDEX.md` regenerado.

## 5. Desviaciones

- El escenario A de la prueba parte con `ticket_events` sin ningún privilegio y `TRUNCATE` solo en las otras tres tablas (como mostró Q10), y el B con `grant all` solo en esas tres; la prosa de `03-spec.md` §3 decía las cuatro tablas. Los criterios no cambian.
- Divergencia local/producción aceptada en DA-2: local conserva `INSERT`, `UPDATE` y `DELETE` de `service_role` sobre `tickets` y el resto de privilegios por defecto (`DELETE`, `REFERENCES`, `TRIGGER`, `MAINTAIN`) en las tablas. Producción queda con exactamente lo concedido. Una prueba o código que dependa de un privilegio que producción no tiene pasaría en local y fallaría allí.
- `at-41-migrations.test.ts` se tocó para añadir la migración a la lista esperada (justificado en 07 §6).

## 6. Trabajo nuevo propuesto

- Igualar los privilegios por defecto de `service_role` en local con los de producción (revocar y reescribir las pruebas que usan la clave secreta directamente sobre tablas). Motivo: evitar falsos verdes. Referencias: DA-2, S1 de la revisión de seguridad. Opcional.

## 7. Pull request

https://github.com/ec-dani/fusuma/pull/51 · `fix(db): privilegios mínimos de service_role sobre las tablas [CHG-015]`
