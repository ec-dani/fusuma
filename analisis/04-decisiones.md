# Decisiones propias

No se envían preguntas a Fusuma. Las ambigüedades A-02 a A-08 se resuelven con decisiones propias, que se copiarán al README tal como pide el §10 del enunciado («si tomas una decisión por tu cuenta ante una ambigüedad, anótala en el README»).

Cada decisión distingue lo que decidió dani de las **concreciones** que cierran los huecos que dejaba. Decisiones y concreciones quedaron aceptadas el 19/12/2026. D-07 no resuelve una ambigüedad: deja abierto el modelo del clasificador hasta que se elija.

| ID | Tema | Ambigüedad | Decisión en una línea |
| --- | --- | --- | --- |
| D-01 | Medición de la clasificación | A-02 | No condiciona el desarrollo. |
| D-02 | Confianza | A-03, A-04 | Decimal en [0, 1]. Siempre se asigna; la baja confianza queda señalada. |
| D-03 | Tickets sin clasificar | A-05 | El administrador puede asignar la categoría a mano. |
| D-04 | Corrección de categoría | A-06 | Se conserva el estado; en Resuelto, un modal permite mantenerlo o reabrirlo. |
| D-05 | Permisos del administrador | A-07 | Puede mover estados y corregir la categoría. |
| D-06 | Ventana de evaluación | A-08 | No interfiere con el desarrollo. |
| D-07 | Modelo del clasificador | §5 (proveedor y modelo a justificar) | Vercel AI SDK con AI Gateway; el modelo se elige después según disponibilidad, sin comparar. |

## D-01. Medición de la clasificación

**Decisión.** Cómo mida Fusuma la precisión no condiciona el desarrollo.

**Consecuencias.** Ninguna tarea nueva. El §4.3 ya obliga a guardar la categoría propuesta por el modelo aparte de la vigente, así que cualquier forma de medir sigue siendo posible. La única regla que se mantiene: la categoría del modelo nunca se sobrescribe.

## D-02. Confianza y baja confianza

**Decisión.** La confianza es un número decimal en el intervalo [0, 1]. Todos los tickets clasificados se asignan a su responsable. Los de baja confianza quedan señalados al administrador.

**Concreciones aceptadas.**

1. **Umbral:** se señala todo ticket con confianza < 0,70. Es configurable en servidor con una variable de entorno y 0,70 como valor por defecto.
2. **Anclas en el prompt**, para que el número signifique algo estable:
    - 0,90 a 1,00: una sola categoría encaja sin duda.
    - 0,70 a 0,89: una categoría dominante con alguna duda.
    - Menos de 0,70: doble categoría sin desempate claro o falta información.
3. **Validación doble:** el esquema de salida exige un número entre 0 y 1 y la base de datos lo repite con un `CHECK`.
4. **Salida de la señal.** «Se dejarán señalados» no decía cuándo deja de estarlo, y sin una salida un ticket ya revisado seguiría señalado para siempre. La señal desaparece cuando el administrador **confirma** la categoría o la **corrige**; ambas acciones guardan quién y cuándo revisó, y quedan en `ticket_events`.
5. Los tickets con categoría asignada a mano (D-03) no tienen confianza y nunca se señalan.

**Consecuencias.** El opcional «señalar tickets de baja confianza» del §9 pasa a ser obligatorio. Es barato y responde a la pregunta del README sobre baja confianza. Con mi revisión del pool, cabe esperar unos 10 tickets señalados (`06-revision-emails.md`).

## D-03. Tickets sin clasificar

**Decisión.** Si un ticket queda «Sin clasificar», el administrador puede asignarle la categoría a mano, además de reintentar la clasificación.

**Concreciones aceptadas.**

1. La categoría propuesta por el modelo, la confianza y el motivo quedan vacíos. Se guarda que el origen de la clasificación es una asignación manual (`manual_assignment`), distinto del alta manual (`manual_entry`), que es el origen del ticket.
2. El ticket se asigna al responsable de la categoría elegida, entra en «Nuevo» y la acción queda en `ticket_events` con el administrador como actor.
3. Estos tickets quedan fuera de las métricas de acierto del modelo, porque no hubo predicción.
4. La asignación manual solo se ofrece en tickets «Sin clasificar». Un ticket clasificado se cambia con la corrección de D-04.

**Encaje con el enunciado.** El §3 dice que «nadie elige la categoría a mano en este paso». La asignación manual no lo contradice si solo existe como recurso cuando el LLM no ha dado una clasificación válida (ticket pendiente o fallido). Así hay que explicarlo en el README.

## D-04. Corrección de categoría

**Decisión.**

- Al corregir la categoría se **conserva el estado** actual. Si estaba en «En curso» o «Esperando al cliente», sigue ahí, para no borrar el trabajo hecho ni distorsionar las métricas de continuidad.
- El cambio reasigna al responsable según la tabla de la base de datos y mantiene la categoría propuesta por el LLM.
- Queda auditado en `ticket_events` con actor, fecha y hora, y valores anterior y nuevo.
- La corrección no se bloquea fuera de «Nuevo», porque muchos errores de clasificación aparecen al trabajar el ticket.
- **Excepción:** si el ticket está en «Resuelto», la corrección se confirma en un modal que permite mantenerlo en «Resuelto» o reabrirlo en «En curso» o «Nuevo», para que el cierre previo no quede oculto ante el nuevo responsable. El cambio se guarda siempre en `ticket_events`.

**Concreciones aceptadas.**

1. **Modal al corregir un Resuelto.** Ofrece tres opciones y viene con **«Reabrir en Nuevo»** seleccionada, porque el nuevo responsable aún no ha trabajado el ticket:
    - **Mantener en «Resuelto»:** solo se corrigen la categoría y el responsable, para que el registro y la auditoría queden bien.
    - **Reabrir en «En curso»:** el nuevo responsable lo recibe como trabajo en marcha.
    - **Reabrir en «Nuevo»:** el nuevo responsable lo revisa desde el principio.

    Cualquiera de las tres genera el evento en `ticket_events`. Cancelar el modal no cambia nada.
2. **Atomicidad.** El cambio de categoría, el de responsable, el posible cambio de estado y el evento se guardan en una sola transacción (función en la base de datos). Así la auditoría nunca se desincroniza del ticket.
3. **Qué se audita.** Un evento con la categoría anterior y la nueva, el responsable anterior y el nuevo y, si hubo reapertura, el estado anterior y el nuevo.
4. **Elegir la misma categoría** no hace nada ni genera evento.
5. **Visibilidad para el nuevo responsable.** Al conservar el estado, o al reabrir en «En curso», un ticket puede llegar directamente a esa columna y pasar desapercibido. La tarjeta muestra una marca «Reasignado» hasta que el nuevo responsable la abre o la mueve. El responsable anterior deja de verlo en cuanto se reasigna.

## D-05. Permisos del administrador

**Decisión.** El administrador puede mover tickets de estado y corregir su categoría.

**Concreciones aceptadas.**

1. El administrador cambia el estado desde el detalle del ticket en su vista; no necesita un kanban propio.
2. Las transiciones son las mismas que para un responsable, y los eventos registran al administrador como actor.
3. **Permisos resultantes**, impuestos con RLS y funciones de servidor:

| Acción | Responsable | Administrador |
| --- | --- | --- |
| Ver tickets | Solo los suyos | Todos |
| Mover de estado | Solo los suyos | Todos |
| Corregir categoría | No | Sí |
| Asignar a mano un «Sin clasificar» | No | Sí |
| Reintentar clasificación | No | Sí |
| Confirmar un ticket señalado | No | Sí |
| Dar de alta un ticket | No | Sí |

## D-06. Ventana de evaluación

**Decisión.** La ventana de evaluación no interfiere con el desarrollo y no se actúa ahora.

**Consecuencias.** No hay tarea de desarrollo asociada. El riesgo R-01 (Supabase Free pausa el proyecto tras 7 días de baja actividad) sigue en el registro de riesgos para la fase de entrega: si ocurre durante la evaluación, la URL deja de funcionar. La comprobación es de cinco minutos justo antes de entregar.

## D-07. Modelo del clasificador

**Decisión.** Las llamadas al LLM usan Vercel AI SDK. El modelo se elegirá más adelante según su disponibilidad en Vercel AI Gateway, sin hacer pruebas comparativas entre modelos.

**Concreciones.**

1. El acceso es a través de Vercel AI Gateway, y el modelo se configura con `CLASSIFIER_MODEL` (`creador/modelo`). Cambiarlo no requiere tocar código.
2. No hay modelo por defecto: sin `CLASSIFIER_MODEL`, la aplicación no arranca.
3. Al elegirlo se comprueba que admite salida estructurada, entiende los idiomas del pool y no entrena con los datos de la API.
4. Con el modelo elegido se pasa una vez la validación del clasificador (AT-38 y AT-39). No es una comparativa: confirma la precisión antes de entregar.

**Estado.** Abierta hasta que se elija el modelo, que quedará anotado en el README.

## Impacto en el modelo de datos

Lo que estas decisiones añaden al modelo orientativo del §7:

| Tabla | Campo o cambio | Por qué |
| --- | --- | --- |
| `tickets` | Confianza decimal con `CHECK` entre 0 y 1, nulable. | D-02, D-03 |
| `tickets` | Estado de clasificación: pendiente, clasificado o fallido. | «Sin clasificar» (A-09) |
| `tickets` | Origen de la clasificación: LLM o asignación manual. | D-03 |
| `tickets` | Categoría del modelo nulable, separada de la categoría vigente. | D-01, D-03, D-04 |
| `tickets` | Revisado por y revisado en. | D-02, salida de la señal |
| `tickets` | Marca de reasignación pendiente de ver. | D-04, concreción 5 |
| `ticket_events` | Tipo de evento, actor nulable, valores anterior y nuevo, fecha. | D-04, D-05 |
