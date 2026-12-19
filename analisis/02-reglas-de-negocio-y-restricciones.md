# Reglas de negocio y restricciones

## 1. Categorías y responsables (§2)

| Categoría | Qué cubre | Responsable |
| --- | --- | --- |
| Reservas y modificaciones | Crear, modificar, cancelar o confirmar una reserva **antes del viaje**: fechas, nombres, ocupación, régimen, peticiones especiales, bonos, grupos. | Lucía Ferrer |
| Facturación y pagos | Facturas, cargos, reembolsos, extractos, comisiones, crédito y forma de pago. | Marc Oliver |
| Incidencias en destino | Fallos del servicio del proveedor **durante el viaje o después**: el hotel no tiene la reserva, overbooking, habitación distinta, traslado que no aparece, reclamaciones por la estancia. | Irene Salas |
| Acceso y soporte técnico | Problemas con la plataforma: acceso al portal, usuarios y permisos, errores del portal o de la API, credenciales e integraciones. | Dani Pons |

## 2. Reglas de negocio

| ID | Regla | § |
| --- | --- | --- |
| RN-01 | Hay exactamente cuatro categorías, cerradas. No existe «Otros» como resultado válido del modelo: siempre debe elegir una. | 2, 4.2 |
| RN-02 | Cada categoría tiene un único responsable y todos los tickets de esa categoría se le asignan. | 2 |
| RN-03 | Si un correo toca dos categorías, se asigna al equipo que tiene que actuar **primero** para desbloquear al cliente. | 2 |
| RN-04 | La frontera temporal separa Reservas (antes del viaje) de Incidencias (durante o después, por fallo del proveedor). | 2 |
| RN-05 | Todo ticket recién clasificado entra en el tablero de su responsable con estado «Nuevo». | 3 |
| RN-06 | Los estados de trabajo son Nuevo, En curso, Esperando al cliente y Resuelto. «Sin clasificar» no es una columna del kanban: es una condición previa, sin responsable, visible solo para el administrador. | 4.2, 4.4 |
| RN-07 | La clasificación inicial la propone el LLM por defecto, también en las altas manuales; nadie elige la categoría al crear un ticket. La única excepción es la asignación manual de un ticket que sigue «Sin clasificar» (RN-14). | 3, 4.5 |
| RN-08 | Solo el administrador corrige la categoría. Al corregirla cambia el responsable y se conserva la categoría propuesta por el modelo. | 3, 4.3 |
| RN-09 | Una respuesta del modelo que no cumple el esquema se trata como fallo: no se guarda y el ticket queda «Sin clasificar». | 4.2 (*inferido*) |
| RN-10 | El contenido de un correo nunca altera el comportamiento del clasificador. | 4.2 |
| RN-11 | Un responsable solo ve y mueve sus tickets. El administrador ve y mueve todos (D-05). | 4.6, D-05 |
| RN-12 | Un correo del pool genera como máximo un ticket. | 4.1 |
| RN-13 | La confianza es un decimal en [0, 1]. Todo ticket clasificado se asigna; si la confianza es baja, además queda señalado al administrador hasta que lo confirma o lo corrige. | D-02 |
| RN-14 | El administrador puede asignar a mano la categoría de un ticket «Sin clasificar». Ese ticket no tiene categoría del modelo ni confianza y queda fuera de las métricas de acierto. | D-03 |
| RN-15 | Corregir la categoría reasigna al responsable según la base de datos, conserva el estado del ticket salvo reapertura explícita de un ticket «Resuelto» (RN-16) y queda auditado con actor, fecha y valores anterior y nuevo. | D-04 |
| RN-16 | Corregir la categoría de un ticket «Resuelto» se confirma en un modal: mantenerlo en «Resuelto» (solo se corrigen categoría y auditoría) o reabrirlo en «En curso» o «Nuevo» para que lo revise el nuevo responsable. Es la única excepción a RN-15. El cambio siempre queda en `ticket_events`. | D-04 |

## 3. Casos frontera entre categorías

El enunciado dice que decidir cómo tratar los casos dobles, breves y en otros idiomas «forma parte de la prueba». Esta tabla es mi interpretación de RN-03 y RN-04, pensada como base para las reglas de desempate del prompt. Son ejemplos sintéticos, no correos del pool. La revisión del pool (`06-revision-emails.md`) encontró casos reales de cada fila y concreta las reglas en su sección 4.

| Situación | Categoría propuesta | Razonamiento |
| --- | --- | --- |
| Quiere cancelar una reserva futura y que le devuelvan el dinero | Reservas | Primero hay que cancelar; el reembolso es consecuencia. |
| La reserva ya está cancelada y el reembolso no llega | Facturación | Ya no hay nada que hacer sobre la reserva. |
| El viajero está en el hotel y el hotel no encuentra la reserva | Incidencias | Fallo del proveedor durante el viaje. |
| Tras volver, reclama por la estancia y pide una compensación | Incidencias | La reclamación al proveedor va antes que cualquier abono. |
| Cargo duplicado en la tarjeta por una reserva | Facturación | |
| Factura con datos fiscales erróneos | Facturación | |
| Cambiar el nombre de un viajero en una reserva confirmada | Reservas | Antes del viaje. |
| Traslado que no aparece a la llegada | Incidencias | |
| La API devuelve error al confirmar reservas | Acceso y soporte técnico | Error de integración, aunque el efecto sea sobre reservas. |
| No puede entrar al portal y necesita cambiar fechas de una reserva para mañana | Reservas | Regla «operación frente a fallo»: pide una operación que Reservas puede hacer por él, y eso es lo que le desbloquea. Si solo reportara el fallo del portal, sería Acceso. |
| El viaje empieza mañana y el hotel dice que no tiene la reserva | Reservas | Regla «frontera temporal»: antes del viaje hay que confirmar la reserva. El mismo problema con el cliente ya en recepción es Incidencias. |
| Correo de una línea sin contexto («No funciona, urgente») | La más probable, con confianza baja | El esquema obliga a elegir una; el motivo debe decir que falta información. |

## 4. Restricciones

| Tipo | Restricción | Implicación |
| --- | --- | --- |
| Stack | Next.js + TypeScript estricto, Supabase, Vercel AI SDK, Vercel. | No negociable. |
| Infraestructura | Planes gratuitos de Vercel y Supabase. | Supabase Free pausa el proyecto tras 7 días de baja actividad ([Supabase](https://supabase.com/docs/guides/platform/free-project-pausing)). En Vercel Hobby una función dura como máximo 300 s ([Vercel](https://vercel.com/docs/functions/configuring-functions/duration)). |
| Seguridad | Claves del LLM y service role de Supabase solo en servidor. | Server Actions o Route Handlers; nunca en componentes de cliente. |
| Datos | Esquema como migraciones SQL en el repositorio. | Todo cambio de esquema pasa por una migración. |
| Clasificación | Sin categorías escritas a mano en los datos de partida; nadie elige la categoría en el paso de clasificación. | La importación y el alta manual siempre llaman al LLM. |
| Salida del LLM | Estructurada y validada contra esquema. | Usar la API de salida estructurada del SDK (`Output.object`) en lugar de parsear texto libre ([AI SDK](https://ai-sdk.dev/docs/ai-sdk-core/generating-structured-data)). |
| Proceso | Ante una ambigüedad, el enunciado prefiere una pregunta; si se decide por cuenta propia, hay que anotarlo en el README. | Se ha optado por decidir sin preguntar: ver `03-ambiguedades-y-supuestos.md` y `04-decisiones.md`. |
| Evaluación | La precisión se mide contra una clasificación de referencia que no tenemos. | El prompt es la pieza con más peso en la nota. |
| Uso de IA | Se permite usar asistentes; hay que contar cómo en el README. | |

## Fuentes

Consultadas el 18/12/2026.

- [Supabase: Project Pausing](https://supabase.com/docs/guides/platform/free-project-pausing)
- [Vercel: Configuring Maximum Duration for Vercel Functions](https://vercel.com/docs/functions/configuring-functions/duration)
- [AI SDK: Generating Structured Data](https://ai-sdk.dev/docs/ai-sdk-core/generating-structured-data)
