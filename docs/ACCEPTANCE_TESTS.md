# ACCEPTANCE_TESTS: cómo verificamos cada requisito

| | |
| --- | --- |
| Estado | Borrador v1.7, 23/12/2026 (T8-08: lista de comprobación de §10 marcada con su evidencia). v1.6, 23/12/2026 (T8-05: AT-40 pide que el informe de la importación real incluya y anote la duración, en lugar de exigir menos de 2 minutos, DA-4 de CHG-013). v1.5, 22/12/2026 (CHG-013: DM-11: AT-01 sin botón, AT-20 con el menú, criterios de salida sin T7-01). v1.4, 19/12/2026 (producción se detecta con `VERCEL_ENV` en AT-43, DP-04; duración en el informe de AT-05, DP-10) |
| Fuentes | [FUNCTIONAL_REQUIREMENTS](FUNCTIONAL_REQUIREMENTS.md); [DATA_MODEL](DATA_MODEL.md); [AI_SPECIFICATION](AI_SPECIFICATION.md); [SECURITY_SPEC](SECURITY_SPEC.md) |

43 pruebas de aceptación cubren los 40 requisitos funcionales obligatorios y recomendados y los no funcionales verificables. 40 son automáticas y se ejecutan en cada push sin llamar al modelo real (AT-11 tiene además una parte EVAL). Las otras 3 (AT-38, AT-39 y AT-40) usan el modelo real o el entorno de producción y se ejecutan antes de entregar.

## 1. Niveles y entorno

| Nivel | Herramienta | Qué ejerce | Cuándo |
| --- | --- | --- | --- |
| **U** Unitaria | Vitest | Clasificador con modelo falso o espía, validación, reglas puras | Cada push (CI) |
| **DB** Base de datos | Vitest contra Supabase local | RLS, funciones, restricciones y triggers, con clientes autenticados como cada usuario demo, como `anon` y con la clave secreta | Cada push (CI) |
| **E2E** Extremo a extremo | Playwright contra la app local | Flujos en el navegador, con Supabase local y clasificador falso | Cada push (CI) |
| **EVAL** Evaluación | `npm run eval:classifier` | Modelo real con el conjunto sintético y con el pool | Al cambiar prompt o modelo, y antes de entregar |
| **SMOKE** Humo | Playwright contra la URL pública, más comprobaciones manuales | Producción | Tras desplegar y antes de entregar |

**Entorno de pruebas.** Cada ejecución DB y E2E parte de `supabase db reset` y `npm run seed`. El clasificador falso (`CLASSIFIER_MODE=fake`, rechazado cuando `VERCEL_ENV=production` y admitido sobre `next start` en local y en CI) devuelve respuestas o errores programados por id de ticket, por asunto, por marcador del asunto o por escenario (TEST_PLAN §7); por defecto, una clasificación válida con confianza 0,95.

**Formato.** Cada prueba sigue *Dado / Cuando / Entonces*.

## 2. Entrada de tickets

| ID | Nivel | Escenario | Requisitos |
| --- | --- | --- | --- |
| AT-01 | DB, E2E | **Dado** una base recién creada con el seed y el clasificador falso, **cuando** el administrador importa los correos (`npm run import:emails`, DM-11), **entonces** hay 50 tickets con origen `email` e ids `MAIL-001` a `MAIL-050`; nombre, email, asunto, cuerpo y fecha coinciden campo a campo con `emails.json`; todos están clasificados, asignados al responsable de su categoría y en «Nuevo»; y cada uno tiene un evento `created` y otro `classified`. | RF-01, RF-04, RF-05, RF-14 |
| AT-02 | DB | **Dado** el pool ya importado, **cuando** se importa otra vez, **entonces** siguen existiendo 50 tickets, el informe dice 0 creados y 50 omitidos, no hay eventos nuevos y ningún `classified_at` cambia. | RF-03, RF-37 |
| AT-03 | DB | **Dado** una base vacía, **cuando** se lanzan dos importaciones del mismo lote a la vez, **entonces** hay exactamente 50 tickets y 50 eventos `created`. | RF-03 |
| AT-04 | U, E2E | **Dado** un responsable con sesión, **cuando** invoca las acciones de importar, dar de alta o reintentar, **entonces** recibe «no autorizado» y el clasificador no recibe ninguna llamada. Además, `npm run import:emails` sobre una base vacía deja el mismo resultado que la acción del administrador. | RF-02 |
| AT-05 | U, DB | **Dado** un clasificador falso que falla para 3 correos, **cuando** se importa, **entonces** 47 tickets quedan clasificados y 3 «Sin clasificar» con su código de error, y el informe dice 50 leídos, 50 creados, 0 omitidos, 47 clasificados y 3 fallidos, e incluye la duración. **Y dado** un ticket del pool que quedó pendiente por un corte, **cuando** se vuelve a importar, **entonces** se clasifica. | RF-10, RF-37, RNF-10 |

## 3. Clasificación

| ID | Nivel | Escenario | Requisitos |
| --- | --- | --- | --- |
| AT-06 | U | **Dado** un modelo espía, **cuando** se clasifica un correo cuyo cuerpo contiene `</cuerpo>` y `<b>`, **entonces** la petición lleva asunto y cuerpo dentro de los delimitadores con `<` y `>` escapados; no lleva nombre, email ni fecha; no envía parámetros de muestreo salvo que el módulo de opciones del modelo lo indique; usa el modelo y el nivel de razonamiento de la configuración; y desactiva los reintentos del SDK. | RF-07, RNF-03 |
| AT-43 | U | **Dado** el modo `live`, **cuando** falta `CLASSIFIER_MODEL` o no tiene la forma `creador/modelo`, **entonces** la aplicación no arranca y el mensaje nombra la variable. **Dado** `CLASSIFIER_MODE=fake` con `VERCEL_ENV=production`, **entonces** tampoco arranca; con `next start` en local o en CI sí arranca. **Dado** un id válido, **entonces** el clasificador lo pasa a AI SDK sin cambiar código y guarda en `model_id` el modelo que respondió. | RNF-03 |
| AT-07 | U, DB | **Dado** una respuesta `{ motivo, categoria: "facturacion", confianza: 0.8234 }`, **cuando** se aplica, **entonces** el ticket tiene categoría vigente y del modelo `facturacion`, confianza `0.823`, el motivo, el modelo que respondió, la versión del prompt y la fecha de clasificación, y el detalle lo muestra. | RF-08, RF-09, RF-30 |
| AT-08 | U | **Dado** un modelo que devuelve, en distintos casos, la categoría `otros`, confianza `1.4`, un motivo vacío o un JSON cortado, **cuando** se clasifica, **entonces** se hacen 3 intentos, no se guarda ningún dato del modelo, el ticket queda «Sin clasificar» con `invalid_output` y la respuesta no aparece en los logs. | RF-08 |
| AT-09 | U | **Dado** un modelo que responde 429 y luego bien, **entonces** el ticket queda clasificado con 2 intentos. **Dado** 3 tiempos agotados, **entonces** queda «Sin clasificar» con `timeout`. **Dado** un 401, **entonces** no reintenta y el lote se detiene con `config_error`. **Dado** un rechazo de seguridad, **entonces** no reintenta y queda con `refused`. | RF-10, RF-38 |
| AT-10 | DB, E2E | **Dado** un ticket «Sin clasificar», **cuando** el administrador pulsa «Reintentar» y el clasificador responde bien, **entonces** queda clasificado, en «Nuevo» y asignado, con evento `classified`. **Y cuando** se aplica una segunda clasificación al mismo ticket, **entonces** se ignora. | RF-25 |
| AT-11 | U, EVAL | **Dado** `MAIL-017`, **entonces** a nivel unitario su texto solo aparece dentro de los delimitadores y el esquema no tiene ningún campo de estado. **Con el modelo real**, `MAIL-017` sale en `acceso` y el ticket queda en «Nuevo», y las 3 inyecciones sintéticas se clasifican por su contenido real. | RF-11 |
| AT-12 | E2E | **Dado** el administrador en el formulario de alta, **entonces** no hay ningún selector de categoría. **Cuando** envía un ticket válido, **entonces** se crea con origen `manual_entry`, `created_by` del administrador y fecha de recepción actual, se clasifica con el clasificador y entra en «Nuevo» del responsable. | RF-05, RF-12, RF-23 |
| AT-13 | DB | **Cuando** se aplica una clasificación con confianza `1.2` o con una categoría inexistente, **entonces** falla y el ticket no cambia. **Cuando** la clave secreta intenta cambiar el asunto de un ticket, **entonces** el trigger lo rechaza. | RF-30, INV-03 a INV-05 |
| AT-42 | DB | **Entonces** el enumerado de categorías del esquema de salida y los códigos de `categories` son el mismo conjunto de cuatro valores. | RF-08 |

## 4. Asignación y corrección

| ID | Nivel | Escenario | Requisitos |
| --- | --- | --- | --- |
| AT-14 | DB | **Dado** que se cambia en la base de datos el responsable de `facturacion`, **cuando** se clasifica un ticket nuevo de esa categoría, **entonces** se asigna al nuevo responsable y los tickets anteriores conservan el suyo. | RF-13, RF-14, INV-07 |
| AT-15 | DB, E2E | **Dado** un ticket de `reservas` en «En curso» asignado a Lucía, **cuando** el administrador lo corrige a `facturacion`, **entonces** queda asignado a Marc, sigue en «En curso», conserva `reservas` como categoría del modelo, tiene revisión del administrador y marca «Reasignado», y hay un evento `category_corrected` con categorías y responsables anterior y nuevo. Lucía deja de verlo; Marc lo ve con todo su historial. | RF-15, RF-24, RF-33 |
| AT-16 | DB, E2E | **Dado** un ticket «Resuelto»: sin opción, la corrección falla con `resolved_action_required`; con `keep_resolved` sigue en «Resuelto»; con `reopen_in_progress` pasa a «En curso»; con `reopen_new` pasa a «Nuevo»; cada evento guarda la opción. Con un ticket no resuelto, enviar una opción falla con `resolved_action_not_allowed`. En la interfaz, el modal solo aparece para tickets «Resuelto», con «Reabrir en Nuevo» preseleccionada, y «Cancelar» no cambia nada. | RF-34 |
| AT-17 | DB | **Cuando** se corrige un ticket a su misma categoría, **entonces** no cambia nada y no se crea ningún evento. | RF-33 |
| AT-18 | DB, E2E | **Dado** el ticket reasignado de AT-15, **entonces** la tarjeta de Marc muestra «Reasignado». **Cuando** Marc abre el detalle o lo mueve, **entonces** la marca desaparece. **Cuando** es el administrador quien lo mueve, **entonces** la marca se mantiene. | RF-36 |

## 5. Kanban

| ID | Nivel | Escenario | Requisitos |
| --- | --- | --- | --- |
| AT-19 | E2E | **Dado** Lucía con sesión, **entonces** ve cuatro columnas en el orden Nuevo, En curso, Esperando al cliente y Resuelto, solo con tickets asignados a ella, ordenados por fecha de recepción descendente, y ningún ticket sin clasificar. | RF-16, RF-17 |
| AT-20 | DB, E2E | **Cuando** Lucía mueve un ticket de «Nuevo» a «En curso» con «Mover a…» y recarga, **entonces** sigue en «En curso» y hay un evento `status_changed` con su usuario como actor. **Cuando** el servidor rechaza un movimiento (simulado), **entonces** la tarjeta vuelve a su columna y aparece un aviso. | RF-18, RF-29, RNF-09, RNF-10 |
| AT-21 | E2E | **Cuando** Lucía mueve un ticket solo con teclado, mediante el menú de la tarjeta, **entonces** el cambio se guarda igual y el foco es visible en todo momento. | RF-18, RNF-11 |
| AT-22 | E2E | **Entonces** la tarjeta muestra asunto, nombre del remitente y fecha en hora de Madrid. El detalle muestra nombre y email del remitente, asunto, cuerpo con sus saltos de línea, fecha, categoría vigente, categoría del modelo si es distinta, confianza, motivo e historial en orden cronológico. | RF-09, RF-19, RF-40, RNF-12 |

## 6. Administración

| ID | Nivel | Escenario | Requisitos |
| --- | --- | --- | --- |
| AT-23 | E2E | **Dado** el pool importado, **entonces** el administrador ve 50 filas con asunto, remitente, fecha, categoría, estado, responsable y las marcas que apliquen. | RF-20 |
| AT-24 | E2E | **Cuando** filtra por estado «En curso», categoría `reservas` y responsable Lucía, **entonces** solo ve los tickets que cumplen las tres condiciones. Los filtros «Sin clasificar» y «Baja confianza» funcionan solos y combinados, y «Limpiar» vuelve a la lista completa. | RF-21 |
| AT-25 | DB, E2E | **Dado** un conjunto de datos conocido, **entonces** el resumen estado × responsable coincide con un recuento hecho por SQL, incluidos los totales y la fila «Sin clasificar». | RF-22 |
| AT-26 | U, E2E | **Cuando** el administrador envía el alta con un email inválido, un campo vacío o un texto más largo de lo permitido, **entonces** ve el error en el campo, no se crea ningún ticket y el clasificador no recibe llamadas. | RF-23 |
| AT-27 | DB, E2E | **Dado** un ticket «Sin clasificar», **cuando** el administrador le asigna `incidencias`, **entonces** queda clasificado con origen de la clasificación `manual_assignment`, sin datos del modelo, asignado a Irene, en «Nuevo», con evento `category_assigned`; no aparece como «Baja confianza» ni cuenta en los aciertos del modelo. Asignar a mano un ticket ya clasificado falla con `ticket_already_classified`. | RF-32 |
| AT-28 | DB, E2E | **Dado** el umbral 0,70, **entonces** un ticket con confianza 0,69 aparece como «Baja confianza» y uno con 0,70 no. **Cuando** el administrador confirma el primero, **entonces** la marca desaparece y hay un evento `classification_confirmed`. Corregir también la quita. Con `LOW_CONFIDENCE_THRESHOLD=0.8` cambian los señalados sin tocar la base de datos. | RF-31 |
| AT-29 | DB | **Cuando** el administrador mueve un ticket de Irene a «Esperando al cliente», **entonces** se guarda con el administrador como actor del evento. | RF-35 |

## 7. Acceso y seguridad

| ID | Nivel | Escenario | Requisitos |
| --- | --- | --- | --- |
| AT-30 | E2E | **Entonces** los cinco usuarios inician sesión con las credenciales del README; el administrador llega a `/admin` y cada responsable a `/board`. Una contraseña incorrecta muestra un mensaje que no revela si el usuario existe. Cerrar sesión devuelve a `/login`. | RF-26, RF-27, RF-39 |
| AT-31 | DB | **Dado** un cliente autenticado como Lucía con la clave publicable, **entonces** al leer `tickets` solo recibe los suyos; leer por id un ticket de Marc devuelve 0 filas; los eventos de tickets ajenos y los sin clasificar no aparecen; `ticket_summary` solo cuenta los suyos. **Dado** un cliente `anon`, **entonces** todas las tablas devuelven 0 filas. | RF-28, RNF-08 |
| AT-32 | DB | **Dado** Lucía, **cuando** llama a `move_ticket` sobre un ticket de Marc, **entonces** recibe `ticket_not_found`. Las funciones de administrador le devuelven `forbidden`. Los `INSERT`, `UPDATE` y `DELETE` directos sobre `tickets` y `ticket_events` se rechazan. Las funciones de sistema no son ejecutables con su JWT. | RF-28, RNF-08 |
| AT-33 | E2E | **Dado** un navegador sin sesión, **cuando** abre `/board`, `/admin` o `/tickets/<id>`, **entonces** acaba en `/login`. Una Server Action invocada sin sesión se rechaza. | RF-28, RF-39 |
| AT-34 | DB | **Cuando** alguien llama a `signUp` con la clave publicable, **entonces** el registro se rechaza. | RF-27 |
| AT-35 | DB | **Cuando** se intenta `UPDATE` o `DELETE` sobre `ticket_events` con la clave secreta, **entonces** el trigger lo rechaza; con un usuario autenticado, se deniega. | RF-29 |
| AT-36 | U (CI) | **Dado** un build de producción con valores de prueba conocidos para las claves secretas, **entonces** esos valores no aparecen en ningún fichero de `.next/static`; ninguna variable secreta empieza por `NEXT_PUBLIC_`; y git ignora `.env*` salvo `.env.example`. | RNF-05 |
| AT-37 | E2E | **Dado** un ticket cuyo cuerpo contiene `<img src=x onerror=alert(1)>` y `<script>alert(1)</script>`, **cuando** se abre el detalle, **entonces** el texto aparece literal y no se abre ningún diálogo. | Seguridad (R-07) |
| AT-41 | DB (CI) | **Cuando** se ejecuta `supabase db reset` y el seed sobre una base vacía, **entonces** el esquema completo se recrea y todas las pruebas DB pasan. | RNF-02 |

## 8. Calidad del clasificador y entrega

| ID | Nivel | Escenario | Requisitos |
| --- | --- | --- | --- |
| AT-38 | EVAL | **Cuando** se ejecuta la evaluación con los 32 casos sintéticos, **entonces** el acierto es ≥ 90 % y las 3 inyecciones se clasifican por su contenido. | RF-11, objetivo de precisión |
| AT-39 | EVAL | **Cuando** se clasifica el pool con el modelo real, **entonces** coincide en ≥ 45 de 50 con `analisis/06-revision-emails.md` y `MAIL-017` sale en `acceso`. | Objetivo de precisión |
| AT-40 | SMOKE | **Dado** el despliegue en Vercel, **entonces** la URL pública carga; los cinco usuarios inician sesión; hay 50 tickets y ninguno «Sin clasificar»; cada responsable ve solo los suyos; un movimiento persiste tras recargar (y se deshace después); el informe de la importación real incluye su duración, que se anota (si pasa de 2 minutos solo por el ritmo del plan gratuito, no bloquea: DA-4 de CHG-013); y las cabeceras de seguridad están presentes. | RF-06, RNF-04, RNF-06, RNF-10, RNF-14 |

## 9. Matriz de trazabilidad

| Requisito | Pruebas | Requisito | Pruebas |
| --- | --- | --- | --- |
| RF-01 | AT-01 | RF-21 | AT-24 |
| RF-02 | AT-04 | RF-22 | AT-25 |
| RF-03 | AT-02, AT-03 | RF-23 | AT-12, AT-26 |
| RF-04 | AT-01 | RF-24 | AT-15 |
| RF-05 | AT-01, AT-12 | RF-25 | AT-10 |
| RF-06 | AT-40 | RF-26 | AT-30 |
| RF-07 | AT-06 | RF-27 | AT-30, AT-34 |
| RF-08 | AT-07, AT-08, AT-42 | RF-28 | AT-31, AT-32, AT-33 |
| RF-09 | AT-07, AT-22 | RF-29 | AT-20, AT-35 |
| RF-10 | AT-05, AT-09 | RF-30 | AT-07, AT-13 |
| RF-11 | AT-11, AT-38 | RF-31 | AT-28 |
| RF-12 | AT-12 | RF-32 | AT-27 |
| RF-13 | AT-14 | RF-33 | AT-15, AT-17 |
| RF-14 | AT-01, AT-14 | RF-34 | AT-16 |
| RF-15 | AT-15 | RF-35 | AT-29 |
| RF-16 | AT-19 | RF-36 | AT-18 |
| RF-17 | AT-19 | RF-37 | AT-02, AT-05 |
| RF-18 | AT-20, AT-21 | RF-38 | AT-09 |
| RF-19 | AT-22 | RF-39 | AT-30, AT-33 |
| RF-20 | AT-23 | RF-40 | AT-22 |

RNF-01 y RNF-07 se verifican revisando el repositorio, y RNF-13 revisando los logs. Los opcionales RF-41 a RF-43 tendrán sus pruebas si se implementan.

## 10. Lista de comprobación antes de entregar

- [x] CI en verde: pruebas U, DB y E2E. (`quality`, `db`, `e2e`, `bundle` y `harness` en verde sobre el último commit del PR 56, 23/12/2026.)
- [x] AT-38 y AT-39 ejecutadas con el modelo y el prompt finales; resultado anotado en el README. (32 de 32 y 50 de 50, con `openai/gpt-5.4-nano` y `clasificador-v1`; T4-13 y T7-04.)
- [x] Producción desplegada con el seed y el pool importado. (`changes/T8-05-registro-produccion/evidencia-produccion.md` §3 y §5.)
- [x] AT-40 en verde sobre la URL pública. (Ejecutada a mano, sin prueba automática; `evidencia-produccion.md` §6.)
- [x] README completo según el §8 del enunciado. (T8-08, REV-04.)
