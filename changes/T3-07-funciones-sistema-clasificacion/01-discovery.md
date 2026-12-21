# Discovery · T3-07 · Funciones de sistema `apply_ticket_classification` y `record_classification_failure`

> Fase 1. Qué se quiere cambiar, por qué y qué problema resuelve. Todavía sin solución.

## Qué se quiere cambiar

Que el resultado de clasificar un ticket (éxito del modelo o fallo definitivo) se guarde en la base de datos de forma atómica y solo si el ticket sigue sin clasificar, y que un servicio del servidor clasifique una lista de tickets con concurrencia limitada y aplique cada resultado con esas funciones. Cambio agrupado: T3-07 (funciones `apply_ticket_classification` y `record_classification_failure`) y T5-01 (servicio de clasificación de tickets), porque T5-01 solo depende de T3-07 y de contratos ya fusionados (T4-04, T4-06).

## Por qué

RF-09, RF-10, RF-13, RF-14, RF-29, RF-30, RF-38, RNF-10, SEC-03; AD-06 (persistir primero, clasificar después, con comprobación de estado) y AD-07 (clasificación síncrona con concurrencia 5); INV-01, INV-02, INV-07; DATA_MODEL §5.2; ARCHITECTURE §5.1 y §5.2.

## Problema que resuelve

Hoy los tickets importados no pueden pasar de «Sin clasificar»: no hay forma de persistir la salida del clasificador (C-06, ya fusionado) ni un servicio que lo orqueste. Sin este cambio quedan bloqueadas T5-02 (importación), T5-04 (Server Actions de importar y reintentar), T6-07 y T7-01 (E2E), y las pruebas AT-05, AT-07 (DB), AT-10, AT-13 y AT-14.

## Origen

Fichas T3-07 (funciones de sistema, M, depende de T2-10, hecha) y T5-01 (servicio de clasificación, M, depende de T3-07, T4-04 y T4-06). Petición de Dani vía coordinador (21/12/2026 21:41Z): «cada uno agrupe sus siguientes tareas con las que puedan igual que antes».

## Fuera de alcance

- `import_email_tickets` (T3-06) y el servicio de importación (T5-02): T3-06 es del carril L2 y no está fusionada; T5-02 depende de ella.
- Las Server Actions de importar y reintentar (T5-04) y la pantalla.
- `set_category_owner` (DATA_MODEL §5.2, opcional, RF-42).
- La política de reintentos y los códigos de error: ya los resuelve el clasificador (T4-06); el servicio solo los aplica.
- Las pruebas de seguridad del esquema ya existen (T2-10); aquí solo se añade la parte «sistema» de AT-32 para las dos funciones nuevas.

## Preguntas abiertas

<!-- RELLENAR: una fila por pregunta que la documentación no responde. Si no hay, escribe «Ninguna.» -->

| # | Pregunta | Dónde se buscó | Qué pasa con ella |
| --- | --- | --- | --- |
| 1 | Cómo se señalan los errores de las funciones de sistema (`ticket_not_found`, `invalid_input`): DATA_MODEL §5 los nombra pero no dice SQLSTATE ni formato del mensaje. | DATA_MODEL §5, SECURITY_SPEC §3.4, `src/domain/errors.ts`, migraciones existentes | DA en la especificación, con propuesta; la decisión afecta también a T3-02 a T3-06 (L2). |
| 2 | Si una categoría desconocida o una confianza fuera de [0, 1] se rechazan con un error propio de la función o con la restricción de la tabla. | DATA_MODEL §3.3, ACCEPTANCE_TESTS AT-13 | DA en la especificación, con propuesta. |
