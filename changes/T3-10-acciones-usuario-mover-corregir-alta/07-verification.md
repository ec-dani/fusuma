# Verificación y revisión · T3-10 · Server Actions de mover y marcar como visto

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify T3-10`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 24.8 |
| lint | `npm run lint` | ok | 28.6 |
| format | `npm run format:check` | ok | 14 |
| unit | `npm run test:unit` | ok | 68.4 |
| db | `npm run test:db` | ok | 369.7 |
| e2e | `npm run test:e2e` | ok | 53.2 |
| build | `npm run build` | ok | 23 |
| audit | `npm audit --audit-level=high` | ok | 8.1 |
| harness | `node scripts/harness/cli.ts check --change T3-10` | ok | 2.5 |

Commit verificado: `282907e9e277` · Árbol limpio: sí · Fecha (UTC): 2026-12-22T11:55:56Z
<!-- harness:gates:end -->

## 2. Criterios de aceptación

Ejecución de la §1 (`282907e9e277`); todas las pruebas son del gate `unit` (nivel U, con dobles, sin base de datos ni modelo real).

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| CA-1 | AT-33 moveTicket/markTicketSeen sin sesión (forbidden sin validar ni llamar a la base de datos); TP-10 | pasa | gate unit sobre `282907e9e277` |
| CA-2 | TP-10 moveTicket y markTicketSeen con id no UUID, estado inválido, campo de menos o de más | pasa | gate unit sobre `282907e9e277` |
| CA-3 | AT-33 / TP-10 llamadas a move_ticket y mark_ticket_seen con el cliente de usuario, `{ ok: true, data }` y `revalidatePath` | pasa | gate unit sobre `282907e9e277` |
| CA-4 | TP-10 traducción de ticket_not_found, ticket_not_classified, forbidden, invalid_input y código fuera del catálogo (internal_error) | pasa | gate unit sobre `282907e9e277` |
| CA-5 | TP-10 correctTicketCategory sin sesión o con un responsable devuelve forbidden sin validar | pasa | gate unit sobre `282907e9e277` |
| CA-6 | TP-10 correctTicketCategory con categoría desconocida, opción fuera de las tres o campos de más (las categorías son cuatro, ver §6) | pasa | gate unit sobre `282907e9e277` |
| CA-7 | TP-10 correctTicketCategory llama con `p_resolved_action` null o la opción, con el cliente de usuario | pasa | gate unit sobre `282907e9e277` |
| CA-8 | TP-10 correctTicketCategory traduce resolved_action_required, resolved_action_not_allowed, ticket_not_classified y forbidden | pasa | gate unit sobre `282907e9e277` |
| CA-9 | TP-10 createManualTicket sin sesión o con un responsable devuelve forbidden sin crear ningún cliente | pasa | gate unit sobre `282907e9e277` |
| CA-10 | AT-26 createManualTicket con campos fuera de límites devuelve invalid_input con fieldErrors; AT-26 valores recortados | pasa | gate unit sobre `282907e9e277` |
| CA-11 | AT-26 un campo category y los $ACTION_ se ignoran y no llegan a la función | pasa | gate unit sobre `282907e9e277` |
| CA-12 | AT-12 createManualTicket llama a create_manual_ticket y clasifica con el cliente de sistema creado tras el ticket; AT-12 con una función que no devuelve un id de ticket da internal_error | pasa | gate unit sobre `282907e9e277` |
| CA-13 | AT-12 si el informe no tiene classified igual a 1 o el servicio lanza, devuelve ok con unclassified | pasa | gate unit sobre `282907e9e277` |
| CA-14 | TP-10 createManualTicket traduce un error de la función sin crear el cliente de sistema; TP-10 internal_error | pasa | gate unit sobre `282907e9e277` |
| CA-15 | TP-10 con valores centinela en los cuatro campos, ningún log los contiene | pasa | gate unit sobre `282907e9e277` |
| CA-16 | TP-10 solo create-manual-ticket.ts importa el cliente de sistema; TP-10 los tres ficheros empiezan con use server y solo exportan funciones asíncronas; TP-10 el contrato detecta export con llaves, por defecto y reexportaciones | pasa | gate unit sobre `282907e9e277` |

## 3. Definition of Done

- **§2 común.** Cumple: cada criterio tiene prueba con id en el título (§2 arriba); caminos de error probados en las cuatro acciones (forbidden, invalid_input, errores del catálogo, internal_error, excepciones, fallo de clasificación); ninguna prueba existente desactivada ni relajada (no se tocó ninguna; no hay `.only`, `.skip` ni `.todo`); sin logs con contenido de correos (CA-15, TP-10); `282907e9e277` con todos los gates en verde (typecheck, lint, format, unit, db, e2e, build, audit, harness).
- **Especificación.** Cumple: `docs/ARCHITECTURE.md` §5.5 recoge el contrato C-09 y está en la §7 de la especificación con versión `pendiente` (cambio `feature`). Las fichas de TASK_BREAKDOWN se marcan en completion.
- **README.** No aplica: no cambian el arranque, los scripts ni las variables. Nota: el gate e2e necesita `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` y `SUPABASE_SECRET_KEY` en el entorno (T2-11); se exportaron desde `supabase status` local solo para ese proceso.
- **§3.2 Server Actions.** Cumple: orden guarda, Zod, cliente de usuario, RPC, traducción, revalidación; clave secreta solo en `create-manual-ticket.ts` tras `requireAdmin` y tras crear el ticket (TP-10); mensajes genéricos (SEC-14) y log solo con acción y código (SEC-13); ficheros `"use server"` solo con funciones asíncronas (TP-10).

## 4. Revisión de código

Veredicto: aprobado. Sin bloqueantes. Importantes: I1 (este documento sin rellenar), resuelto aquí; I2 (las desviaciones de la especificación solo en notas), resuelta ajustando DD-8 y DD-6 sin tocar criterios y registrándolas en §6. Nits: N1 (el valor de la RPC se usaba sin comprobar), resuelto en P11; N2, N3 y N4 aceptados (coinciden con DD-5, título cosmético, pruebas que pasan de entrada anotadas con `note`). La revisión se hizo sobre el commit anterior a P11; P11 solo añade la guarda del id y el endurecimiento del contrato de exportaciones, con sus pruebas.

## 5. Revisión de seguridad

Veredicto: aprobado. Sin hallazgos críticos ni altos. S1 (medio, alta sin límite de frecuencia ni idempotencia): aceptado en el MVP porque solo llega un administrador; se propone deshabilitar el botón mientras la acción está pendiente en la pantalla (T6-12). S2 (bajo, `ticketId` en el log del clasificador): descartado, SEC-13 prohíbe contenido de correos y respuestas del modelo, no ids, y el código es anterior al cambio. S3 (bajo, el contrato de exportaciones no detectaba `export { x }`): resuelto en P11 con prueba sintética. S4 (revalidar con `false`) y S5 (verificar el Origin en un POST, VER manual de despliegue): anotados, sin cambio. Controles SEC-06, SEC-07, SEC-13, SEC-14 y SEC-15: cumplen. Revisión sobre el commit anterior a P11.

## 6. Ficheros fuera del alcance del plan

- `src/server/actions/command.ts`: ayudante común de las cuatro acciones (llamada con el cliente de usuario, traducción de errores, revalidación y log); evita repetir el orden del contrato C-09 en cada fichero. No es `"use server"`.
- `tests/unit/actions/action-helpers.ts`: dobles compartidos (sesión, cliente de usuario, `next/cache`) de las pruebas de acciones.
- Desviación de CA-6: el criterio dice «una de las cinco» categorías, pero `CATEGORY_CODES` tiene cuatro; la acción y la prueba usan las cuatro reales. Cambiar el texto del criterio invalidaría la aprobación, así que se corrige en la consolidación.
- Desviación de CA-12 / DD-8: el clasificador se obtiene con `getClassifier()` de `@/server/classifier` (equivale a `createClassifier(getConfig().classifier)` con caché), no con la factoría directa; DD-8 y DD-6 ajustadas.
