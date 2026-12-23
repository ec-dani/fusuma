# DEFINITION_OF_DONE: condiciones para cerrar una tarea

| | |
| --- | --- |
| Estado | Borrador v1.6, 23/12/2026 (CHG-013: DM-11, el MVP son 76 tareas). v1.5, 22/12/2026 (CHG-010: §2.5, la suite completa de DB es del job `db` de la CI). v1.4, 21/12/2026 (CHG-009: §2.5, «CI en verde» condiciona dar por verificado). v1.3, 20/12/2026 (CHG-004: §1, el rebase no reabre; §2.1, la versión de un documento compartido la sube la consolidación, no cada tarea). v1.2, 19/12/2026 (CHG-001, alcance del MVP: la condición de inicio es de la implementación, DM-08; excepción de los cambios agrupados, DM-10; T3-12 y T6-13; axe fuera del MVP, DM-03; entrega del MVP). v1.1: decisiones de planificación cerradas |
| Fuentes | [FUNCTIONAL_REQUIREMENTS](FUNCTIONAL_REQUIREMENTS.md) (RNF) · [ARCHITECTURE](ARCHITECTURE.md) · [DATA_MODEL](DATA_MODEL.md) · [AI_SPECIFICATION](AI_SPECIFICATION.md) · [SECURITY_SPEC](SECURITY_SPEC.md) · [ACCEPTANCE_TESTS](ACCEPTANCE_TESTS.md) |
| Documentos relacionados | [IMPLEMENTATION_PLAN](IMPLEMENTATION_PLAN.md) · [MVP_SCOPE](MVP_SCOPE.md) · [TASK_BREAKDOWN](TASK_BREAKDOWN.md) · [TEST_PLAN](TEST_PLAN.md) |

Una tarea está terminada cuando cumple sus criterios de aceptación de [TASK_BREAKDOWN](TASK_BREAKDOWN.md), la lista común de la sección 2 y la lista de su tipo de la sección 3, y está fusionada en `main` con CI en verde. Si una condición no se puede cumplir, la tarea no se cierra: se parte, se bloquea o se pide una decisión a Dani. Las condiciones citan el requisito o la especificación de la que salen; no la repiten.

## 1. Condición de inicio

Antes de empezar la implementación de una tarea (fase `implementation` del harness). Las fases 1 a 4, de discovery a planning, y la solicitud de aprobación se pueden preparar con las dependencias aún en verificación o en PR, leyendo su especificación ([MVP_SCOPE](MVP_SCOPE.md) DM-08):

- [ ] Todas sus dependencias están fusionadas en `main`.
- [ ] Si la rama se creó antes de fusionarse alguna dependencia, está rebasada sobre `main`. El rebase no reabre el cambio ni invalida la aprobación (HARNESS_SPEC §4.3): solo hace falta una nueva si cambian los criterios de aceptación. Si el rebase cambia algo en lo que se apoyaban el plan o la especificación, se ajustan sin `reopen`.
- [ ] Los contratos que usa están congelados ([IMPLEMENTATION_PLAN](IMPLEMENTATION_PLAN.md) §5).
- [ ] Las referencias de la tarea están leídas; si alguna contradice a otra, se resuelve primero (corrigiendo la especificación o pidiendo decisión a Dani), no durante la implementación.
- [ ] Si la afecta una decisión `DP-xx` aún abierta (a 19/12/2026, solo DP-11, la región), se sigue la propuesta de [IMPLEMENTATION_PLAN](IMPLEMENTATION_PLAN.md) §9.
- [ ] Hay una rama creada desde `main` con el id de la tarea en el nombre (`t3-04-assign-confirm`).

## 2. Lista común

Aplica a todas las tareas que cambian el repositorio.

### 2.1 Alcance

- [ ] Se cumplen todos los criterios de aceptación de la tarea en [TASK_BREAKDOWN](TASK_BREAKDOWN.md).
- [ ] No incluye trabajo de otra tarea. Lo que se descubre fuera de alcance se anota como tarea nueva, no se hace de paso. Única excepción: los dos cambios agrupados de la cadena de base de datos, `T2-01` (T2-01 a T2-03) y `T2-04` (T2-04 a T2-06), que incluyen el trabajo de sus tareas con una tarea del plan por cada una (DM-10, TASK_BREAKDOWN §1).
- [ ] Si la tarea cambia un contrato, la especificación que lo define se actualiza en el mismo PR y se lista en la §7 de la especificación del cambio. La versión de su línea `Estado` la sube la consolidación (HARNESS_SPEC §3.6) salvo en un cambio de tipo `docs` o `harness`, que la sube él.

### 2.2 Calidad del código

- [ ] TypeScript `strict` sin errores; sin `any` explícitos ni `@ts-ignore` sin comentario que lo justifique (RNF-01).
- [ ] Lint y formato en verde, incluidas las reglas de arquitectura de T1-03.
- [ ] Sin código muerto, `console.log` de depuración ni `TODO` sin tarea asociada.
- [ ] Ninguna dependencia nueva salvo en un PR propio con versión exacta y motivo (DP-15).
- [ ] Los identificadores de código y base de datos en inglés; los textos de interfaz en español (DATA_MODEL §2, RNF-12).

### 2.3 Pruebas

- [ ] Las pruebas que la tarea lista en «Pruebas» están escritas y en verde; el título de cada una empieza por su id (`AT-15 …`).
- [ ] Hay pruebas del camino de error, no solo del correcto.
- [ ] Ninguna prueba existente se ha desactivado, saltado o relajado para que la tarea pase.
- [ ] Ninguna prueba de CI llama al modelo real ni usa secretos reales ([ACCEPTANCE_TESTS](ACCEPTANCE_TESTS.md) §1).

### 2.4 Seguridad

- [ ] Ningún secreto en el código, los logs, las pruebas ni el historial; solo nombres en `.env.example` (SECURITY_SPEC §4).
- [ ] Toda entrada externa se valida con Zod y la base de datos la vuelve a restringir (SECURITY_SPEC §6, AD-10).
- [ ] Ningún log contiene asuntos, cuerpos de correo ni respuestas del modelo (RNF-13, SECURITY_SPEC §5).
- [ ] Los mensajes de error al usuario son genéricos; el detalle va al log del servidor (SECURITY_SPEC §6).

### 2.5 Integración

- [ ] PR con la plantilla: id de la tarea, resumen, referencias, pruebas añadidas y cualquier desviación de la especificación.
- [ ] CI en verde: typecheck, lint, unitarias, build, audit y, según lo que toque la tarea, DB y E2E, y en los cambios del harness los checks `harness-consistency` y `harness-ready`. Hasta que lo está, la tarea no se da por verificada ni lista para fusionar (HARNESS_SPEC §6.3). Las pruebas del harness que `verify` omite en local las ejecuta la CI. La suite completa de DB la ejecuta el job `db` de la CI, obligatorio en `main`; en local, `verify` solo ejecuta las pruebas DB relacionadas con el cambio (HARNESS_SPEC §6.2).
- [ ] Revisado por otra persona o por un segundo agente que no la implementó, con los comentarios resueltos.
- [ ] Fusión squash con título `tipo(ámbito): descripción [T?-??]` (DP-08, RNF-07). En un cambio agrupado, el id es el del cambio y el cuerpo cita las demás tareas (DM-10).
- [ ] El README se actualiza si la tarea cambia el arranque local, los scripts, las variables o una decisión que el README documenta.

## 3. Condiciones por tipo de tarea

### 3.1 Migraciones y funciones de Postgres

T2-02 a T2-06, T3-02 a T3-08, T9-01, T9-02.

- [ ] Migración nueva creada con `supabase migration new`; ninguna migración ya fusionada se edita (DP-02).
- [ ] `supabase db reset` y el seed funcionan desde cero (AT-41).
- [ ] Cada función: `SECURITY DEFINER`, `SET search_path = ''`, nombres totalmente cualificados, actor `auth.uid()`, `EXECUTE` revocado de `public` y concedido solo al rol previsto (SECURITY_SPEC §3.4). TP-04 en verde.
- [ ] Bloqueo de fila con `SELECT … FOR UPDATE` antes de comprobar precondiciones (DATA_MODEL §5).
- [ ] Cada cambio de clasificación, categoría, responsable o estado inserta exactamente un evento en la misma transacción (INV-08); las operaciones sin efecto no insertan evento.
- [ ] Ticket inexistente y ticket no visible devuelven el mismo error `ticket_not_found` (SECURITY_SPEC §3.4).
- [ ] Los códigos de error coinciden con DATA_MODEL §5.1 y con el catálogo de T3-01.

### 3.2 Server Actions

T3-10, T3-11, T3-12, T5-04, T5-05. Las acciones de inicio y cierre de sesión (T2-13) siguen solo las dos últimas condiciones.

- [ ] Primero la sesión (`requireUser` o `requireAdmin`, con `getClaims`), después la validación con Zod y después el resto (SECURITY_SPEC §2, §3.3; TP-10).
- [ ] Usan el cliente de usuario. La clave secreta solo aparece en operaciones de sistema y después de comprobar que el usuario es administrador (AD-05, SECURITY_SPEC §3.3).
- [ ] Traducen los errores de la base de datos con el catálogo de T3-01 y revalidan las rutas afectadas.

### 3.3 Servicios y clasificador

T4-01 a T4-08, T5-01, T5-02.

- [ ] Sin imports de `next/*` ni de `server-only` en `src/domain/`, `src/server/tickets/` y `src/server/classifier/` (ARCHITECTURE §4).
- [ ] Dependencias inyectadas (cliente de Supabase, clasificador, reloj) para poder probarlos sin red.
- [ ] Al clasificador solo llegan asunto y cuerpo (RF-07).

### 3.4 Interfaz

T6-01 a T6-13, T9-01.

- [ ] Textos en español; fechas en Europe/Madrid (RNF-12).
- [ ] Operable solo con teclado, con etiquetas en los campos, foco visible y contraste suficiente (RNF-11), comprobado en la verificación del cambio y anotado en `07-verification.md`.
- [ ] Sin infracciones serias ni críticas de axe en la pantalla (TP-08). Se exige desde que T7-03 esté fusionada; en el MVP no, porque T7-03 queda fuera (DM-03).
- [ ] Estados de carga, vacío y error previstos.
- [ ] Ningún HTML del usuario se interpreta; prohibido `dangerouslySetInnerHTML` (SECURITY_SPEC §6).
- [ ] Las acciones que el rol no puede usar no se muestran, sabiendo que eso no es una barrera de seguridad (SECURITY_SPEC §3.3).
- [ ] Un botón que lanza una petición queda deshabilitado mientras su propia petición está en curso.
- [ ] Su AT de nivel E2E en verde en CI.

### 3.5 Scripts

T2-07, T4-10, T5-03.

- [ ] No importan módulos con `server-only`; construyen su propio cliente de sistema (ARCHITECTURE §4).
- [ ] Idempotentes cuando escriben datos; código de salida distinto de 0 si fallan.
- [ ] Documentados en el README con su comando `npm run`.

### 3.6 Prompt, esquema o modelo

T4-03, T4-12, T4-13, T7-04, T9-03, y cualquier cambio posterior en el prompt, el esquema, el modelo o sus opciones.

- [ ] La versión del prompt sube con cualquier cambio de texto (AI_SPECIFICATION §5, §10).
- [ ] Ningún correo del pool en el prompt ni en los ejemplos (TP-13, R-06).
- [ ] AT-38 repetida con el cambio; si el cambio es posterior a T7-04, también AT-39 ([TEST_PLAN](TEST_PLAN.md) §8).
- [ ] Resultado, motivo del cambio y coste anotados en el README.

### 3.7 Despliegue y operación

T1-08, T8-01 a T8-09.

- [ ] Se siguen los pasos de [DEPLOYMENT_PLAN](DEPLOYMENT_PLAN.md) y se deja evidencia de cada verificación (`VER-xx`): captura, salida de comando o enlace.
- [ ] Ningún secreto se pega en el PR, en el hilo ni en un fichero versionado.
- [ ] Está anotado cómo deshacer el paso ([DEPLOYMENT_PLAN](DEPLOYMENT_PLAN.md) §9).

### 3.8 Decisiones de Dani

T4-12 y las `DP-xx` que se decidan.

- [ ] La decisión queda escrita con su motivo en el documento que corresponde (README, `analisis/04-decisiones.md` o la especificación afectada).
- [ ] Las tareas afectadas se actualizan si la decisión difiere de la propuesta.

## 4. Excepciones

### 4.1 Migraciones de F2

T2-04, T2-05 y T2-06, que van juntas en el cambio agrupado `T2-04` (DM-10), se cierran con `supabase db reset` en verde, sin pruebas de comportamiento propias, porque el arnés de pruebas DB (T2-08) necesita que el esquema y el seed existan. Sus pruebas las aporta T2-10, que es la tarea siguiente del mismo carril y bloquea toda la fase F3. Ninguna otra tarea puede acogerse a esta excepción.

### 4.2 Tareas sin cambios en el repositorio

T4-12, T8-01, T8-03, T8-04 y T8-09 no generan PR. Se cierran con la evidencia de la sección 3.7 o 3.8 anotada en el hilo del proyecto o en el README.

## 5. Condiciones de fase

Una fase se cierra cuando todas sus tareas del MVP están terminadas y se cumple su hito de [IMPLEMENTATION_PLAN](IMPLEMENTATION_PLAN.md) §3 (H1 a H8). La fase siguiente puede haber empezado antes por las tareas cuyas dependencias ya están en `main`: el hito marca cuándo la fase está terminada, no cuándo puede empezar la siguiente. Las tareas fuera del MVP de una fase ([MVP_SCOPE](MVP_SCOPE.md) §3) no impiden cerrarla.

## 6. Condiciones de la entrega

- [ ] Lista de [ACCEPTANCE_TESTS](ACCEPTANCE_TESTS.md) §10 completa.
- [ ] Las 76 tareas del MVP cerradas ([MVP_SCOPE](MVP_SCOPE.md) §2); las de fuera del MVP (§3), cerradas o anotadas como no hechas en el README con su motivo (T8-08).
- [ ] Ninguna `DP-xx` sin decidir que afecte a lo entregado.
- [ ] Hito H8 cumplido y comprobación del día de entrega (T8-09) hecha.
