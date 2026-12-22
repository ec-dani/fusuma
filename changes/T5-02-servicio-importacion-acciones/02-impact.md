# Impact analysis · T5-02 · Servicio de importación

> Fase 2. Qué toca el cambio, con ids y secciones concretas. Cada dimensión se responde o se marca «No aplica: <motivo>».

## Requisitos

- RF-01, RF-03, RF-04, RF-05: el servicio valida el fichero y llama a `import_email_tickets`; la idempotencia (`ON CONFLICT`) la da la función (T3-06), el servicio no puede duplicar (AT-02, AT-03).
- RF-14 y RF-10: tras importar, clasifica los `pending` de origen `email`, también los de un corte anterior; un fallo deja el ticket `failed` con su código, no lo pierde.
- RF-37 y DP-10: informe con leídos, creados, omitidos, clasificados, fallidos y duración (C-10).
- RF-02 y RF-25: las acciones de importar y reintentar son de administrador.
- A-15: no se reclasifica lo clasificado ni lo fallido en la importación; el reintento es explícito y de un ticket.
- RNF-10: 50 correos en menos de 2 minutos con `CLASSIFIER_CONCURRENCY` (R-08).

## Arquitectura

AD-06 (persistir primero, clasificar después) y AD-07 (clasificación síncrona dentro de la acción, concurrencia limitada, sin colas). Toca `src/server/tickets/` (servicio de importación, sin Next ni `server-only`, con puertos inyectados) y `src/server/actions/` (Server Actions `"use server"`, solo exportaciones asíncronas) según ARCHITECTURE §4. Reutiliza `classifyTickets` de T5-01 sin cambiarlo. `maxDuration = 300` pertenece a la ruta que aloja las acciones (ARCHITECTURE §9); esa página la crea T6-11 (pregunta 3 de discovery).

## Modelo de datos

Ninguna migración ni cambio de tablas. Usa `import_email_tickets(p_emails jsonb) returns table (external_id, ticket_id, created)` (T3-06, PR 27, `service_role`) y lee `tickets` con el cliente de sistema (solo `id`, `subject`, `body`, `classification_status`, `source`); las escrituras van por las funciones de T3-06 y T3-07. No cambia DATA_MODEL salvo, si se decide el puerto de lectura, aclarar en §5 que el servicio lee los pendientes con consulta directa del sistema (a decidir en la especificación).

## Seguridad

SEC-07 (crítico): `requireAdmin()` antes de crear el cliente de sistema o el clasificador, en ambas acciones, y el espía del clasificador registra 0 llamadas si falla (AT-04, TP-10). SEC-17 (control del gasto en el modelo: el reintento solo acepta tickets sin clasificar y el lote tiene concurrencia y duración acotadas). SEC-06 (identidad con `getClaims`, ya en T2-11). Entra la clave secreta (cliente de sistema) y el modelo real desde una superficie nueva alcanzable por el navegador: **revisión de seguridad obligatoria** (`security_review: required`, HC-21: toca `src/server/actions/**` y `src/server/classifier/**`-adyacente). El fichero de correos entra validado con Zod (T1-10) y la base lo vuelve a restringir. Sin logs de asunto, cuerpo ni respuestas del modelo (SEC-13); los errores al usuario son genéricos (C-04).

## Clasificador IA

Usa C-06 y C-07 sin cambiarlos: el servicio solo orquesta `classifyTickets`. Las pruebas usan el clasificador falso (nunca el modelo real en CI). `config_error` detiene el lote y deja los demás `pending`; la siguiente importación los recoge. Sin cambios de prompt, esquema ni evaluación.

## Funcionalidades afectadas

Ninguna pantalla cambia todavía: los botones llegan con T6-11 y T6-07. Habilita T5-03 (CLI, mismo servicio), T6-07, T6-11, T7-01 y T8-06. Deben seguir en verde: AT-01 a AT-05 de T3-06/T3-07/T5-01 a nivel de funciones, TP-04, AT-32 y las unitarias del clasificador y de T5-01.

## Dependencias y contratos

Fusionadas: T1-10 (pool y esquema), T3-07 y T5-01 (PR 28), T4-04 y T4-06. **En PR:** T3-06 (PR 27, abierto, verificación). **En curso:** T2-11 (L3, implementación; trae `requireAdmin` y el cliente de sistema `server-only`). Se preparan fases 1 a 4 con las dos en PR/en curso (DM-08); la implementación espera a que ambas estén en `main`. Contratos usados congelados: C-01, C-02, C-03, C-04, C-05 (T3-06 y T3-07), C-06, C-07. **Se crea C-10** (informe de importación) y se concretan en C-09 las firmas de `importEmails` y `retryClassification`. Choques posibles: T5-03 (CLI) y T6-11 consumen C-10; avisar al cerrar. No toco T3-02, T3-03, T3-05 (L4).

## Riesgos

- R-08 y RNF-10: la importación podría superar los 300 s; el servicio es reanudable (los `pending` se completan en la siguiente ejecución).
- Doble clic o dos administradores a la vez: `import_email_tickets` es idempotente (AT-03) y `apply` ignora tickets ya clasificados (AT-10); el segundo lote cuenta «ya clasificados».
- `config_error` en mitad: lote detenido, restantes `pending` (no `failed`).
- Una acción llamada sin sesión de administrador no debe crear el cliente de sistema ni el clasificador (TP-10): se prueba con un espía en la factoría.
- Dependencia de T2-11 y T3-06 aún sin fusionar: si se retrasan, el cambio espera o T5-04 se separa (`reopen`).
- El informe es contrato C-10: un cambio posterior en T6-11 obligaría a reabrir; se congela al fusionar.

## Skills aplicadas

`supabase-security` (la acción crea el cliente de sistema solo tras `requireAdmin`, sin exponer la clave) y `ai-classification` (el servicio no cambia el clasificador; `config_error` detiene el lote; sin contenido en logs). Cambió: la revisión de seguridad queda como obligatoria y se añade la prueba del espía de la factoría para AT-04/TP-10.
