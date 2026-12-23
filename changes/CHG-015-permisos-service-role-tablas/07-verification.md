# Verificación y revisión · CHG-015 · Permisos mínimos de service_role sobre las tablas

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify CHG-015`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 24.1 |
| lint | `npm run lint` | ok | 46.7 |
| format | `npm run format:check` | ok | 19.7 |
| unit | `npm run test:unit` | ok | 79 |
| db | `npm run test:db` | ok | 357.9 |
| e2e | `npm run test:e2e` | no aplica | 0 |
| build | `npm run build` | ok | 33.9 |
| audit | `npm audit --audit-level=high` | ok | 4.5 |
| harness-tests | `node --test (sin pruebas afectadas)` | no aplica | 0 |
| harness | `node scripts/harness/cli.ts check --change CHG-015` | ok | 2 |

Commit verificado: `5309051cb53d` · Árbol limpio: sí · Fecha (UTC): 2026-12-23T03:00:35Z
<!-- harness:gates:end -->

## 2. Criterios de aceptación

Última ejecución: `verify` sobre `5309051cb53d`, gate `db` en verde (`npm run test:db` completo, 153 pruebas).

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| CA-1 | TP-04 «service_role recibe SELECT en tickets y SELECT, INSERT y UPDATE en profiles y categories (escenario A)» | Pasa | `tests/db/schema/tp-04-service-role-grants.test.ts`; RED #1 y GREEN #2 en `06-tdd-log.md` |
| CA-2 | TP-04 «service_role no tiene TRUNCATE y no escribe en tickets ni ticket_events (escenarios A y B)» | Pasa | mismo fichero |
| CA-3 | TP-04 «la migración no cambia lo de anon, authenticated ni el ACL de ticket_events» | Pasa | mismo fichero |
| CA-4 | AT-35 y AT-41 dentro de `npm run test:db` completo tras `supabase db reset` | Pasa | gate db del bloque §1; `at-41-migrations.test.ts` incluye la migración nueva |
| CA-5 | TP-04 «service_role hace upsert de profiles y categories y lee tickets (escenario A)» | Pasa | mismo fichero |
| CA-6 | Revisión de DATA_MODEL §6 | Cumple | `docs/DATA_MODEL.md` §6 «Privilegios» describe los privilegios de `service_role`, su motivo, el retiro de `TRUNCATE` y que los privilegios por defecto de local no se prometen |

Nota sobre el escenario A: la prueba parte de `ticket_events` sin ningún privilegio y con `TRUNCATE` solo en las otras tres tablas, que es lo que mostró Q10; la prosa de la especificación decía «las cuatro tablas». Registrado con `note` en la bitácora.

## 3. Definition of Done

- §2.1 Alcance: cumple; criterios de §2 de este fichero. No incluye trabajo de otra tarea. Contrato C-01: no cambia estructura ni RLS; DATA_MODEL §6 actualizado y listado en la §7 de la especificación.
- §2.2 Calidad: cumple; typecheck, lint y format en verde en el gate. Sin dependencias nuevas. Identificadores en inglés, comentarios en español.
- §2.3 Pruebas: cumple; cuatro pruebas TP-04 nuevas, con camino de error (privilegios ausentes) y comprobaciones negativas. Ninguna prueba relajada: solo se añadió la migración nueva a la lista esperada de AT-41. Sin modelo real ni secretos.
- §2.4 Seguridad: cumple; sin secretos ni logs. Entrada externa y errores de usuario: no aplica, solo privilegios de base de datos.
- §2.5 Integración: PR en `completion`; revisión por subagentes en §4 y §5; README: no aplica, no cambia arranque, scripts ni variables.
- §3.1 Migraciones: migración creada con `supabase migration new`, ninguna migración fusionada editada (DP-02); `supabase db reset` aplicado con la migración nueva sin error; `npm run seed` directo no se puede lanzar en esta sesión (necesita `.env.local`), el seed se ejecuta dentro de `seed.test.ts` (AT-41), verde en el gate db; funciones: no aplica, no se crean ni cambian.

## 4. Revisión de código

Veredicto: aprobado

Sin bloqueantes. Hallazgos:

- [I1, importante] La especificación decía que los escenarios A y B actúan sobre las cuatro tablas, y la prueba deja `ticket_events` sin tocar (como Q10 y como la migración). Aceptado sin tocar `03-spec.md` (cambiar su prosa invalidaría el hash de la aprobación): el escenario real queda descrito en §2 de este fichero y en la nota del CLI. DATA_MODEL §6 dice «se le retira `TRUNCATE` en las cuatro tablas», que es cierto como estado final (en `ticket_events` ya estaba revocado por T2-04); no se retoca para no obligar a repetir la verificación por un cambio de redacción. CA-2 sobre `ticket_events` comprueba el estado heredado; se dice en `08-completion.md`.
- [M1, menor] RED y GREEN de P1 comparten commit; el orden consta en `06-tdd-log.md` (#1 con 4 fallos, #2 con 4 pasan). Sin acción.
- [M2, menor] La prueba parte la migración con `split(";")`; hoy es correcto porque filtra comentarios por líneas y la migración no tiene literales con `;`. Sin acción; si la migración crece, revisar.
- [M3] §4 y §5 pendientes: rellenados aquí.

## 5. Revisión de seguridad

Veredicto: aprobado

Sin bloqueantes. Hallazgos:

- [S1, importante] La migración solo retira `TRUNCATE`: en local `service_role` conserva `DELETE`, `INSERT` y `UPDATE` sobre `tickets` y el resto de privilegios por defecto. No afecta a producción (parte de solo `TRUNCATE`, queda exactamente lo concedido) y es la divergencia aceptada en DA-2. Se registra en `08-completion.md`; cerrarla requeriría un cambio aparte que revoque y reescriba pruebas.
- [S2, menor] El escenario A no comprueba que `profiles` y `categories` carezcan de `DELETE`; la migración no lo concede, así que no hay defecto. Aserción opcional; sin acción.
- Comprobado: la migración concede lo mínimo para `system-tickets.ts` y `seed.ts`; no toca `anon`, `authenticated` ni `ticket_events` (SEC-04); la prueba reproduce el estado de producción y falla sin la migración.
- Propuesta del revisor: una verificación manual tras aplicar la migración en producción (Q10 debe mostrar `SELECT` en `tickets`, `SELECT`, `INSERT` y `UPDATE` en `profiles` y `categories`, y nada más); es el cierre de T8-02 por Dani.

## 6. Ficheros fuera del alcance del plan

- `tests/db/schema/at-41-migrations.test.ts`: lista de migraciones esperadas de AT-41; sin añadir la migración nueva fallaba (visto en el primer `test:db` completo). Cambio mínimo, no relaja ninguna aserción.
