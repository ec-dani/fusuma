# Verificación y revisión · T3-02 · Funciones move_ticket, mark_ticket_seen, correct_ticket_category y create_manual_ticket

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify T3-02`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 21.8 |
| lint | `npm run lint` | ok | 24.2 |
| format | `npm run format:check` | ok | 8.4 |
| unit | `npm run test:unit` | ok | 55.1 |
| db | `npm run test:db` | ok | 520.6 |
| e2e | `npm run test:e2e` | no aplica | 0 |
| build | `npm run build` | ok | 52.5 |
| audit | `npm audit --audit-level=high` | ok | 11.1 |
| harness | `node scripts/harness/cli.ts check --change T3-02` | ok | 4.2 |

Commit verificado: `f83d4c98f3f7` · Árbol limpio: sí · Fecha (UTC): 2026-12-22T07:13:35Z
<!-- harness:gates:end -->

## 2. Criterios de aceptación

Ejecución de la §1 (`f83d4c98f3f7`); todas las pruebas son del gate `db` salvo indicación.

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| CA-1 | AT-32 las funciones de usuario las ejecuta authenticated y no public ni anon; AT-32 anon recibe 42501; TP-04 | pasa | gate db sobre `f83d4c98f3f7` |
| CA-2 | AT-20 (move_ticket cambia estado y crea un evento) | pasa | gate db sobre `f83d4c98f3f7` |
| CA-3 | AT-18 (el responsable quita la marca al mover), AT-29 (el administrador no la quita) | pasa | gate db sobre `f83d4c98f3f7` |
| CA-4 | AT-20 mover al mismo estado; AT-18 mover un ticket reasignado a su estado actual | pasa | gate db sobre `f83d4c98f3f7` |
| CA-5 | AT-32 move_ticket y mark_ticket_seen: ajeno, inexistente, sin clasificar | pasa | gate db sobre `f83d4c98f3f7` |
| CA-6 | AT-20 dos movimientos simultáneos | pasa | gate db sobre `f83d4c98f3f7` |
| CA-7 | AT-18 mark_ticket_seen (responsable, segunda llamada, administrador) | pasa | gate db sobre `f83d4c98f3f7` |
| CA-8 | AT-15 (corrección, evento, visibilidad) | pasa | gate db sobre `f83d4c98f3f7` |
| CA-9 | AT-16 (tres pruebas: sin opción, keep_resolved/reopen_in_progress/reopen_new, opción sin Resuelto) | pasa | gate db sobre `f83d4c98f3f7` |
| CA-10 | AT-17 misma categoría | pasa | gate db sobre `f83d4c98f3f7` |
| CA-11 | AT-18 Marc quita la marca tras la corrección; AT-18 dos categorías con el mismo responsable | pasa | gate db sobre `f83d4c98f3f7` |
| CA-12 | AT-32 correct_ticket_category (forbidden, ticket_not_classified, ticket_not_found, invalid_input) | pasa | gate db sobre `f83d4c98f3f7` |
| CA-13 | AT-17 dos correcciones simultáneas | pasa | gate db sobre `f83d4c98f3f7` |
| CA-14 | AT-12 el administrador crea un ticket manual (con recorte de los cuatro campos) | pasa | gate db sobre `f83d4c98f3f7` |
| CA-15 | AT-12 campos inválidos o nulos y límites exactos | pasa | gate db sobre `f83d4c98f3f7` |
| CA-16 | AT-32 create_manual_ticket permisos (Lucía, clave secreta, anon) | pasa | gate db sobre `f83d4c98f3f7` |
| CA-17 | AT-41 lista de migraciones | pasa | gate db sobre `f83d4c98f3f7` |

## 3. Definition of Done

- **§2 común.** Cumple: criterios con prueba (§2 arriba); caminos de error probados (forbidden, ticket_not_found, ticket_not_classified, invalid_input, 42501, resolved_action_*); ninguna prueba desactivada ni relajada (solo se amplían la lista de AT-41 y la lista permitida de TP-04); la especificación de contrato (DATA_MODEL §5 y §5.1, C-05) está actualizada y figura en la §7 de la spec con versión `pendiente` (no es un cambio `docs`); sin logs ni secretos; sin dependencias nuevas.
- **README.** No aplica: no cambian el arranque, los scripts ni las variables.
- **§3 de base de datos.** Cumple: migración nueva (`20261222025146_user_functions.sql`) sin tocar migraciones fusionadas; funciones `SECURITY DEFINER` con `search_path` vacío, actor `auth.uid()`, `FOR UPDATE`, `EXECUTE` solo a `authenticated`; prueba DB en RED con el cliente de cada rol y su id (`06-tdd-log.md`); `supabase db reset` y seed en verde en el gate `db`.

## 4. Revisión de código

Veredicto: aprobado. Sin bloqueantes. Importantes: I1 (falta de prueba de `mark_ticket_seen` con la clave secreta) y I2 (este documento sin rellenar), resueltos en P9 y aquí. Menores: M1 (título de AT-18 de mark_seen), M2 (CA-4 con ticket reasignado) y M3 (recorte de email y cuerpo) resueltos con pruebas en P8; M5 (título citado en el plan) ajustado en `04-plan.md`; M4 (orden de REVOKE/GRANT) es solo de lectura y se deja. Tras la revisión se añadieron P8 y P9 y se volvió a ejecutar `verify` (§1).

## 5. Revisión de seguridad

Veredicto: aprobado, con 1 hallazgo medio y 3 bajos. S1 (medio): `FOR UPDATE` se tomaba antes de comprobar la visibilidad; corregido en P8 filtrando la visibilidad en el `WHERE` de `move_ticket` y `mark_ticket_seen` (en `correct_ticket_category` solo entra el administrador, ya comprobado antes). S2 (bajo): `service_role` conserva `EXECUTE` por los privilegios por defecto de Supabase; no es explotable porque `auth.uid()` es nulo y las cuatro funciones devuelven `forbidden`; se acepta y queda cubierto por pruebas con la clave secreta. S3 (bajo): faltaba la prueba con la clave secreta en `mark_ticket_seen` y `correct_ticket_category`; añadida (AT-32). S4 (bajo): el recorte no cubre espacios Unicode (NBSP, U+200B); no es riesgo de seguridad y lo limita la longitud; se anota como decisión de calidad de dato para Dani.

## 6. Ficheros fuera del alcance del plan

Ninguno.
