# Borrador del README · T8-08 · P1

> El harness solo deja escribir `README.md` en specification, planning o completion (MVP_SCOPE §6.5), así que P1 deja aquí las secciones estables y **completion las copia al README** sustituyendo las cuatro secciones «Pendiente (T8-08)» y la que cierra el README.

## Corrección de una frase (sección «Importar los correos desde la línea de comandos»)

Donde dice «aunque haya tickets fallidos, que el informe cuenta y se reintentan al volver a importar», debe decir «aunque haya tickets fallidos, que el informe cuenta; se recuperan con «Reintentar», porque la importación solo clasifica los tickets pendientes» (`src/server/tickets/system-tickets.ts`, `.eq("classification_status", "pending")`).

## Secciones

## Tratamiento de la baja confianza

El enunciado manda asignar siempre el ticket a su responsable (§4.3) y pide explicar qué se hace con la baja confianza (D-02, A-04). La respuesta es **asignar igual y señalar**:

- **Qué cuenta como baja confianza.** Toda clasificación con confianza menor que `0,70`, configurable en servidor con `LOW_CONFIDENCE_THRESHOLD` ([ARCHITECTURE §7](docs/ARCHITECTURE.md)). La confianza es un decimal entre 0 y 1; el prompt fija tres anclas para que el número signifique algo estable: de 0,90 a 1,00 una sola categoría encaja sin duda, de 0,70 a 0,89 hay una categoría dominante con alguna duda, y por debajo de 0,70 hay doble categoría sin desempate claro o falta información.
- **Qué se hace con ella.** El ticket se asigna al responsable de la categoría propuesta, como cualquier otro, y queda señalado con «Baja confianza» en la lista del administrador y en el detalle del ticket, y el administrador puede filtrar por esa señal. Un correo muy breve o sin información entra por aquí: el modelo elige la categoría más probable con confianza baja y un motivo que dice que falta información (A-13).
- **Cuándo deja de estar señalado.** Cuando el administrador corrige la categoría (D-02, punto 4), que guarda quién y cuándo lo revisó. La categoría propuesta por el modelo no se sobrescribe nunca.
- **Los «Sin clasificar» no tienen confianza.** Si el modelo no da una respuesta válida tras los reintentos, el ticket queda «Sin clasificar», sin responsable y visible solo para el administrador, y nunca se señala: se recupera con «Reintentar».
- **Limitación aceptada.** «Confirmar» (dar por buena la categoría de un ticket señalado) y la asignación manual de un «Sin clasificar» quedaron fuera del MVP (DM-02; véase «Qué se dejó fuera»). Por eso un ticket señalado que el modelo acertó seguiría señalado hasta que alguien lo corrija: es el riesgo MR-04, asumido a propósito.

## Decisiones ante ambigüedades

El enunciado deja varios puntos abiertos. Cada uno se resolvió con una decisión de Dani (D-xx), documentada con su motivo en [analisis/04-decisiones.md](analisis/04-decisiones.md), o con un supuesto (A-xx) de [analisis/03-ambiguedades-y-supuestos.md](analisis/03-ambiguedades-y-supuestos.md).

| Id | Decisión | Origen |
| --- | --- | --- |
| D-01 | Cómo se mide la precisión no condiciona el desarrollo; la categoría propuesta por el modelo se guarda siempre aparte de la vigente | [D-01](analisis/04-decisiones.md) |
| D-02 | Confianza decimal en [0, 1]; se asigna siempre y la baja confianza (< 0,70) queda señalada | [D-02](analisis/04-decisiones.md) |
| D-03 | El administrador podría asignar a mano un «Sin clasificar»; **fuera del MVP**, queda «Reintentar» | [D-03](analisis/04-decisiones.md) |
| D-04 | Al corregir la categoría se conserva el estado y se reasigna al responsable de la nueva categoría; en «Resuelto», un modal deja mantenerlo o reabrirlo; todo queda en `ticket_events` | [D-04](analisis/04-decisiones.md) |
| D-05 | El administrador puede mover estados y corregir la categoría; el responsable solo mueve los suyos. **En el MVP el administrador solo corrige la categoría**: mover estados desde el detalle quedó fuera (T6-07, DM-11), aunque la base de datos ya lo admite | [D-05](analisis/04-decisiones.md) |
| D-06 | La ventana de evaluación no condiciona el desarrollo; el riesgo de pausa de Supabase Free se explica abajo | [D-06](analisis/04-decisiones.md) |
| D-07 | Vercel AI SDK con AI Gateway; el modelo se elige después, sin compararlos, y se cambia con `CLASSIFIER_MODEL` | [D-07](analisis/04-decisiones.md) |

Supuestos que más condicionan el comportamiento:

- **Sin clasificar** (A-09, A-10). Es un estado de clasificación aparte del estado de trabajo, sin responsable. Una respuesta que no cumple el esquema es un fallo: hasta dos reintentos con espera creciente y, si siguen fallando, «Sin clasificar». La respuesta inválida no se guarda.
- **Repetir la importación** (A-15). Ignora los tickets ya existentes por su identificador y no los reclasifica; los «Sin clasificar» se reintentan con «Reintentar», no con la importación.
- **Transiciones libres** (A-11). Cualquier columna a cualquier otra, incluida reabrir un «Resuelto»; todo queda en el historial.
- **Quién actúa primero** (A-12). Reglas de desempate explícitas en el prompt y casos sintéticos para las fronteras.
- **Idioma** (A-14). Se clasifica el texto original sin traducir; el motivo va siempre en español.
- **El remitente no se usa para clasificar** (A-27), aunque seis correos vengan de buzones de rol: la decisión se toma con el asunto y el cuerpo, que son lo único que recibe el modelo.
- **Alta manual** (A-17). Nombre y email del remitente, validados; la fecha de recepción es el momento del alta.
- **Datos** (A-20 a A-25). Fechas en `timestamptz` y a la vista en Europe/Madrid; registro público desactivado, solo los cinco usuarios demo; el responsable se guarda en el ticket y cambia al corregir la categoría; los eventos automáticos no tienen autor (sistema); el correo original es inmutable.
- **Kanban** (A-26). Arrastrar y soltar con una alternativa por menú para teclado y móvil.

## Uso de asistentes de IA

Casi todo el código, las pruebas y la documentación los ha escrito Claude Code (Anthropic) bajo la dirección de Dani, que decide, aprueba y fusiona cada cambio. Para que eso no sea improvisar, el repositorio lleva un harness de desarrollo ([CLAUDE.md](CLAUDE.md), [DEV_FLOW](docs/process/DEV_FLOW.md), [HARNESS_SPEC](docs/HARNESS_SPEC.md)):

- Ningún cambio empieza sin una especificación y un plan que Dani aprueba, con `APRUEBO <id>` o desde su terminal, y queda por escrito en `changes/<id>/05-approval.md`; el asistente no puede aprobar ni fusionar.
- Las tareas de código se implementan con TDD, con el ciclo rojo, verde y refactor registrado; las de documentación y registro van sin TDD. Todos los cambios, salvo la base inicial del repositorio, pasan por la CI antes de fusionar.
- Subagentes de contexto limpio revisan el código de los cambios de código y, cuando el cambio toca seguridad, también la seguridad; no implementan.
- Todo el estado vive en ficheros del repositorio (`changes/`), no en la conversación.

Además, el clasificador usa un modelo de lenguaje en tiempo de ejecución, como pide el enunciado; sus llamadas, su esquema y sus defensas están en «Diseño del prompt y del esquema». Las especificaciones se redactaron con ayuda de un asistente y Dani las revisó y las aprobó.

## Qué se dejó fuera

Se recortó lo que el enunciado no exige para llegar a la entrega, con la decisión por escrito en [MVP_SCOPE](docs/MVP_SCOPE.md) §3 y DM-11:

| Qué no está | Por qué | Cómo se cubre |
| --- | --- | --- |
| Asignar a mano un «Sin clasificar» y «Confirmar» un ticket de baja confianza (T3-04, T3-12, T6-13; DM-02) | El enunciado no lo pide, y asignar a mano roza el «nadie elige la categoría a mano» del §3 | «Reintentar» para los «Sin clasificar»; la señal de baja confianza se limpia al corregir la categoría |
| Selector de estado en el detalle del ticket (parte de T6-07; DM-11) | Queda solo «Reintentar» en el detalle | Cada responsable mueve sus tickets en el tablero, arrastrando la tarjeta (CHG-016) o con el menú «Mover a…». El administrador no cambia estados desde la interfaz: solo corrige la categoría y reintenta |
| Botón de importar en `/admin` (T6-11; DM-11) | El enunciado admite un script (§4.1) | `npm run import:emails`; la acción de importar existe pero sin botón. No lleva ritmo (`CLASSIFIER_RATE_PER_MINUTE` solo lo leen los scripts), así que con el plan gratis chocaría con el límite por minuto. Reimportar los 50 ya clasificados no duplica nada ni llama al modelo: se ignoran por identificador y solo se clasifican los pendientes |
| Cierre de la suite de pruebas (T7-01; DM-11) | Sustituido por una ejecución de CI en verde sobre `main` antes de desplegar | La CI ejecuta pruebas unitarias, de base de datos y E2E |
| Auditoría SEC-01 a SEC-19 con tabla de evidencias (T7-02; DM-03) | Lo que comprueba ya corre en cada tarea (RLS en CI, una prueba por Server Action, `npm audit`, revisión de seguridad por cambio); solo faltaba la tabla | Las pruebas de seguridad de cada cambio |
| Pruebas de accesibilidad con axe y en tres navegadores (T7-03; DM-03) | RNF-11 y RNF-14 se infirieron, no vienen del enunciado | Se mantiene la accesibilidad de teclado del kanban (AT-21) |
| Opcionales RF-41 a RF-43: pantalla de aciertos del modelo, cambiar el responsable de una categoría y resumen de una línea por ticket (T9-01 a T9-03) | El enunciado los marca como opcionales | Los datos para RF-41 ya existen: la categoría del modelo se conserva |

## Qué haría con más tiempo

En orden aproximado, el de [MVP_SCOPE](docs/MVP_SCOPE.md) §3.1:

1. La tabla de evidencias de seguridad (T7-02), para saber pronto si hay algo que corregir.
2. La pantalla de aciertos del modelo (RF-41), porque los datos ya existen y es el opcional que mejor se ve.
3. Cerrar el ciclo de la baja confianza: «Confirmar» y asignar a mano un «Sin clasificar» (T3-04, T3-12 y T6-13).
4. Accesibilidad con axe y pruebas en tres navegadores (T7-03).
5. Cambiar el responsable de una categoría (RF-42, T9-02).
6. El botón de importar en `/admin`, con ritmo (T6-11), que según DM-11 va detrás de las filas de §3.1.
7. Para un uso real con correos de clientes, lo que no se hizo en esta prueba: acuerdo de tratamiento de datos con los proveedores, región y retención de los datos (SECURITY_SPEC §5).

---

# P2 · Datos de entrega

Fuentes: `changes/T8-05-registro-produccion/evidencia-produccion.md` (ya en `main`, PR 56), `changes/T4-13-*` y `changes/T7-04-validacion-pool-ensayo/`. Las cifras de AT-38 y AT-39 ya constan en el README (T4-13 y T7-04): 32 de 32 sintéticos y 50 de 50 del pool.

## Cambios sobre secciones que ya existen

1. **«Modelo elegido y motivo»**: sustituir los párrafos «Motivo» y «Pendiente», que han quedado obsoletos. Texto propuesto:

   > **Motivo:** admite salida estructurada y su coste es bajo: la validación sobre los 50 correos del pool consumió 43340 tokens de entrada y 3564 de salida (T7-04). Los correos llevan datos personales, así que cada llamada envía `providerOptions.gateway.disallowPromptTraining: true`: el Gateway solo enruta a proveedores que no entrenan con los datos. **Resultados con este modelo y el prompt `clasificador-v1`:** AT-38, 32 de 32 casos sintéticos y 3 de 3 inyecciones (T4-13); AT-39, 50 de 50 correos del pool y `MAIL-017` en `acceso` (T7-04). Límite de gasto del Gateway: 5 USD (VER-03; ya consta en «Despliegue: regiones y gasto»).

   (Conservar de la sección actual el motivo del cambio desde `openai/gpt-5-mini` y el filtro contra entrenamiento; solo quitar «a confirmar», «pendiente de comprobar en T4-13» y el párrafo «Pendiente».)

2. **«Despliegue: regiones y gasto»**: sustituir el último párrafo por la nota de la pausa:

   > **Pausa de Supabase Free.** El plan Free pausa el proyecto tras 7 días sin actividad (R-01, DP-13); no se ha añadido ningún mecanismo para evitarlo. Si la URL deja de responder, avisa a Dani para que restaure el proyecto desde el panel de Supabase.

## Sección nueva «Producción y estado de la entrega» (después de «Despliegue: regiones y gasto»)

> ## Producción y estado de la entrega
>
> **URL pública:** <https://fusuma-rho.vercel.app>. Las cinco cuentas demo entran con la contraseña de `DEMO_PASSWORD` de producción, que Dani entrega por separado (no se versiona).
>
> | Qué | Resultado |
> | --- | --- |
> | Tickets en producción | 52: los 50 del pool, todos clasificados, y 2 altas manuales de prueba. Ninguno «Sin clasificar» |
> | Reparto de los 50 por categoría | `reservas` 15, `facturacion` 12, `incidencias` 12, `acceso` 11 |
> | Modelo y prompt | `openai/gpt-5.4-nano` y `clasificador-v1`, por OIDC en Vercel, sin `AI_GATEWAY_API_KEY` guardada |
> | Importación de los 50 correos | El script de importación de la línea de comandos contra producción: 50 creados, 50 clasificados, 0 fallidos |
> | Cabeceras de seguridad (TP-03) | 4 de 4 contra la URL pública |
> | Registro público (VER-08) | Rechazado: `422 signup_disabled` |
> | Humo en producción (AT-40) | **Hecha a mano**: no hay prueba automática. La URL carga (TP-20), los cinco usuarios entran y cada responsable ve solo sus tickets, y mover una tarjeta persiste. Automatizarla queda como mejora |
>
> **Desviación conocida: RNF-10.** La importación tardó 12 min 18 s, no menos de 2 minutos, por el ritmo de 4 peticiones por minuto del plan gratuito del Gateway (`CLASSIFIER_RATE_PER_MINUTE=4`). Sin ese ritmo no se ha medido con este modelo, así que no se afirma que el requisito se cumpla.
>
> **Incidente durante el despliegue.** La primera alta manual en producción quedó «Sin clasificar» porque `CLASSIFIER_MODEL` en Production tenía un valor antiguo (`openai/gpt-5-mini`); se corrigió y se redesplegó. El ticket quedó «Sin clasificar» con el botón «Reintentar», como está previsto.
>
> **Para un uso real** (SECURITY_SPEC §5), con datos que no son ficticios faltaría: un acuerdo de tratamiento de datos con el proveedor del modelo, decidir la región de procesamiento, una política de retención de los tickets y minimizar más el texto que se envía al modelo.

---

# P3 · Cierre de la entrega

## REV-01 · Revisión del historial de `main` (23/12/2026, sobre `origin/main`)

Resultado de `git log origin/main --first-parent`: 57 commits. El primero es la base inicial del repositorio (`650cff1`, sin PR); los otros 56 son fusiones squash de un PR con el formato `tipo(ámbito): descripción [id]`.

- **Con id:** 56 de 57. El id del título es el de la tarea o el del cambio (`CHG-xxx`); la base inicial lleva `[T1-02]`.
- **Sin id:** `fcdcd08 chore(agents): cambiar modelo del agente a sonnet (#6)`, una edición manual de Dani de la configuración de los subagentes (20/12/2026), fuera del flujo de cambios.
- **Cambios agrupados**, con sus tareas detalladas en `changes/<id>/`: `T2-01` (con T2-02 y T2-03, PR 11) y `T2-04` (con T2-05 y T2-06, PR 18), que son la excepción de DM-10 que REV-01 admite; **y además** `T3-06` (con T3-08 y T4-11, PR 27), `T6-03` (con T2-14, PR 36), `T7-04` (con T7-05, PR 55) y `T8-05` (con T1-08, T8-02, T8-03, T8-06 y T8-07, PR 56, el registro de las operaciones de producción que hizo Dani a mano). Los tres primeros se agruparon con la aprobación de Dani para ahorrar puertas de aprobación; ninguno de los cuatro cabe todavía en la excepción de REV-01.

**Conclusión:** REV-01 se cumple con cuatro salvedades que hay que decir: el commit #6 y cuatro cambios agrupados fuera de la excepción literal de DM-10. Propuesta (DA-6 en `08-completion.md`): anotarlo en el README, en una frase de «Uso de asistentes de IA», y no reescribir el historial.

Texto propuesto para el README, al final de «Uso de asistentes de IA»:

> **Historial.** `main` tiene un commit por PR, con el id de la tarea o del cambio en el título, salvo la base inicial (sin PR) y un ajuste manual de la configuración de los subagentes. Seis PR agrupan varias tareas, detalladas en `changes/<id>/` (T2-01, T2-04, T3-06, T6-03, T7-04 y T8-05).

## Lista de ACCEPTANCE_TESTS §10, a marcar en completion

| Casilla | Estado hoy | Evidencia |
| --- | --- | --- |
| CI en verde: pruebas U, DB y E2E | Comprobar la CI de `main` el día de cerrar | `gh run list --branch main` |
| AT-38 y AT-39 con el modelo y el prompt finales; resultado en el README | Cumple | README (T4-13 y T7-04) |
| Producción desplegada con el seed y el pool importado | Cumple | `evidencia-produccion.md` §3 y §5 |
| AT-40 en verde sobre la URL pública | Cumple **a mano**, sin prueba automática | `evidencia-produccion.md` §6 |
| README completo según el §8 del enunciado | Cumple tras copiar este borrador | REV-04 |

## Texto para el correo de entrega (lo copia Dani; este cambio no lo envía)

> **Asunto:** Entrega de la prueba técnica: mesa de soporte con clasificación automática
>
> Hola:
>
> Adjunto la entrega.
>
> - **URL pública:** https://fusuma-rho.vercel.app (50 correos ya importados y clasificados; cinco usuarios demo, credenciales aparte).
> - **Repositorio:** https://github.com/ec-dani/fusuma. El README explica el arranque local, el modelo elegido, el prompt y el esquema, la baja confianza, las decisiones ante ambigüedades, el uso de asistentes de IA, lo que se dejó fuera y lo que se haría con más tiempo.
> - **Resultados del clasificador** (`openai/gpt-5.4-nano`): 32 de 32 casos sintéticos y 50 de 50 correos del pool.
>
> **Dos cosas que conviene saber:**
>
> 1. **Pausa de Supabase.** El proyecto usa el plan gratuito de Supabase, que lo pausa tras 7 días sin actividad. Si la URL no responde, avisadme y lo restauro desde el panel.
> 2. **Importación lenta en el plan gratuito.** Los 50 correos tardaron 12 min 18 s, no menos de 2 minutos (RNF-10), por el límite de peticiones por minuto del plan gratuito del Gateway.
>
> Un saludo.

(Si Dani quiere el correo en otra forma, el texto se ajusta; el README ya recoge los mismos datos.)
