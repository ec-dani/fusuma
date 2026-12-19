# Ambigüedades y supuestos

Cada ambigüedad lleva su impacto y cómo se resuelve. No se pregunta a Fusuma: las de más impacto (A-02 a A-08) se resolvieron con decisiones propias en `04-decisiones.md`, y el resto son supuestos que propongo. Todas se anotarán en el README, como pide el §10 del enunciado. Además, el enunciado dice que decidir cómo tratar los casos dobles, breves y en otros idiomas forma parte de la prueba.

Impacto: **Alto** cambia el diseño o la nota; **Medio** cambia una pantalla o una regla; **Bajo** es un detalle que basta con documentar.

## 1. Datos de partida

| ID | Ambigüedad | Impacto | Estado |
| --- | --- | --- | --- |
| A-01 | `emails.json` figuraba como material adjunto pero no estaba en el proyecto. | Alto | Resuelto: el fichero ya está en el proyecto y se revisa en `06-revision-emails.md`. |

## 2. Resueltas con decisión propia

| ID | Ambigüedad | Impacto | Decisión |
| --- | --- | --- | --- |
| A-02 | ¿Qué categoría se compara con la referencia: la que propuso el modelo o la vigente tras las correcciones del administrador? | Alto | D-01: no condiciona el desarrollo. La categoría del modelo se guarda aparte y nunca se sobrescribe. |
| A-03 | Formato de la confianza: número de 0 a 1, porcentaje o niveles. | Medio | D-02: decimal en [0, 1], con anclas definidas en el prompt. |
| A-04 | Qué hacer con la baja confianza. El README lo exige, pero el flujo obligatorio asigna siempre (§4.3). | Alto | D-02: se asignan siempre y quedan señalados al administrador. |
| A-05 | Si el LLM sigue fallando, ¿puede el administrador poner la categoría a mano a un ticket «Sin clasificar»? | Medio | D-03: sí. Sin categoría del modelo y con origen de la clasificación «asignación manual». |
| A-06 | Al corregir la categoría de un ticket que ya está «En curso», ¿vuelve a «Nuevo» o conserva su estado? | Medio | D-04: conserva el estado. Si está en «Resuelto», un modal permite mantenerlo o reabrirlo en «En curso» o «Nuevo». |
| A-07 | ¿El administrador puede mover tickets de estado? | Medio | D-05: sí, además de corregir la categoría. |
| A-08 | ¿Durante qué fechas evalúan? Supabase Free pausa el proyecto tras 7 días de baja actividad. | Alto | D-06: no interfiere con el desarrollo. El riesgo R-01 queda para la fase de entrega. |

## 3. Supuestos propuestos

| ID | Ambigüedad | Impacto | Supuesto |
| --- | --- | --- | --- |
| A-09 | ¿«Sin clasificar» es un estado del kanban o una condición aparte? ¿Tiene responsable? | Medio | Campo de estado de clasificación separado del estado de trabajo (pendiente, clasificado, fallido). Sin responsable y visible solo para el administrador. |
| A-10 | ¿Una respuesta que no cumple el esquema cuenta como fallo? ¿Hay reintentos automáticos? | Medio | Sí, es un fallo. Uno o dos reintentos automáticos con espera creciente y, si siguen fallando, «Sin clasificar». La respuesta inválida no se guarda en ninguna tabla, ni siquiera de logs; solo el mensaje de error. |
| A-11 | Transiciones de estado: ¿libres? ¿Se puede reabrir un Resuelto? | Bajo | Cualquier columna a cualquier otra, incluida la reapertura. Todo queda en el historial. |
| A-12 | El criterio «quién actúa primero» es interpretativo (ver casos frontera en `02-reglas-de-negocio-y-restricciones.md`). | Alto | Reglas de desempate explícitas en el prompt y ejemplos sintéticos. El motivo debe nombrar la regla aplicada cuando haya dos categorías. |
| A-13 | Correos muy breves o sin información: el esquema obliga a elegir una de las cuatro. | Medio | Se elige la más probable con confianza baja y un motivo que dice que falta información. |
| A-14 | Correos en otros idiomas: ¿en qué idioma va el motivo? | Bajo | Se clasifica el texto original sin traducción previa. El motivo va siempre en español para el equipo. |
| A-15 | Repetir la importación: ¿reclasifica los tickets que ya existen? ¿Reintenta los fallidos? | Medio | Ignora los existentes por `id` y no los reclasifica. Los «Sin clasificar» se reintentan con la acción de reintento, no con la importación. |
| A-16 | Opcional de cambiar el responsable de una categoría: ¿se reasignan los tickets ya abiertos? | Bajo | Solo afecta a los tickets nuevos. Cada ticket guarda su responsable de forma explícita. |
| A-17 | Remitente del alta manual: ¿nombre y email, o un solo campo? ¿Qué fecha de recepción tiene? | Bajo | Nombre y email (validado), igual que el pool. La fecha de recepción es el momento del alta. |
| A-18 | «Una llamada a un LLM»: ¿exactamente una por ticket? | Bajo | Una llamada por clasificación, más los reintentos. Sin votación entre varias llamadas: coste y latencia sin beneficio claro con 50 correos. |
| A-19 | Resumen por estado y por responsable: ¿dos contadores o una tabla cruzada? | Bajo | Tabla cruzada estado × responsable con totales, incluida la fila «Sin clasificar». |
| A-20 | Zona horaria de las fechas (`received_at` llega con `+01:00`). | Bajo | `timestamptz` en BD y se muestra en Europe/Madrid. |
| A-21 | Registro de usuarios: no se menciona. | Bajo | Registro público desactivado; solo existen los cinco usuarios demo. |
| A-22 | ¿El responsable del ticket se deriva de la categoría o se guarda en el ticket? | Medio | Se guarda en el ticket y se actualiza al cambiar la categoría. Simplifica el historial, el RLS y el opcional A-16. |
| A-23 | ¿Quién es el autor de los eventos automáticos (importación, clasificación)? | Bajo | Autor nulo, interpretado como «sistema». |
| A-24 | ¿Puede un usuario llevar varias categorías, o el administrador ser responsable? | Bajo | El modelo lo permite (sin unicidad en el responsable), aunque los datos demo sean 1 a 1. |
| A-25 | ¿Puede el administrador editar el asunto o el cuerpo? | Bajo | No: el correo original es inmutable. |
| A-26 | ¿Es obligatorio arrastrar y soltar en el kanban? | Bajo | Arrastrar y soltar, con una alternativa por menú para teclado y móvil. |
| A-27 | ¿Se puede usar el remitente para clasificar? Seis correos vienen de buzones de rol (`contabilidad@`, `accounts@`, `grupos@`…) que sugieren la categoría. | Medio | No. §4.2 dice que la decisión se toma con el asunto y el cuerpo, así que el remitente no se envía al modelo. |
