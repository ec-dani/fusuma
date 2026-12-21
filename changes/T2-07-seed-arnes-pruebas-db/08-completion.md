# Cierre · T2-07 · Script de seed

> Fase 8. Documentación, trazabilidad y estado del proyecto al día.

## 1. Resumen

El repositorio tiene ya un seed idempotente (`npm run seed`) con los cinco usuarios demo y las cuatro categorías, un arnés de pruebas DB (clientes por rol y factoría de tickets, contrato C-02) que recrea y siembra la base antes de `npm run test:db`, todas las pruebas de `tests/db/schema/` en Vitest y las pruebas de seguridad del esquema con clientes reales (AT-31, AT-32, AT-35, AT-13, CHECK de `tickets` y auditoría de catálogo TP-04). Agrupa T2-07, T2-08 y T2-10.

## 2. Documentación actualizada

- `docs/TEST_PLAN.md`: filas TP-20 (arnés, T2-08) y REV-04 (T2-10); versión «pendiente».
- `README.md`: `npm run seed`, credenciales demo y `npm run test:db` con Vitest (CA-5, DA-6).
- `docs/TASK_BREAKDOWN.md`: fichas T2-07, T2-08 y T2-10 marcadas como hechas, con sus criterios.

## 3. Trazabilidad

RF-13, RF-26 y RNF-02 → T2-07 → AT-41 y AT-30 (datos). Habilitadora → T2-08 → TP-20. RF-04, RF-27 a RF-30, RNF-08 y SEC-01 a SEC-05 → T2-10 → AT-31, AT-32, AT-35, AT-13, AT-41 (CHECK), TP-04 y REV-04. No se tocó `docs/TRACEABILITY_MATRIX.md`: no cambia ningún requisito ni prueba asignada. Queda propuesto reflejar allí que T2-08 deja de ser tarea sin prueba propia (TP-20); ver §6.

## 4. Estado del proyecto

Fichas T2-07, T2-08 y T2-10 de TASK_BREAKDOWN marcadas como hechas en el cambio T2-07. Con esto queda hecha la tanda {T2-07, T2-08, T2-10} del carril L1; siguen T2-09 (cambio `harness` aparte) y T3-07. `changes/INDEX.md` regenerado con `index`.

## 5. Desviaciones

- La firma real es `runSeed(client, demoPassword)`, no `runSeed(config, client)` como decía DD-1 (observación M3 de la revisión); la configuración se valida antes en `scripts/seed.ts`.
- `tests/db/schema/at-35-events-append-only.sql` y `at-41-ticket-events.sql` cambian un recuento cada uno (acotado a su ticket) y `sql.ts` vacía la base dentro de cada bloque revertido: lo exigen el seed y la factoría, sin pérdida de cobertura (07 §6).
- Se añadió la tarea P10 tras la revisión de código (borrar `stack.ts` y asertar 23514).
- REV-04 conserva su versión original en `at-34-local-auth.test.ts` y añade la ampliada: 33 títulos con id.
- Verificado en una pila Supabase local compartida por todos los worktrees: una sola ejecución a la vez de `npm run test:db` por máquina.

## 6. Trabajo nuevo propuesto

1. T8-03 (seed de producción): exigir `DEMO_PASSWORD` fuerte, confirmación de Dani (DP-16) y un VER-xx que compruebe que el valor de producción difiere del de desarrollo. El valor local por defecto vive solo en `tests/db/harness/globalSetup.ts` y no debe llegar a producción (observación del coordinador, 16:03Z). Referencias: SEC-08, SEC-13, `02-impact.md`.
2. Pasar `--local` a `supabase db reset` y `supabase db query` en `tests/db/harness/sql.ts` (menor de la revisión de seguridad).
3. Alinear `docs/` y `.claude/rules/database.md` con DA-3 y DA-7 (clientes reales y RED con expectativa invertida).
4. Reflejar en `TRACEABILITY_MATRIX` que T2-08 ya tiene prueba propia (TP-20).

## 7. Pull request

Pendiente: se abre con el permiso de Dani. Título previsto: `feat(db): seed, arnés de pruebas DB y pruebas de seguridad del esquema [T2-07]`.
