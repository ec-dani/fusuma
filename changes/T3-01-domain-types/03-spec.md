# Especificación · T3-01 · Tipos y reglas puras del dominio

> Fase 3. Qué debe cumplir el cambio, de forma verificable. Cita las especificaciones de `docs/` por id; no las copies. Lo aprobado es este fichero, el plan y los documentos de §7, con sus hashes.

## 1. Objetivo

Crear en `src/domain/` el contrato **C-04**: los valores cerrados del dominio con sus etiquetas en español, el predicado de baja confianza, el orden de las columnas del tablero y el catálogo de mensajes de error, como código TypeScript puro sin dependencias de Next ni E/S, probado con TP-11 y congelado al fusionar. Contexto: [01-discovery.md](01-discovery.md); impacto: [02-impact.md](02-impact.md).

## 2. Requisitos

| Id | Requisito | Existente, nuevo o modificado | Dónde se define |
| --- | --- | --- | --- |
| RF-17 | Orden de las cuatro columnas del tablero (aquí solo el orden de columnas; el orden de tickets es de T3-09) | Existente | FUNCTIONAL_REQUIREMENTS |
| RF-31 | Señal «Baja confianza» con umbral configurable (aquí solo el predicado) | Existente | FUNCTIONAL_REQUIREMENTS |
| INV-10 | Baja confianza si y solo si origen `llm`, confianza menor que el umbral y sin revisar | Existente | DOMAIN_MODEL §6 |
| RN-01 | Cuatro categorías cerradas | Existente | DOMAIN_MODEL §8 |
| RNF-12 | Interfaz en español (aquí solo las etiquetas; las fechas son de T6-01) | Existente | FUNCTIONAL_REQUIREMENTS |
| — | Tipos enumerados y sus etiquetas | Existente | DATA_MODEL §2 |
| — | Códigos de categoría y nombres | Existente | DOMAIN_MODEL §2 |
| — | Códigos de error de los comandos de usuario | Existente | DATA_MODEL §5.1 |
| — | Mensajes de error genéricos para el usuario | Existente | SECURITY_SPEC §6 · ARCHITECTURE §10 |
| — | `src/domain/` puro, sin Next ni E/S | Existente | ARCHITECTURE §4 |

No hay requisitos nuevos ni modificados.

## 3. Criterios de aceptación

Todas las pruebas son de nivel U, en `tests/unit/domain/`, y su título empieza por `TP-11`. Las cuatro casillas de la ficha de TASK_BREAKDOWN están cubiertas: enumerados y etiquetas (CA-1, CA-2, CA-3), predicado (CA-5), orden de columnas y catálogo (CA-4, CA-6, CA-7) y pruebas TP-11 (todas).

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado el módulo de enumerados, cuando se leen sus listas, entonces hay una por cada tipo de DATA_MODEL §2 (`user_role`, `ticket_source`, `classification_status`, `classification_source`, `ticket_status`, `ticket_event_type`, `resolved_correction_action`) con exactamente los valores de esa tabla, en ese orden, y el tipo TypeScript de cada una es la unión de sus literales. La parte de valores la comprueba `vitest run`; la de tipos, `expectTypeOf` en la misma prueba, que demuestra `npm run typecheck` (incluye `tests/**/*.ts`) en la verificación. | TP-11 | U |
| CA-2 | Dado el módulo de etiquetas, cuando se pide la etiqueta de cada valor de CA-1, entonces devuelve el texto en español de DATA_MODEL §2 (`classification_status`: «Sin clasificar» para `pending` y `failed`, ninguna para `classified`, DA-4) y, para `ticket_event_type`, el de DA-5; ningún valor queda sin etiqueta (la prueba recorre las tuplas de CA-1) y el compilador lo exige (un `Record` sobre la unión, comprobado con `npm run typecheck` en la verificación). | TP-11 | U |
| CA-3 | Dado el módulo de categorías, cuando se leen sus códigos, entonces son exactamente `reservas`, `facturacion`, `incidencias` y `acceso`, en el orden de DOMAIN_MODEL §2, como tupla de solo lectura que acepta `z.enum` de Zod: `z.enum(CATEGORY_CODES)` admite los cuatro y rechaza `otros`. Cada código tiene el nombre de DOMAIN_MODEL §2 (DA-3). | TP-11 | U |
| CA-4 | Dado el orden de columnas del tablero, cuando se lee, entonces es `new`, `in_progress`, `waiting_customer`, `resolved` (Nuevo, En curso, Esperando al cliente, Resuelto; RF-17), y no contiene ningún valor de `classification_status` («Sin clasificar» no es columna, RN-06). | TP-11 | U |
| CA-5 | Dado un umbral de 0,70, cuando se evalúa `isLowConfidence(ticket, 0.70)`, entonces: origen `llm`, sin revisar y confianza 0,69 → `true`; 0,699 → `true`; 0,70 → `false`; 0,95 → `false`; origen `llm`, confianza 0,69 y revisado → `false`; origen `manual_assignment` → `false`; sin origen (no clasificado) → `false`; origen `llm` con confianza nula → `false`. Y con umbral 0,80, confianza 0,75 sin revisar → `true` (el umbral es un parámetro, no una constante). | TP-11 | U |
| CA-6 | Dado el catálogo de errores, cuando se leen sus códigos, entonces son exactamente los ocho de DATA_MODEL §5.1 (`forbidden`, `ticket_not_found`, `ticket_not_classified`, `resolved_action_required`, `resolved_action_not_allowed`, `ticket_already_classified`, `not_llm_classified`, `invalid_input`), y cada uno tiene el mensaje en español de DA-1. El mensaje de `ticket_not_found` no menciona permisos (SECURITY_SPEC §3.4). Ningún mensaje contiene el código ni detalle interno (SEC-14). | TP-11 | U |
| CA-7 | Dado un código que no está en el catálogo (por ejemplo `XX000`, la cadena vacía o `__proto__`), cuando se pide su mensaje, entonces se devuelve el mensaje genérico de DA-2, sin el código ni ningún detalle (SEC-14); y el comprobador de códigos lo rechaza, mientras acepta los ocho de CA-6. | TP-11 | U |
| CA-8 | Dados los ficheros de `src/domain/`, cuando se leen sus importaciones, entonces solo importan otros módulos de `src/domain/` (rutas relativas `./`): ni `next`, ni `server-only`, ni `react`, ni `@supabase/*`, ni módulos de Node (ARCHITECTURE §4). Es deliberadamente más estricto que ARCHITECTURE §4, que solo excluye Next y E/S: tampoco admite `zod` ni otras dependencias (DD-1 no las necesita), y esa restricción forma parte de C-04. La extracción de importaciones es una utilidad de pruebas que se prueba primero con ejemplos en línea (`import 'server-only'`, `from 'next/headers'` → prohibidas; `from './enums'` → permitida). | TP-11 | U |

## 4. Decisiones de diseño

| Id | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| DD-1 | Cada enumerado es una tupla `as const` exportada (`TICKET_STATUSES`…) y su tipo se deriva de ella (`type TicketStatus = (typeof TICKET_STATUSES)[number]`). | Un solo valor en tiempo de ejecución y en tipos; `z.enum` la acepta directamente (T4-02, Server Actions); se puede iterar para filtros y columnas. | `enum` de TypeScript: genera código propio en tiempo de ejecución (objeto con mapeo inverso en los numéricos), no se pasa tal cual a `z.enum` y no es sintaxis borrable, así que no lo ejecutaría Node 24 con eliminación de tipos (la que usan los scripts del harness). |
| DD-2 | Un fichero por concepto: `enums.ts`, `categories.ts`, `labels.ts`, `board.ts`, `low-confidence.ts`, `errors.ts`. Sin fichero índice. | Importaciones explícitas y ficheros pequeños; sin barril que mezcle dependencias. | Un único `domain.ts`: crece sin control cuando F3 añada reglas. |
| DD-3 | `isLowConfidence` recibe solo lo que usa INV-10: `{ classificationSource, modelConfidence, reviewedAt }` (con `null` donde la columna lo admite) y el umbral como segundo parámetro. Compara `modelConfidence < threshold`, la misma fórmula que DATA_MODEL §4 usa en SQL. | No depende de la forma de lectura (C-08, aún no definida en T3-09) ni de la configuración (C-03, T1-05). Cualquier objeto con esos tres campos sirve. | Recibir la fila completa de `tickets`: ataría C-04 a C-08 antes de tiempo. |
| DD-4 | La función que traduce un error recibe `string` (no solo `DomainErrorCode`) y devuelve el mensaje genérico para lo desconocido; un comprobador `isDomainErrorCode` hace de guarda de tipo. La búsqueda usa la lista de códigos, no el operador `in`, para no aceptar propiedades heredadas (`__proto__`, `toString`). | Las Server Actions (T3-10, T3-11) reciben el código como texto de Postgres o de la red, sin garantía de que esté en el catálogo. | Lanzar una excepción con un código desconocido: haría fallar la acción por un error que solo debía mostrarse. |
| DD-5 | Las etiquetas son `Record<Unión, string>` (o `string \| null` para `classification_status`, DA-4). | El compilador obliga a etiquetar cualquier valor nuevo del enumerado. | Funciones con `switch`: más código y la misma garantía. |
| DD-6 | Cómo extraen T3-10 y T3-11 el código del error de Postgres queda fuera: lo fija C-05 (T3-02 a T3-07). C-04 solo define los códigos y sus mensajes. | Separar el catálogo del transporte. | Definir aquí el formato de `RAISE EXCEPTION`: invadiría C-05. |

## 5. Contratos

- **Usa:** ninguno.
- **Crea y congela al fusionar:** **C-04** (IMPLEMENTATION_PLAN §5), formado por las exportaciones públicas de los seis ficheros de DD-2: las tuplas y tipos de CA-1 y CA-3, los nombres de categoría, las etiquetas de CA-2, el orden de columnas de CA-4, `isLowConfidence` (CA-5) y el catálogo de errores con su traducción y su guarda (CA-6, CA-7). Fuentes: DOMAIN_MODEL §1, §2 y DATA_MODEL §2, §5.1. Cambiarlo después exige un cambio aprobado que actualice antes esas fuentes.

## 6. Fuera de alcance

Lo de [01-discovery.md](01-discovery.md) § «Fuera de alcance»: fechas en Europe/Madrid (T6-01), códigos de error del clasificador (T4-01, C-06), esquema Zod del modelo (T4-02), lectura del umbral de la configuración (T1-05), esquemas de entrada de las acciones (C-09), prueba DB de correspondencia entre el enumerado y `categories` (AI_SPECIFICATION §4; se propone para T2-10 o F4 en `08-completion.md` §6) y tipos generados de la base de datos. Tampoco entra el formato del error de Postgres (DD-6).

## 7. Documentos de especificación afectados

Ninguno.

## 8. Decisiones abiertas

> **DA-1.** Ningún documento fija el texto que ve el usuario para cada código de DATA_MODEL §5.1. **Propuesta:** estos mensajes, que quedan fijados en C-04 y en esta especificación, sin cambiar ningún documento normativo:
>
> | Código | Mensaje |
> | --- | --- |
> | `forbidden` | No tienes permiso para hacer esta acción. |
> | `ticket_not_found` | No se ha encontrado el ticket. |
> | `ticket_not_classified` | El ticket aún no está clasificado. |
> | `resolved_action_required` | El ticket está resuelto: elige si se mantiene resuelto o se reabre. |
> | `resolved_action_not_allowed` | Solo se puede elegir mantener o reabrir en un ticket resuelto. |
> | `ticket_already_classified` | El ticket ya está clasificado. |
> | `not_llm_classified` | Solo se puede confirmar una categoría propuesta por el modelo. |
> | `invalid_input` | Revisa los datos introducidos. |
>
> Alternativa: añadir una columna «Mensaje» a la tabla de DATA_MODEL §5.1 en este cambio. Más trazable, pero DATA_MODEL lo edita también el carril L1 (T2-xx) y provocaría choques; se puede hacer después en un cambio `docs`.

> **DA-2.** ¿Qué ve el usuario ante un código que no está en el catálogo (error inesperado de Postgres, de red o de un código nuevo)? **Propuesta:** «No se ha podido completar la acción. Inténtalo de nuevo.», sin el código, que va al log del servidor (SECURITY_SPEC §6). Alternativa: reutilizar el mensaje de `invalid_input`, que confundiría al usuario.

> **DA-3.** Los nombres de las categorías están en DOMAIN_MODEL §2 y también en `categories.name`, que escribe el seed (T2-07, carril L3). ¿El dominio exporta los nombres? **Propuesta:** sí, `CATEGORY_NAMES` con los cuatro nombres de DOMAIN_MODEL §2, para que el esquema, las etiquetas y el seed tengan una sola fuente; se anota para T2-07 que el seed los importe de aquí en vez de repetirlos, y que su `sort_order` siga el orden de `CATEGORY_CODES` (`08-completion.md` §6). La interfaz puede seguir mostrando el nombre que lee de la base de datos. Alternativa: exportar solo los códigos y que los nombres vivan solo en la tabla; el seed sería entonces su única fuente.

> **DA-4.** DATA_MODEL §2 da la etiqueta «Sin clasificar» a `pending` y a `failed`, y «(ninguna)» a `classified`, pero RN-14 habla de «Pendiente o Fallido». **Propuesta:** seguir DATA_MODEL §2: `pending` y `failed` → «Sin clasificar», `classified` → `null` (sin etiqueta). Si la interfaz necesita distinguir un fallo, lo hará con el error guardado (`last_classification_error`) en su propia tarea. Alternativa: etiquetas distintas «Pendiente» y «Fallido», que cambiaría DATA_MODEL §2.

> **DA-5.** DATA_MODEL §2 remite a DOMAIN_MODEL §7 para `ticket_event_type`, que no da etiquetas en español. **Propuesta:** `created` «Creado», `classified` «Clasificado», `classification_failed` «Clasificación fallida», `category_assigned` «Categoría asignada», `category_corrected` «Categoría corregida», `classification_confirmed` «Clasificación confirmada», `status_changed` «Cambio de estado». Alternativa: dejarlas para la tarea del detalle (F6), que tendría que tocar C-04 después de congelado.

> **DA-6.** DATA_MODEL §5.1 exige «categoría existente» en `correct_ticket_category` y `assign_ticket_category`, pero no da código de error para una categoría inexistente. Si T3-03 o T3-04 (fuera del MVP) añadiesen uno (por ejemplo `category_not_found`), habría que reabrir C-04 (IR-01). **Propuesta:** que esas funciones devuelvan `invalid_input` para una categoría inexistente, de modo que C-05 no añada códigos fuera de este catálogo; hasta que se decida allí, cualquier código nuevo cae en el mensaje genérico de DA-2. Se anota para T3-03 y T3-04 en `08-completion.md` §6. Alternativa: añadir ya `category_not_found` al catálogo, que DATA_MODEL §5.1 no recoge y obligaría a cambiarlo.
