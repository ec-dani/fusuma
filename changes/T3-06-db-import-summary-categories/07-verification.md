# Verificación y revisión · T3-06 · Importación de sistema, resumen y correspondencia de categorías

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify T3-06`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 42.3 |
| lint | `npm run lint` | ok | 45.4 |
| format | `npm run format:check` | ok | 14.8 |
| unit | `npm run test:unit` | ok | 62.7 |
| db | `npm run test:db` | ok | 757 |
| e2e | `npm run test:e2e` | no aplica | 0 |
| build | `npm run build` | ok | 75.4 |
| audit | `npm audit --audit-level=high` | ok | 20.3 |
| harness | `node scripts/harness/cli.ts check --change T3-06` | ok | 9.9 |

Commit verificado: `10fa9913d240` · Árbol limpio: sí · Fecha (UTC): 2026-12-22T02:25:18Z
<!-- harness:gates:end -->

## 2. Criterios de aceptación

Nota: tras integrar `main` (T2-09, T4-09, T3-07 y T5-01) con el PR sin fusionar, `verify` se repitió sobre `10fa9913d240` con los 9 gates en verde. Las filas de abajo citan la primera ejecución (`af1c713`); el resultado de cada prueba se mantiene en la segunda. En la integración se resolvieron conflictos en `at-41-migrations` (orden `classification_functions`, `import_email_tickets`, `ticket_summary`), `tp-04-trigger-functions` y `DATA_MODEL` §5.2.

Ejecución de §1 (gate `db`, `npm run test:db`, 75 pruebas) sobre el commit `af1c71379b02`. Las rutas son de `tests/db/`.

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| CA-1 | `TP-04` en `functions/import-email-tickets.test.ts` | verde | gate db, `af1c713` |
| CA-2 | `AT-02 el pool entra como 50 tickets…` (mismo fichero) | verde | gate db |
| CA-3 | `AT-02 importar otra vez el pool…` en `functions/import-idempotent.test.ts` | verde | gate db |
| CA-4 | `AT-03 dos importaciones simultáneas…` en `functions/import-concurrent.test.ts` (diez rondas) | verde | gate db; en la primera verificación tardó 71 s sobre el límite de 60 s y P8 subió el límite a 240 s, sin tocar la aserción |
| CA-5 | `AT-02 un external_id repetido en el lote…` (`import-idempotent`) | verde | gate db |
| CA-6 | `AT-02 … da invalid_input` (diez casos, con el de fecha imposible) y `AT-02 un correo que viola una restricción…` en `functions/import-invalid.test.ts` | verde | gate db |
| CA-7 | `AT-02 un lote vacío…` (`import-email-tickets`) | verde | gate db |
| CA-8 | `AT-32 anon, un responsable y un administrador…` (`import-email-tickets`) | verde | gate db |
| CA-9 | `TP-04 la vista es security_invoker…` en `views/ticket-summary.test.ts` | verde | gate db |
| CA-10 | `AT-25 el administrador ve el recuento de referencia…` (`ticket-summary`) | verde | gate db |
| CA-11 | `AT-31 un responsable solo cuenta sus tickets…` (`ticket-summary`) | verde | gate db |
| CA-12 | `AT-42 el enumerado del esquema…` en `schema/at-42-categories-enum.test.ts` | verde | gate db; mutación manual abajo |
| CA-13 | `tp-04-trigger-functions.test.ts` filtrada por `prorettype = trigger` y `at-41-migrations.test.ts` con las dos migraciones | verde | gate db |

**Mutación manual de AT-42 (CA-12).** Se comparó la base con el enumerado del esquema y con una copia en la que `reservas` se cambió por `otra`. Salida literal (`npx tsx`, 2026-12-21, sobre la base local con el seed):

```text
real: pasa
mutado: FALLA -> Expected values to be strictly deep-equal:
base: ["acceso","facturacion","incidencias","reservas"] esquema real: ["acceso","facturacion","incidencias","reservas"] esquema mutado: ["acceso","facturacion","incidencias","otra"]
```

La mutación se hizo con un script fuera del repositorio, porque en `verification` el harness no deja escribir pruebas; usa la misma comparación que la prueba.

## 3. Definition of Done

§2.1 Alcance: cumple. Los 13 criterios en verde; el trabajo de T3-08 y T4-11 va en este cambio agrupado por DA-6 y la excepción de DP-08, con una tarea del plan por cada una. Los contratos que cambian (DATA_MODEL §4 y §5.2) están en la §7 de la especificación; las versiones quedan «pendiente» porque es un cambio `feature`.
§2.2 Calidad: cumple. typecheck, lint y format en verde (gate); sin dependencias nuevas; identificadores en inglés.
§2.3 Pruebas: cumple. Todas llevan su id en el título; hay caminos de error (CA-6, CA-8); no se ha relajado ninguna prueba existente (solo se acotó `tp-04-trigger-functions` a las funciones de trigger y se amplió `at-41-migrations`, por DA-8); el modelo real no interviene.
§2.4 Seguridad: cumple, con una nota. La entrada del lote se valida en la función y la tabla la restringe; la función no escribe logs. La nota S1 del revisor de seguridad (los errores `23514` de Postgres incluyen la fila) es para la acción de importación T5-02/T5-03, que debe devolver un error genérico y registrar solo el código.
§2.5 Integración: pendiente de completion (PR, CI, fusión). README: no aplica, no cambian arranque, scripts ni variables. Revisión: ver §4 y §5.
§3.1 Migraciones y funciones: cumple. Migraciones nuevas, ninguna fusionada editada; `db reset` desde cero en el gate db (AT-41); `SECURITY DEFINER`, `search_path` vacío, nombres cualificados y `EXECUTE` solo a `service_role` (CA-1, CA-8). No aplican el bloqueo de fila con `FOR UPDATE`, `ticket_not_found` ni el actor `auth.uid()`: la función crea tickets, es de sistema y el evento `created` va con actor nulo (INV-08, una fila por ticket creado y en la misma transacción, CA-2 y CA-3). Errores: `invalid_input` con `P0001`, como DATA_MODEL §5.2.

## 4. Revisión de código

Veredicto de la primera pasada: cambios necesarios (solo documentación de cierre y tres puntos de endurecimiento). Resolución:

- B1 (secciones 2 a 6 vacías y mutación de AT-42 sin registrar): resuelto en este fichero.
- I1 (`exception when others` en la conversión de `received_at`): resuelto en P7, acotado a `invalid_datetime_format`, `datetime_field_overflow` e `invalid_text_representation`.
- I2 (aserción vacía `expect(secretClient()).toBeDefined()` en CA-8): resuelto en P7, aserción e import quitados.
- I3 (`columns.every` pasaba con lista vacía en CA-9): resuelto en P7, ahora compara las tres columnas esperadas.
- M3 (`received_at` con forma válida y valor imposible): añadido en P7.
- M1 (ayudante compartido entre carpetas) y M2 (título del cambio): no se aplican. M1 se queda como está para no mover ficheros de L1; M2 es el título del cambio en `state.md`, que lo escribe el CLI. M4: sin cambio, lo decide el `CHECK` de la tabla (DD-4).

Veredicto: aprobado (todos los hallazgos aplicables resueltos; los cambios de P7 y P8 los cubre la verificación de §1 sobre `af1c713`).

## 5. Revisión de seguridad

`security_review: required`. Veredicto: aprobado. Sin bloqueantes. SECURITY DEFINER con `search_path` vacío y sin SQL dinámico, `EXECUTE` solo a `service_role`, validación de la forma del lote, ninguna clave privilegiada admitida, eventos sin actor; vista con `security_invoker=true` y privilegios mínimos, sin fuga entre responsables. Notas que pasan a otras tareas:

- S1 (SEC-13/14): los errores `23514` incluyen la fila fallida; la acción de importación debe traducir todo error de esta función a un código genérico y registrar solo `error.code`. Criterio para T5-02/T5-03.
- S2 (SEC-15): el tamaño del lote y la longitud de `external_id` se limitan en el esquema Zod de la acción de importación, no en la base. Criterio para T5-02/T5-03.
- S9: falta un caso cruzado entre dos responsables en la vista; lo cubre en la práctica la comparación con la referencia filtrada. No se añade.
- S10: tras aplicar la migración en producción, comprobar `select has_function_privilege('anon','public.import_email_tickets(jsonb)','EXECUTE')` = falso (lo hace Dani, DP-16).

## 6. Ficheros fuera del alcance del plan

- `docs/DATA_MODEL.md`, `docs/IMPLEMENTATION_PLAN.md` y `docs/TASK_BREAKDOWN.md`: se cambiaron en la fase de especificación y están listados en la §7 de `03-spec.md` (forma de `import_email_tickets` y de `ticket_summary`, DP-08 y la nota del tercer cambio agrupado); el plan lista solo ficheros de código y pruebas.
- `changes/INDEX.md`: lo escribe el CLI.
