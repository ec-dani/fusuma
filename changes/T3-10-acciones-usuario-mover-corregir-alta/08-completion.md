# Cierre · T3-10 · Server Actions de mover y marcar como visto

> Fase 8. Documentación, trazabilidad y estado del proyecto al día.

## 1. Resumen

Las cuatro Server Actions de usuario, cerradas con el contrato C-09: `moveTicket` y `markTicketSeen` (T3-10), `correctTicketCategory` para el administrador (T3-11) y `createManualTicket` (T5-05), que crea el ticket con el cliente de usuario y lo clasifica con el cliente de sistema; si la clasificación falla, el ticket queda `unclassified`. Todas siguen sesión, Zod, cliente de usuario, RPC, errores del catálogo y revalidación, y devuelven `{ ok, data }` o `{ ok: false, error, message, fieldErrors? }`, la misma forma que las acciones de importación.

## 2. Documentación actualizada

`docs/ARCHITECTURE.md`: §5.5 «Contrato de las Server Actions de usuario (C-09)» y el diagrama de §5.3 con `moveTicket`. Versión de `docs/` sin cambio: es un cambio `feature` y la §7 de la especificación la deja `pendiente`. README: sin cambios.

## 3. Trazabilidad

RF-18 → T3-10 → AT-33 (acción), TP-10; RF-24, RF-31, RF-33 y RF-34 → T3-11 → TP-10; RF-05, RF-12 y RF-23 → T5-05 → AT-12, AT-26, TP-10. Las filas de TRACEABILITY_MATRIX ya citan T3-10, T3-11 y T5-05 con esos requisitos; sin filas nuevas.

## 4. Estado del proyecto

Fichas T3-10, T3-11 y T5-05 de TASK_BREAKDOWN marcadas como hechas. Pertenecen a la fase F3 (Server Actions de usuario); no cierran el hito H3, que se mide con las funciones de base de datos. T6-05, T6-06, T6-08 y T6-12 ya pueden usar el contrato C-09 al fusionarse este cambio. `changes/INDEX.md` regenerado con `index`.

## 5. Desviaciones

Dos, ambas anotadas con `note` y en `07-verification.md` §6: CA-6 dice «cinco» categorías y son cuatro (el texto del criterio se corrige en la consolidación, porque cambiarlo invalida la aprobación); el clasificador del alta se obtiene con `getClassifier()` (equivale a `createClassifier(getConfig().classifier)` con caché) y DD-8 y DD-6 se ajustaron. Se añadió la tarea P11 por los hallazgos de las revisiones, sin cambiar criterios.

## 6. Trabajo nuevo propuesto

- Deshabilitar el botón del alta mientras la acción está pendiente, y valorar idempotencia o límite de frecuencia (S1 de la revisión de seguridad), en T6-12.
- Corregir en la especificación el texto de CA-6 («cuatro» categorías) en la consolidación.
- Verificación manual de despliegue: un POST a la acción con `Origin` ajeno debe rechazarse (S5).

## 7. Pull request

Pendiente: se abre tras el permiso de dani. Título propuesto: `feat(actions): acciones de usuario mover, marcar visto, corregir categoría y alta manual [T3-10]`.
