# FUNCTIONAL_REQUIREMENTS: qué debe hacer la aplicación

| | |
| --- | --- |
| Estado | Borrador v1.5, 22/12/2026 (CHG-013: DM-11: RF-18 sin arrastre; RF-35 sin control en la interfaz). v1.4, 19/12/2026 (RF-37 incluye la duración de la importación, DP-10) |
| Fuentes | Enunciado (§), decisiones propias (D-xx) y supuestos (A-xx) de `analisis/` |
| Documentos relacionados | [PRODUCT_SPEC](PRODUCT_SPEC.md) · [DOMAIN_MODEL](DOMAIN_MODEL.md) · [ACCEPTANCE_TESTS](ACCEPTANCE_TESTS.md) |

La aplicación tiene 40 requisitos funcionales obligatorios o recomendados, 4 opcionales y 14 no funcionales. Los identificadores RF-01 a RF-35 se mantienen del análisis para conservar la trazabilidad; RF-36 en adelante son nuevos.

**Prioridad (MoSCoW):** **M** obligatorio · **S** recomendado · **C** opcional · **W** no se hará en esta versión.
**Prueba:** identificador del caso en [ACCEPTANCE_TESTS](ACCEPTANCE_TESTS.md).

## 1. Entrada de tickets

| ID | Requisito | P | Origen | Prueba |
| --- | --- | --- | --- | --- |
| RF-01 | Los 50 correos de `emails.json` se convierten en tickets pasando por el clasificador LLM. Ningún dato de partida lleva la categoría escrita a mano. | M | §4.1 | AT-01 |
| RF-02 | La importación se lanza desde una acción de la vista de administración o desde un script documentado (`npm run import:emails`). Ambos usan el mismo servicio. Solo el administrador puede lanzarla desde la aplicación. | M | §4.1 | AT-04 |
| RF-03 | Repetir la importación, también de forma concurrente, no duplica tickets. La clave es el `id` del correo (`MAIL-001`…). | M | §4.1 | AT-02, AT-03 |
| RF-04 | El ticket conserva el correo original completo e inmutable: nombre y email del remitente, asunto, cuerpo y fecha de recepción. | M | §4.1, A-25 | AT-01 |
| RF-05 | Cada ticket registra su origen: `email` (pool importado) o `manual_entry` (alta manual del administrador). | M | §3, §7 | AT-01, AT-12 |
| RF-06 | En el entorno entregado los 50 correos ya están importados y clasificados. | M | §4.1, §8 | AT-40 |
| RF-37 | La importación devuelve un informe: correos leídos, tickets creados, omitidos por existir, clasificados, fallidos y duración total. Los tickets ya existentes no se reclasifican. | M | A-15, DP-10 | AT-02, AT-05 |

## 2. Clasificación con LLM

| ID | Requisito | P | Origen | Prueba |
| --- | --- | --- | --- | --- |
| RF-07 | La categoría se decide con una llamada a un LLM mediante Vercel AI SDK, usando **solo el asunto y el cuerpo**. El remitente no se envía al modelo. | M | §4.2, A-27 | AT-06 |
| RF-08 | La respuesta es estructurada y se valida contra un esquema: categoría (exactamente una de las cuatro), confianza y motivo. Una respuesta que no cumple el esquema no llega a la base de datos. | M | §4.2 | AT-07, AT-08 |
| RF-09 | Categoría, confianza y motivo se guardan con el ticket y se muestran en su detalle. | M | §4.2 | AT-07, AT-22 |
| RF-10 | Si la clasificación falla, el ticket no se pierde: queda «Sin clasificar», sin responsable, visible para el administrador y con opción de reintentar. El ticket se guarda antes de llamar al LLM. | M | §4.2 | AT-05, AT-09 |
| RF-11 | El texto del correo es un dato, no una instrucción. El clasificador decide por el contenido real aunque el correo intente indicarle qué hacer. | M | §4.2 | AT-11 |
| RF-12 | En el paso de clasificación nadie elige la categoría a mano, tampoco en el alta manual. | M | §3 | AT-12 |
| RF-30 | La confianza es un decimal en [0, 1], validado en el esquema de salida y en la base de datos. | M | D-02 | AT-07, AT-13 |
| RF-38 | Antes de marcar un ticket como fallido, el sistema reintenta automáticamente la clasificación ante errores transitorios o salidas inválidas, con espera creciente y un máximo de 3 intentos en total. | M | A-10 | AT-09 |

## 3. Asignación y corrección

| ID | Requisito | P | Origen | Prueba |
| --- | --- | --- | --- | --- |
| RF-13 | La relación categoría → responsable vive en la base de datos, no en el código. | M | §4.3 | AT-14 |
| RF-14 | Al clasificarse, el ticket se asigna automáticamente al responsable de su categoría y entra en su tablero con estado «Nuevo». | M | §3, §4.3 | AT-01, AT-14 |
| RF-15 | Si el administrador cambia la categoría, el responsable cambia con ella. La categoría propuesta por el modelo se conserva siempre. | M | §4.3, D-01 | AT-15 |
| RF-33 | Corregir la categoría **conserva el estado**, reasigna según la base de datos y queda auditado con actor, fecha y valores anterior y nuevo. Corregir a la misma categoría no hace nada. Una corrección cuenta como revisión (quita la señal de RF-31). | M | D-04 | AT-15, AT-17 |
| RF-34 | Corregir la categoría de un ticket «Resuelto» abre un modal con tres opciones: mantenerlo en «Resuelto», reabrirlo en «En curso» o reabrirlo en «Nuevo» (preseleccionada). Cancelar no cambia nada. Cualquier opción genera evento. | M | D-04 | AT-16 |
| RF-36 | Un ticket reasignado muestra la marca «Reasignado» en la tarjeta del nuevo responsable hasta que este lo abre o lo mueve. El responsable anterior deja de verlo. | M | D-04 | AT-18 |

## 4. Kanban del responsable

| ID | Requisito | P | Origen | Prueba |
| --- | --- | --- | --- | --- |
| RF-16 | Cada responsable inicia sesión y ve un tablero únicamente con sus tickets. | M | §4.4 | AT-19 |
| RF-17 | El tablero tiene cuatro columnas en este orden: Nuevo, En curso, Esperando al cliente y Resuelto. Dentro de cada columna, los tickets se ordenan por fecha de recepción, del más reciente al más antiguo. | M | §4.4 | AT-19 |
| RF-18 | El responsable mueve un ticket entre columnas arrastrando la tarjeta o con el menú «Mover a…» de la tarjeta, accesible por teclado. El menú es la vía de teclado, lector de pantalla y móvil; el arrastre se añade en CHG-016 (DM-11 lo dejó fuera de la entrega). El cambio se guarda: al recargar sigue donde lo dejó. Se permiten todas las transiciones, incluida la reapertura de un «Resuelto». | M | §4.4, A-11, A-26 | AT-20, AT-21, TP-25 |
| RF-19 | Cada tarjeta muestra asunto, remitente (nombre) y fecha de recepción. Al abrirla se ve el correo completo y el resultado de la clasificación. | M | §4.4 | AT-22 |

## 5. Vista de administración

| ID | Requisito | P | Origen | Prueba |
| --- | --- | --- | --- | --- |
| RF-20 | Lista de todos los tickets con asunto, remitente, fecha, categoría, estado, responsable y, si aplica, «Sin clasificar» o «Baja confianza». | M | §4.5 | AT-23 |
| RF-21 | Filtros combinables por estado, categoría y responsable. Los filtros incluyen los valores «Sin clasificar» y «Baja confianza». | M | §4.5 | AT-24 |
| RF-22 | Resumen con el número de tickets por estado y por responsable, en una tabla cruzada con totales y una fila de «Sin clasificar». | M | §4.5, A-19 | AT-25 |
| RF-23 | Formulario de alta manual con nombre del remitente (1 a 120 caracteres), email válido, asunto (1 a 200) y cuerpo (1 a 10.000). El ticket se clasifica con el LLM y se asigna igual que un correo. | M | §4.5, A-17 | AT-12, AT-26 |
| RF-24 | Corregir la categoría de un ticket clasificado (ver RF-33 y RF-34). | M | §3, §4.5 | AT-15 |
| RF-25 | Reintentar la clasificación de un ticket «Sin clasificar». | M | §4.2, §4.5 | AT-10 |
| RF-31 | Los tickets clasificados por el LLM con confianza menor que el umbral (0,70 por defecto, configurable) quedan señalados como «Baja confianza» hasta que el administrador **confirma** o **corrige** su categoría. Ambas acciones registran quién y cuándo revisó. | M | D-02 | AT-28 |
| RF-32 | El administrador puede asignar a mano la categoría de un ticket «Sin clasificar». El ticket queda sin categoría del modelo ni confianza, con origen de la clasificación `manual_assignment`, y entra en «Nuevo» del responsable. | M | D-03 | AT-27 |
| RF-35 | El administrador puede mover cualquier ticket clasificado de estado. En el MVP lo admite el servidor, sin control en la interfaz (DM-11). | M | D-05 | AT-29 |

## 6. Usuarios, acceso y auditoría

| ID | Requisito | P | Origen | Prueba |
| --- | --- | --- | --- | --- |
| RF-26 | Existen cinco usuarios demo creados de forma reproducible: un administrador y los cuatro responsables. | M | §4.6 | AT-30 |
| RF-27 | Inicio de sesión con email y contraseña mediante Supabase Auth. Las credenciales demo van en el README. No hay registro público. | M | §4.6, A-21 | AT-30, AT-34 |
| RF-28 | Un responsable no puede ver ni mover tickets de otro, ni corregir categorías. El administrador lo ve todo. Se impone en la base de datos. | M | §4.6, D-05 | AT-31, AT-32, AT-33 |
| RF-29 | Cada cambio de estado y de categoría, y cada clasificación, queda en un historial de solo inserción con actor (o sistema), fecha y valores anterior y nuevo. | M | §7, D-04 | AT-20, AT-35 |
| RF-39 | Tras iniciar sesión, el administrador va a `/admin` y el responsable a `/board`. Un usuario sin sesión que entra en cualquier ruta protegida va a `/login`. | M | Inferido | AT-30, AT-33 |
| RF-40 | El detalle del ticket muestra su historial de eventos en orden cronológico. | S | §7 | AT-22 |

## 7. Opcionales

| ID | Requisito | P | Origen |
| --- | --- | --- | --- |
| RF-41 | Pantalla de aciertos del modelo: número y porcentaje de clasificaciones del LLM corregidas por el administrador, por categoría. Excluye las asignaciones manuales. | C | §9 |
| RF-42 | El administrador puede cambiar el responsable de una categoría. Solo afecta a los tickets nuevos. | C | §9, A-16 |
| RF-43 | Resumen de una línea de cada ticket generado por el modelo. | C | §9 |
| RF-44 | Actualización en tiempo real del kanban y de la vista de administración. | W | §9 |

Las pruebas automáticas (opcional del §9) no son un requisito aparte: forman parte de [ACCEPTANCE_TESTS](ACCEPTANCE_TESTS.md).

## 8. Requisitos no funcionales

| ID | Requisito | Origen | Prueba |
| --- | --- | --- | --- |
| RNF-01 | Next.js con TypeScript en modo `strict`. | §5 | Revisión de `tsconfig.json` y CI |
| RNF-02 | Esquema de Supabase (Postgres) como migraciones SQL en el repositorio, recreable desde cero, con seed reproducible de categorías y usuarios demo. | §5 | AT-41 |
| RNF-03 | Llamadas al LLM con Vercel AI SDK a través de Vercel AI Gateway. El modelo (`openai/gpt-5.4-nano`, D-07) se configura por variable de entorno y se justifica en el README. | §5, D-07 | AT-06, AT-43 |
| RNF-04 | Despliegue en Vercel con URL pública operativa durante la evaluación. | §5, D-06 | AT-40 |
| RNF-05 | Claves del LLM y clave secreta de Supabase solo en servidor; fuera del repositorio; `.env.example` incluido. | §5 | AT-36 |
| RNF-06 | Funciona en los planes gratuitos de Vercel y Supabase. | §5 | AT-40 |
| RNF-07 | Historial de commits pequeños y descriptivos que permita seguir el trabajo. | §8 | Revisión del repositorio |
| RNF-08 | Autorización impuesta en la base de datos con RLS y funciones con comprobación de rol, no solo en la interfaz. | §4.6 | AT-31, AT-32 |
| RNF-09 | El estado del kanban persiste entre recargas. | §4.4 | AT-20 |
| RNF-10 | Importar y clasificar los 50 correos tarda menos de 2 minutos. Mover una tarjeta se refleja al instante en la interfaz (actualización optimista) y se revierte si el servidor lo rechaza. | Inferido | AT-05, AT-20, AT-40 |
| RNF-11 | Accesibilidad básica: navegación por teclado, etiquetas en formularios, contraste suficiente y foco visible. | Inferido | AT-21 |
| RNF-12 | Interfaz en español. Fechas mostradas en Europe/Madrid. | A-20 | AT-22 |
| RNF-13 | Los logs de servidor registran cada clasificación (ticket, modelo, intentos, latencia, resultado) sin incluir el cuerpo del correo. | Inferido | Revisión |
| RNF-14 | Compatible con las dos últimas versiones de Chrome, Firefox, Safari y Edge en escritorio. | Inferido | AT-40 |
