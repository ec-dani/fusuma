# MVP_SCOPE: alcance mínimo entregable, ruta crítica y carriles en paralelo

| | |
| --- | --- |
| Estado | v1.3, 22/12/2026 (CHG-013: reparto para la entrega, DM-11). v1.2, 20/12/2026 (CHG-002: una sola ruta de worktree, `.worktrees/<id>`, y motivo completo de `npm ci` en §6.1; el paso 4 de §6.2 es CHG-002). v1.1, 19/12/2026 (CHG-001: entra al repositorio; DM-10 aceptada con la opción B; los ajustes de §4 quedan aplicados en [TASK_BREAKDOWN](TASK_BREAKDOWN.md) v1.5 y en los documentos que lista la especificación de CHG-001, que además añade T3-12 y T6-13 para lo recortado de T3-11 y T6-07, deja a T7-02 sin dependencia de T8-05, admite worktrees en `.worktrees/` y pide un cambio `harness` antes de abrir los carriles, §6.2). v1.0, 19/12/2026: **aceptado por Dani el 19/12/2026**, DM-01 a DM-09 con la propuesta de cada una |
| Fuentes | De la v1.0: enunciado `Prueba técnica Fusuma.pdf` (§4, §5, §8, §9) · [TASK_BREAKDOWN](TASK_BREAKDOWN.md) v1.3 · [IMPLEMENTATION_PLAN](IMPLEMENTATION_PLAN.md) v1.2 · [FUNCTIONAL_REQUIREMENTS](FUNCTIONAL_REQUIREMENTS.md) v1.4 · [TRACEABILITY_MATRIX](TRACEABILITY_MATRIX.md) v1.2 · [HARNESS_SPEC](HARNESS_SPEC.md) v1.2 |
| Documentos relacionados | [DEFINITION_OF_DONE](DEFINITION_OF_DONE.md) · [TEST_PLAN](TEST_PLAN.md) · [DEPLOYMENT_PLAN](DEPLOYMENT_PLAN.md) |
| Dónde vive | `docs/` del repositorio desde CHG-001 (`changes/CHG-001-mvp-scope/`). La v1.0 se escribió en la carpeta del proyecto |

Este documento dice qué tareas del backlog forman el MVP, cuáles quedan fuera y por qué, cuál es la ruta crítica y cómo repartir el trabajo entre varias sesiones de Claude Code en worktrees. Cita las tareas por id y no repite su contenido: el alcance, los criterios y las pruebas de cada una están en su ficha de TASK_BREAKDOWN.

## 0. Resumen

- **El MVP son 77 de las 85 tareas** (73 pendientes). Quedan fuera T3-04, T7-02, T7-03 y los tres opcionales T9-01 a T9-03, y se recortan T3-11 y T6-07. Lo recortado pasa a dos tareas nuevas, T3-12 y T6-13, también fuera (CHG-001); hasta entonces el backlog tenía 83.
- **Recortar apenas ahorra esfuerzo.** El backlog ya estaba ceñido a lo obligatorio: de las 52 unidades pendientes del backlog v1.4 el MVP pasa a 47 (−10 %), y 3 de esas 5 unidades son los opcionales. Del núcleo solo salen 2 unidades (−4 %).
- **El recorte por sí solo no acorta la ruta crítica** (15,5 unidades con T1-01 ya hecha). Lo que la acorta es reordenar el final: con DM-02 y DM-04 baja a **14 unidades** y 21 tareas.
- **El calendario real lo marcan las puertas, no el tamaño de las tareas.** Cada tarea es un cambio con su `APRUEBO` y su fusión, ambos de Dani, y la ruta crítica empieza con **8 cambios seguidos de base de datos** (T2-01 a T2-10, sin T2-07 ni T2-09) antes de poder crear la primera función. DM-08 solapa la preparación de cada cambio con la revisión del anterior, y DM-10 los agrupa en 4.
- **Paralelismo útil:** 3 sesiones hasta T2-10 y una 4.ª temporal durante la ráfaga de funciones e interfaz. Con 5 o más no se gana nada.
- **Tres problemas del backlog que bloquearían el trabajo en paralelo** y que conviene arreglar antes de abrir worktrees: dos dependencias ocultas de Vitest (DM-05), un fichero de prueba compartido (DM-05) y cuatro tareas de CI que el harness no deja escribir salvo como cambio `harness` (DM-06).

## 1. Qué es el MVP

**Definición:** la aplicación desplegada que cumple todo lo obligatorio del enunciado (§4 requisitos funcionales, §5 requisitos técnicos y §8 entregables). Lo del §9 es opcional y «solo cuenta si lo obligatorio está bien resuelto». El MVP es lo que se entrega si el tiempo se acaba.

Una tarea entra en el MVP si cumple al menos uno de estos criterios:

| Marca | Criterio |
| --- | --- |
| **O** | Implementa un requisito obligatorio del enunciado. |
| **H** | Es habilitadora de una tarea O según las reglas del propio proyecto: TDD obligatorio (`CLAUDE.md`), CI en verde para fusionar (DEFINITION_OF_DONE §2.5), contratos congelados (IMPLEMENTATION_PLAN §5). |
| **G** | Es una garantía barata y fuera de la ruta crítica de algo que puntúa (precisión del clasificador) o que no tiene vuelta atrás (la importación de producción). |
| **C** | Está cocida en un contrato (C-01, C-05) y quitarla obliga a reescribir más especificación de la que cuesta implementarla. |

El resto queda fuera y se ordena como trabajo posterior (§3).

### 1.1 Cobertura del enunciado

Qué tareas del MVP cumplen cada punto obligatorio. Las tareas de F8 y de pruebas transversales se omiten salvo donde son las que cumplen el punto.

| Enunciado | Punto | Tareas |
| --- | --- | --- |
| §4.1 | Los 50 correos pasan por el clasificador | T1-10, T3-06, T5-01, T5-02 |
| §4.1 | Importación lanzable y sin duplicados al repetir | T3-06, T5-03 (script), T5-04 y T6-11 (acción) |
| §4.1 | Se conserva el correo original completo | T2-04, T3-06 |
| §4.1 | En la URL, los 50 ya importados y clasificados | T8-06, T8-07 |
| §4.2 | LLM con AI SDK a partir de asunto y cuerpo | T4-01, T4-03, T4-05, T4-08 |
| §4.2 | Salida validada contra esquema; lo inválido no llega a la base de datos | T4-02, T2-04, T3-07 |
| §4.2 | Categoría, confianza y motivo guardados y visibles | T3-07, T6-06 |
| §4.2 | Fallo → «Sin clasificar» visible y reintentable | T3-07, T4-06, T5-01, T5-04, T6-07, T6-09 |
| §4.2 | El correo es un dato, no una instrucción | T4-03, T4-09, T4-13, T7-04 |
| §4.3 | Categoría → responsable en la base de datos y asignación automática | T2-03, T2-07, T3-07, T5-01 |
| §4.3 | Corregir la categoría cambia el responsable y conserva la del modelo | T2-04, T3-03, T3-11, T6-08 |
| §4.4 | Tablero solo con sus tickets, cuatro columnas | T2-06, T3-01, T3-09, T6-04 |
| §4.4 | Mover y que persista | T3-02, T3-10, T6-05 |
| §4.4 | Tarjeta y detalle con el correo y la clasificación | T6-04, T6-06 |
| §4.5 | Lista con filtros por estado, categoría y responsable | T3-09, T6-09 |
| §4.5 | Resumen por estado y responsable | T3-08, T6-10 |
| §4.5 | Alta manual que sigue el mismo camino | T3-05, T5-05, T6-12 |
| §4.5 | Corregir categoría y reintentar | T3-03, T3-11, T6-08 · T5-04, T6-07 |
| §4.6 | Cinco usuarios demo y Supabase Auth | T2-01, T2-07, T2-12, T2-13, T6-01, T6-02, T8-03 |
| §4.6 | Un responsable no ve ni mueve lo de otro | T2-06, T2-10, T2-11, T3-02 |
| §5 | Next.js con TypeScript estricto | T1-02 (hecha), T1-06 |
| §5 | Esquema como migraciones SQL | T2-01 a T2-06, T3-02, T3-03, T3-05 a T3-08, T8-02 |
| §5 | Modelo elegido y justificado | T4-05, T4-12 |
| §5 | Vercel con URL pública | T1-08, T8-04, T8-05, T8-09 |
| §5 | Secretos solo en servidor y `.env.example` | T1-01, T1-05, T2-11, T2-14, T8-04 |
| §7 | Historial `ticket_events` | T2-05 y cada función de F3 |
| §8 | Repositorio con historial legible y README completo | DP-08 (todas), T8-08 |

Del §9 entran dos opcionales sin tareas propias: la señal de baja confianza (D-02, en T3-01, T3-09 y T6-09) y las pruebas automáticas (TDD en cada tarea).

## 2. Tareas del MVP

### 2.1 Por fase

| Fase | Dentro | Fuera | Estado de partida |
| --- | --- | --- | --- |
| F1 | Las 11 | — | T1-01, T1-02, T1-09 y T1-11 hechas (PR #1 de T1-09 y T1-01 fusionados el 19/12/2026). T1-03, T1-05 y T1-10 tienen partes adelantadas en la base inicial (BI-02) |
| F2 | Las 14 | — | Sin empezar |
| F3 | 10: T3-01 a T3-03, T3-05 a T3-11 | T3-04 (DM-02), T3-12 | T3-11 recortada (§4); lo recortado pasa a T3-12 |
| F4 | Las 13 | — | Sin empezar |
| F5 | Las 5 | — | Sin empezar |
| F6 | 12: T6-01 a T6-12 | T6-13 | T6-07 recortada (§4); lo recortado pasa a T6-13 |
| F7 | T7-01, T7-04, T7-05 | T7-02, T7-03 (DM-03) | Sin empezar |
| F8 | Las 9 | — | Sin empezar |
| F9 | — | T9-01, T9-02, T9-03 | Opcionales |
| **Total** | **77** | **8** | 4 hechas, 73 pendientes |

### 2.2 Tareas que no pide el enunciado y se quedan

Las tareas de F1 a F6 no listadas aquí son de tipo O.

| Tarea | Marca | Por qué se queda |
| --- | --- | --- |
| T1-03 | H | DEFINITION_OF_DONE §2.2 exige sus reglas. Con varias sesiones en paralelo es la única guarda automática de las fronteras de ARCHITECTURE §4 (dominio sin Next, AI SDK solo en el clasificador). |
| T1-04 | H | Sin Vitest y Playwright no hay TDD ni HC-08. |
| T1-06 | H | CI es lo único que integra ramas paralelas con garantías (DEFINITION_OF_DONE §2.5). |
| T1-07 | G | Tamaño S. AT-40, la prueba de humo de la entrega, comprueba las cabeceras: quitarla obliga a cambiar AT-40. |
| T1-08 | G | Descubre los fallos de build y plataforma de Vercel el primer día (DP-01). Un rato de Dani, fuera de la ruta crítica. |
| T2-08, T2-09 | H | Sin el arnés y el job de base de datos, el aislamiento de §4.6 no tiene prueba en CI. |
| T2-14 | G | Prueba automática de §5 (secretos solo en servidor). Tamaño S. |
| T4-04 | H | El clasificador falso es lo que permite probar ingesta e interfaz sin red ni coste. |
| T4-07 | G | Tamaño S. Impide que el contenido de los correos llegue a los logs (TP-05) y es lo único para diagnosticar la importación en producción. |
| T4-09, T4-10, T4-13, T7-04 | G | La precisión es el único criterio cuantitativo de la evaluación (R-05). Holgura de 5 unidades: no alargan el calendario. Ver DM-07. |
| T4-11 | G | Tamaño S. Detecta un desajuste entre el enumerado del esquema y `categories` que haría fallar todas las clasificaciones. |
| T6-03 | H | Cada pantalla entrega su AT en E2E. |
| T7-01 | G | Puerta antes de desplegar: la suite del MVP completa y estable. |
| T7-05 | G | La importación de producción no tiene vuelta atrás en la práctica: `model_category_code` es inmutable y la importación no reclasifica lo existente (A-15). Ensayarla en local con el modelo real cuesta una tarea S. |

### 2.3 Decisiones propias del proyecto que se quedan dentro

Van más allá del enunciado, pero quitarlas cuesta más que hacerlas.

| Decisión | Requisitos | Tareas | Por qué se queda |
| --- | --- | --- | --- |
| D-02, señal «Baja confianza» (sin «Confirmar», ver DM-02) | RF-31 | T3-01, T3-09, T6-09 | Un predicado y un filtro. Responde a la pregunta obligatoria del README sobre la baja confianza y cubre el primer opcional del §9. |
| D-04, conservar el estado, modal de «Resuelto» y marca «Reasignado» | RF-33, RF-34, RF-36 | T3-02, T3-03, T6-04, T6-06, T6-08 | **C.** Están en la firma de `correct_ticket_category`, en `mark_ticket_seen` y en columnas de `tickets` (C-01, C-05). Quitarlas obliga a reescribir DATA_MODEL §3.3 y §5.1, DOMAIN_MODEL y AT-15 a AT-18. |
| D-05, el administrador mueve estados | RF-35 | T3-02, T6-07 | `move_ticket` ya lo admite; en la interfaz es el mismo selector que usa el responsable. |
| Reintentos automáticos | RF-38 | T4-06 | Tamaño S. Es lo que hace probable «0 Sin clasificar» en la URL entregada. |
| Informe de importación | RF-37 | T5-02, T6-11 | Contrato C-10. Enseña al evaluador que repetir no duplica. |
| Historial en el detalle | RF-40 | T3-09, T6-06 | Lectura simple de `ticket_events`, que ya existe por el §7. |

## 3. Fuera del MVP

| Tarea | Qué deja de hacerse | Por qué | Decisión |
| --- | --- | --- | --- |
| T3-04 | Asignar a mano un «Sin clasificar» (RF-32, D-03) y confirmar un ticket de baja confianza (RF-31, D-02) | El enunciado no lo pide. Para un «Sin clasificar» ya existe «Reintentar» (§4.5). La asignación a mano roza el «nadie elige la categoría a mano» del §3 y obliga a explicarlo en el README | DM-02 |
| T3-12 (antes parte de T3-11) | Acciones de asignar y confirmar | Sin T3-04 no hay función que llamar | DM-02 |
| T6-13 (antes parte de T6-07) | Botones «Confirmar» y «Asignar categoría»; AT-27 y la parte de confirmar de AT-28 en E2E | Ídem | DM-02 |
| T7-02 | Auditoría de SEC-01 a SEC-19 con tabla de evidencias | Lo que comprueba ya corre en cada tarea: TP-04 en CI desde T2-10, TP-10 en cada Server Action, `npm audit` desde T1-06 y el subagente `security-reviewer` en la verificación de cada cambio. Lo que añade es la tabla de evidencias | DM-03 |
| T7-03 | axe y pruebas en tres navegadores | RNF-11 y RNF-14 son inferidos, no del enunciado. La accesibilidad de teclado del kanban se queda (T6-05, AT-21) | DM-03 |
| T9-01, T9-02, T9-03 | Opcionales RF-41 a RF-43 | §9 | — |

DM-11 (§8) añade a esta lista T6-11 y T7-01. Van después de la entrega, detrás de las filas de §3.1: T6-11 primero, porque T7-01 depende de ella, y después T7-01, de la que dependen T7-02, T7-03, T9-01 y T9-02. CHG-012, un cambio de tipo `harness`, también espera a la entrega.

RF-44 (tiempo real) ya no tenía tarea.

### 3.1 Orden después del MVP

Solo cuando el MVP esté en producción (DM-01). Cada tarea sigue el flujo normal; Vercel despliega solo desde `main`, pero **las migraciones nuevas (T3-04, T9-01, T9-02) obligan a Dani a repetir `supabase db push` en producción**, como en T8-02.

| Orden | Tarea | Motivo |
| --- | --- | --- |
| 1 | T7-02 | Tamaño S. Deja la tabla de evidencias de seguridad para el README; si encuentra algo, mejor saberlo pronto. Se hace después de T8-05, como orden y no como dependencia: TASK_BREAKDOWN no admite que una tarea dependa de otra de una fase posterior (TRACEABILITY_MATRIX §1.3), así que T7-02 sigue dependiendo de T7-01. |
| 2 | T9-01 | El opcional del §9 que mejor se ve. Los datos ya existen (`model_category_code` se conserva) y no necesita T3-04. |
| 3 | T3-04, T3-12 y T6-13 (lo recortado de T3-11 y T6-07) | Cierra el ciclo de la señal de baja confianza. |
| 4 | T7-03 | Tamaño S. |
| 5 | T9-02 | Opcional del §9. |
| — | T9-03 | **Solo tiene sentido antes de T8-06.** Los 50 tickets ya importados no se reclasifican, así que después solo tendrían resumen los tickets nuevos. **Propuesta:** descartarlo si no cabe antes de la importación de producción. |

## 4. Ajustes que el MVP exige en el backlog

DM-01 a DM-10 están aceptadas. CHG-001, el cambio `docs` de §9, aplica estos ajustes y regenera TRACEABILITY_MATRIX. Su especificación (`changes/CHG-001-mvp-scope/03-spec.md`) lista además las consecuencias en otros documentos y resuelve lo que este documento dejaba abierto: dónde van las partes recortadas (T3-12, T6-13), la dependencia de T7-02 (§3.1), la comprobación con axe de DEFINITION_OF_DONE §3.4 y la ubicación de los worktrees (§6.1).

| Tarea | Ajuste | Decisión |
| --- | --- | --- |
| T3-11 | Depende de T2-11, T3-01 y T3-03 (sin T3-04). Alcance: solo corregir. | DM-02 |
| T6-07 | Depende de T5-04 y T6-06 (sin T3-11). Alcance: selector de estado y «Reintentar»; pruebas AT-10 en E2E. Tamaño estimado S. | DM-02 |
| T7-01 | Sin cambio de dependencias. «Las 40 AT automáticas» pasa a «las AT del MVP»: sin AT-27 y sin la parte de confirmar de AT-28. | DM-02 |
| T8-01 | Depende de las mismas tareas que T7-01, no de T7-01: se crea en paralelo al cierre de la suite. | DM-04 |
| T7-05 | Depende de T5-03 y T7-04 (no de T7-01). | DM-04 |
| T8-05 | Depende de T7-01, T7-05, T8-03 y T8-04 (sin T7-02 ni T7-03). | DM-03, DM-04 |
| T3-01, T1-10 | Añadir T1-04 a sus dependencias. | DM-05 |
| T4-09 | Añadir T4-03 a sus dependencias. | DM-05 |
| T1-06, T2-09, T2-14, T6-03 | Se crean con `--type harness`; un fichero de workflow por job. | DM-06 |
| T8-08 | «Qué he dejado fuera» del README lista lo de §3 con su motivo. | — |
| DEFINITION_OF_DONE §1 | «Antes de empezar una tarea» pasa a «antes de empezar la implementación»: las fases 1 a 4 se pueden preparar con las dependencias aún en revisión. | DM-08 |
| IMPLEMENTATION_PLAN §6.1 a §6.4 y TRACEABILITY_MATRIX §1.5 | Oleadas, ruta crítica y carriles remiten a §5 y §6 de este documento; §6.4 añade `package.json` como punto de choque. | DM-02 a DM-09 |
| T2-01 a T2-06, DP-08, REV-01, DEFINITION_OF_DONE §2.1 | Dos cambios agrupados en la cadena de base de datos y la excepción documentada. | DM-10 |

## 5. Ruta crítica

Unidades como en IMPLEMENTATION_PLAN §6.2: S = ½, M = 1, cotas superiores para comparar, no para fechar. Las tareas hechas (T1-01, T1-02, T1-09, T1-11) cuentan 0. Antes de cerrarse T1-01, las cifras eran ½ unidad más altas.

| Escenario | Unidades | Tareas pendientes en la ruta | Oleadas |
| --- | --- | --- | --- |
| Backlog v1.4 | 15,5 | 22 | 23 |
| MVP solo con el recorte | 15,5 | 22 | 23 |
| MVP con DM-02 y DM-04 | **14** | **21** | 22 |

Estas cifras no cuentan la espera de las puertas; DM-10 la modela.

Ruta crítica del MVP con DM-02 y DM-04 (T1-01 ya hecha):

T2-01 → T2-02 → T2-03 → T2-04 → T2-05 → T2-06 → T2-08 → T2-10 → T3-07 → T5-01 → T5-02 → T5-04 → T6-07 → T8-01 → T8-02 → T8-03 → T8-05 → T8-06 → T8-07 → T8-08 → T8-09

T5-04 → T6-11 → T8-01 es una segunda rama con holgura 0.

**Casi críticas** (holgura ≤ ½): T2-11, T2-13, T3-02, T3-08, T3-09, T3-10, T5-03, T6-03, T6-04, T6-05, T6-06, T6-08, T7-01, T8-04. Un retraso de media jornada en cualquiera alarga la entrega.

Lo que dice la ruta:

- **El carril de base de datos manda.** Son 8 cambios seguidos (T2-01 a T2-10, sin T2-07 ni T2-09) antes de que pueda existir la primera función, y no se pueden solapar (IMPLEMENTATION_PLAN §6.4). Con el harness, cada uno pasa por sus ocho fases, una puerta `APRUEBO` y una fusión de Dani: la espera entre cambios pesa más que el tamaño de las migraciones. DM-08 y DM-10 atacan esto.
- **El clasificador tiene 5 unidades de holgura.** Ahí cabe iterar el prompt. Aun así conviene adelantarlo por riesgo (IR-02), no por calendario: si AT-38 no llega, mejor saberlo en la etapa 2 que en la 4.
- **F8 son 9 pasos cortos de Dani en serie.** Las unidades (4,5) exageran: es una sesión preparada de unas horas. Depende de que Dani esté disponible, no del tamaño.
- **Las unidades no incluyen la espera de las puertas.** Con unos 73 cambios, son unos 73 `APRUEBO` y 73 fusiones de Dani; con DM-10, aceptada, unos 69.

## 6. Carriles para trabajar en paralelo

### 6.1 Reglas

1. Un cambio por worktree y una sesión de Claude Code por worktree: `node scripts/harness/cli.ts new <id> <slug> --type <tipo> --worktree .worktrees/<id>`, siempre en esa carpeta y con `main` actualizado antes (DEV_FLOW §8, HARNESS_SPEC §3.5). `.worktrees/` está ignorada en git y en ESLint, y TypeScript no recorre carpetas que empiezan por punto. Cada worktree instala sus dependencias con `npm ci`: sin `node_modules` propio, `npm run build` falla porque Turbopack no resuelve paquetes fuera de la raíz del worktree.
2. Un carril es una secuencia de tareas que hace la misma sesión, una detrás de otra. Cada tarea empieza a implementarse cuando sus dependencias están fusionadas en `main` (DEFINITION_OF_DONE §1), salvo la preparación que permite DM-08.
3. Dos carriles activos a la vez nunca editan el mismo fichero. Crear ficheros nuevos en la misma carpeta sí está permitido. Las excepciones conocidas y su regla están en §6.4.
4. Antes de fusionar, rebase sobre `main` y, si el cambio trae migraciones, `supabase db reset` (IMPLEMENTATION_PLAN §6.4).

### 6.2 Prerrequisitos antes de abrir worktrees

Todo de Dani:

1. ~~Fusionar el PR #1 (T1-09)~~. **Hecho el 19/12/2026.**
2. ~~Terminar T1-01: secret scanning, push protection, Dependabot y protección de `main`~~. **Hecho y fusionado el 19/12/2026.**
3. Fusionar CHG-001, el cambio `docs` que aplica las decisiones aceptadas (§9). Va primero porque toca TASK_BREAKDOWN, que todas las tareas actualizan al cerrarse.
4. Fusionar CHG-002, el cambio `harness` pequeño que alinea `CLAUDE.md` y las skills `dev-flow` y `sdd-workflow` con este documento: «empezar» una tarea es empezar su implementación (DM-08), los worktrees van en `.worktrees/<id>`, C-09 incluye T3-12 y `next` no propone tareas de fuera del MVP. Sin él, las sesiones siguen las skills y no preparan una tarea con dependencias en PR, que es lo que DM-08 ahorra (DA-7 de CHG-001).
5. Puede arrancar ya, sin bloquear a nadie: T4-12 (modelo, acceso a AI Gateway y límite de gasto) y T1-08 (proyecto Vercel con el esqueleto).

### 6.3 Carriles

| Carril | Sesión | Tareas, en orden | Área de ficheros que escribe | Cuándo |
| --- | --- | --- | --- | --- |
| **L1. Crítico: base de datos e ingesta** | Permanente | {T2-01, T2-02, T2-03} → {T2-04, T2-05, T2-06} → T2-08 → T2-10 → T3-07 → T5-01 → T5-02 → T5-04 → T6-07 → T7-01. Cada grupo entre llaves es un solo cambio (DM-10) | `supabase/config.toml` y sus migraciones; `tests/db/` (arnés C-02 y pruebas de esquema); `src/server/tickets/`; su fichero de `src/server/actions/`; el hueco de acciones del detalle (T6-07) | Desde el principio. Es la ruta crítica: nunca debe esperar trabajo de otro carril |
| **L2. Clasificador, SQL de sistema y administración** | Permanente | T3-01 → T4-01 → T4-02 → T4-06 → T4-04 → T4-03 → T4-05 → T4-07 → T4-08 → T4-10 → T4-13 → T7-04 → T3-06 → T3-08 → T3-09 → T4-11 → T5-03 → T7-05 → T6-09 → T6-10 → T6-11 | `src/domain/` (solo T3-01, después congelado); `src/server/classifier/`; `tests/unit/` del dominio y del clasificador; `tests/fixtures/pool-expected.json`; `scripts/eval-classifier.ts` y `scripts/import-emails.ts`; migraciones de T3-06 y T3-08; consultas de lectura; `src/app/admin/` | Desde que T1-04 está en `main` |
| **L3. Plataforma, sesión y tablero** | Permanente | T1-04 → T1-05 → T1-10 → T1-03 → T1-06 → T1-07 → T2-07 → T4-09 → T2-09 → T2-11 → T2-13 → T2-12 → T6-03 → T6-01 → T2-14 → T3-10 → T6-04 → T6-05 → T6-02 | `package.json`, configuración de ESLint, Prettier, Vitest y Playwright, `next.config.ts`, `.env.example`; módulo de configuración; esquema del pool; `.github/workflows/` de la aplicación; `scripts/seed.ts`; `tests/fixtures/classifier-cases.json`; `src/server/supabase/`; `src/proxy.ts`; acciones de sesión y de mover; soporte E2E; layout, `/login` y `/board` | Desde el principio. T1-04 lo primero: desbloquea L2 |
| **L4. Funciones de usuario, detalle y alta** | Temporal | T3-02 → T3-03 → T3-05 → T3-11 → T5-05 → T6-06 → T6-08 → T6-12 | Migraciones de T3-02, T3-03 y T3-05; sus ficheros de `src/server/actions/`; `src/app/tickets/[id]/` salvo el hueco de T6-07; `src/app/admin/tickets/new/` | Desde que T2-10 está en `main` hasta acabar la interfaz |
| **Dani** | Sin worktree | T1-01, T4-12, T1-08, revisión de etiquetas de T4-09 (DP-14), puertas y fusiones de todos los carriles; F8: T8-01 → T8-04 → T8-02 → T8-03 → T8-05 → T8-06 → T8-07 → T8-08 → T8-09 | Cuentas de GitHub, Vercel, AI Gateway y Supabase; `vercel.json` (T8-04) y README final (T8-08) con un agente | Todo el proyecto |

Por qué este reparto:

- **L1 lleva la ruta crítica entera**, desde la primera migración hasta T6-07, para que no haya traspasos entre sesiones en el camino que fija la fecha.
- **L2 tiene holgura**, así que en la ráfaga recoge las funciones de sistema y las lecturas (T3-06, T3-08, T3-09) que necesitan L1 y la interfaz, y después la vista de administración.
- **L3 hace primero lo que desbloquea a otros** (T1-04, T1-05, T1-10) y aprovecha la espera hasta T2-08 para T2-07 y T4-09.
- **L4 solo existe durante la ráfaga.** Antes de T2-10 no hay trabajo que no pise a L1.

### 6.4 Etapas

Qué hace cada carril en cada etapa. Una etapa empieza con su hito de entrada fusionado en `main`.

| Etapa | Hito de entrada | L1 | L2 | L3 | L4 | Dani |
| --- | --- | --- | --- | --- | --- | --- |
| 0. Arranque | — | — | — | — | — | Prerrequisitos de §6.2 |
| 1. Cimientos | §6.2 hecho | T2-01 a T2-06, en dos cambios (DM-10) | T3-01 → T4-01 → T4-02 → T4-06 → T4-04 → T4-03 → T4-05 | T1-04 → T1-05 → T1-10 → T1-03 → T1-06 → T1-07 → T2-07 → T4-09 | — | T4-12, T1-08, revisión de T4-09 |
| 2. Arneses y sesión | T2-06 | T2-08 → T2-10 | T4-07 → T4-08 → T4-10 → T4-13 → T7-04 | T2-09 → T2-11 → T2-13 → T2-12 | — | Puertas |
| 3. Ráfaga | T2-10 | T3-07 → T5-01 → T5-02 → T5-04 | T3-06 → T3-08 → T3-09 → T4-11 → T5-03 → T7-05 | T6-03 → T6-01 → T2-14 → T3-10 | T3-02 → T3-03 → T3-05 → T3-11 → T5-05 | Puertas |
| 4. Interfaz | T3-09, T6-01, T6-03 | T6-07 | T6-09 → T6-10 → T6-11 | T6-04 → T6-05 → T6-02 | T6-06 → T6-08 → T6-12 | Puertas |
| 5. Cierre y preparación | Todas las dependencias de T7-01 | T7-01 | — | — | — | T8-01 → T8-04 → T8-02 → T8-03, en paralelo a T7-01 (DM-04) |
| 6. Producción | T7-01, T7-05, T8-03, T8-04 | — | — | — | — | T8-05 → T8-06 → T8-07 → T8-08 → T8-09 |

Simulación de este reparto con las dependencias del MVP: con 4 sesiones en la ráfaga, todas las funcionalidades quedan fusionadas en unas 13 unidades y la entrega en unas 17,5 (F8 en serie de Dani). Con 3 sesiones, unas 2 unidades más. Con 5 o más, no baja de la ruta crítica (14). Dentro de una etapa el orden puede variar; lo que no cambia es que L1 vaya siempre primero en las puertas de Dani.

### 6.5 Puntos de choque entre carriles

| Fichero | Tareas | Regla |
| --- | --- | --- |
| `package.json` (`scripts`) | T1-03, T1-04, T2-07 (L3); T4-10, T5-03 (L2) | Una línea por tarea. El conflicto al rebasar es trivial: se conservan las dos líneas. T1-03 y T1-04 van en el mismo carril. IMPLEMENTATION_PLAN §6.4 lo recoge desde CHG-001. |
| `README.md` | T2-01, T2-07, T4-03, T4-12, T4-13, T5-03, T7-04, T8-08 | Zona de registro: el harness solo deja escribirlo en specification, planning o completion. Cada tarea edita solo su sección del esqueleto de PRODUCT_SPEC §10; el conflicto se resuelve al rebasar. |
| `docs/TASK_BREAKDOWN.md`, `docs/TRACEABILITY_MATRIX.md` | Todas, al cerrarse | Cada cambio marca solo su tarea; líneas distintas, git las suele fusionar solo. |
| `changes/INDEX.md` | Todas | Lo escribe el CLI; si choca, `node scripts/harness/cli.ts index`. |
| `.github/workflows/` | T1-06, T2-09, T2-14, T6-03 | Todas en L3, un fichero por job y con `--type harness` (DM-06). |
| Prueba TP-13 | T4-03 (L2), T4-09 (L3) | T4-09 empieza cuando T4-03 está fusionada (DM-05). |
| `supabase/migrations/` | L1, L2 y L4 en la ráfaga | Siempre un fichero nuevo; nunca se edita uno fusionado (DP-02). Las funciones de F3 son independientes entre sí. |
| Arnés DB (C-02) y soporte E2E (T6-03) | Toda prueba DB y E2E | Congelados. Ampliarlos es una tarea pequeña previa, no un cambio dentro de otra (IMPLEMENTATION_PLAN §6.4). |
| Página de detalle | T6-06, T6-08 (L4); T6-07 (L1) | T6-06 deja un hueco de componente por tarea; T6-07 y T6-08 escriben ficheros distintos. |
| Página `/admin` | T6-09, T6-10, T6-11 | Las tres en L2, en serie. |
| `src/server/actions/` | T2-13, T3-10, T3-11, T5-04, T5-05 | Un fichero por tarea. |

## 7. Riesgos propios del MVP

Complementan IR-01 a IR-16 de IMPLEMENTATION_PLAN §7.

| Id | Riesgo | Mitigación |
| --- | --- | --- |
| MR-01 | Dani es el cuello de botella: con 4 sesiones puede tener hasta 4 puertas y 4 PR abiertos a la vez. | Prioridad fija a L1 en las puertas; DM-08 para que cada sesión llegue a la puerta con el plan ya hecho; DM-10 quita 4 puertas de la cadena de base de datos; no abrir L4 hasta T2-10. |
| MR-02 | Abrir worktrees antes de arreglar DM-05 y DM-06 hace que T3-01, T1-10 o las tareas de CI se bloqueen a mitad; y antes de alinear `CLAUDE.md` y las skills con DM-08, las sesiones no preparan tareas con dependencias en PR. | Cambio `docs` de §9 y cambio `harness` de §6.2 antes de la etapa 1. |
| MR-03 | Un post-MVP con migraciones se fusiona y Vercel despliega código que espera un esquema que producción aún no tiene. | Dani aplica `supabase db push` antes de fusionar ese PR (§3.1). |
| MR-04 | Recortar T3-04 deja tickets correctos marcados como «Baja confianza» para siempre si nadie los corrige. | Asumido en el MVP y explicado en el README; T3-04 es la 3.ª tarea post-MVP. |

## 8. Decisiones

**DM-01 a DM-09: aceptadas por Dani el 19/12/2026 con la propuesta de cada una. DM-10: aceptada por Dani el 19/12/2026 con la opción B.** Las alternativas se conservan como registro.

> **DM-01. Qué es el MVP y cuándo se despliega.** El MVP es lo obligatorio del enunciado, desplegado. F8 se hace al cerrar el MVP y lo de §3 va después, sobre una entrega ya válida. El plan actual deja F9 «después de H7, solo si el resto está terminado» sin decir si antes o después de producción. **Propuesta:** producción antes que cualquier opcional, salvo T9-03, que o va antes de T8-06 o no va. **Alternativa:** hacer los opcionales antes de F8, con el riesgo de llegar tarde a lo obligatorio.

> **DM-02. Sacar T3-04 y recortar T3-11 y T6-07.** Deja fuera la asignación manual de un «Sin clasificar» (D-03) y el «Confirmar» de un ticket de baja confianza (D-02). Revierte en parte dos decisiones que aceptaste el 19/12. Ahorra 1 unidad, una puerta y la explicación en el README de por qué la asignación manual no contradice el §3. La señal de baja confianza se mantiene, pero solo desaparece al corregir (MR-04). Con el recorte, T6-07 pasa a tamaño S, que es media unidad de la unidad y media que se acorta la ruta crítica. **Propuesta:** fuera, como 3.ª tarea post-MVP. **Alternativa:** mantener solo «Confirmar» (función, acción y botón) y sacar solo la asignación manual.

> **DM-03. T7-02 y T7-03 fuera y sin bloquear el despliegue.** T8-05 deja de depender de ellas. La seguridad no se pierde: sus comprobaciones automáticas ya corren en cada tarea y el subagente `security-reviewer` revisa cada cambio. Se pierde la tabla de evidencias (T7-02) y las pruebas con axe y en tres navegadores (T7-03). **Propuesta:** fuera; T7-02 es la primera tarea post-MVP. **Alternativa:** mantener T7-02 como puerta del despliegue (+½ unidad en la ruta crítica).

> **DM-04. Solapar el cierre de la suite con la preparación de producción.** T8-01 pasa a depender de las mismas tareas que T7-01 (no de T7-01), T7-05 de T5-03 y T7-04, y T8-05 sigue esperando a T7-01. Crear el proyecto Supabase un día antes no cambia en la práctica la exposición a la pausa por inactividad (R-01), y la ruta crítica baja 1 unidad. **Propuesta:** aceptarlo. **Alternativa:** mantener T7-01 → T8-01 (15,5 unidades sin DM-02, 15 con ella; cifras con T1-01 ya hecha).

> **DM-05. Dependencias ocultas.** T3-01 y T1-10 dependen solo de T1-02, pero sus pruebas (TP-11 y TP-07) necesitan Vitest, que llega con T1-04: con TDD obligatorio y HC-08, no pueden cerrarse antes. T4-03 y T4-09 escriben la misma prueba TP-13 y están en la misma oleada. **Propuesta:** añadir T1-04 a T3-01 y T1-10, y T4-03 a T4-09. No cambia la ruta crítica (el clasificador conserva 5 unidades de holgura). **Alternativa:** dejar el backlog igual y tratarlo solo como orden de los carriles, con el riesgo de que otra sesión arranque T3-01 o T4-09 antes de tiempo.

> **DM-06. Las tareas de CI y el harness.** T1-06, T2-09, T2-14 y T6-03 tienen que escribir en `.github/workflows/`, y el harness clasifica esa carpeta como zona harness: solo un cambio de tipo `harness` la puede tocar (HR-09, `zones.ts`). Creadas como `feature` o `chore`, los hooks las bloquearían a mitad de implementación. **Propuesta:** crearlas con `--type harness` (el harness no cambia), todas en L3 y con un fichero de workflow por job, como ya hace `harness.yml`. **Alternativa:** un cambio `harness` previo que pase los workflows de la aplicación (`ci*.yml`) a la zona de configuración; es más limpio a largo plazo, pero añade un cambio delante de T1-06.

> **DM-07. Mantener el conjunto sintético en el MVP.** T4-09, la parte sintética de T4-10 y T4-13 suman unas 2 unidades y no lo pide el enunciado. Sin ellas, el prompt se ajustaría midiendo directamente con el pool: sobreajuste a mi etiquetado (R-06, IR-03), que no tiene por qué coincidir con la referencia de Fusuma, y sin evidencia de las 3 inyecciones de AT-38. **Propuesta:** mantenerlo; está fuera de la ruta crítica. **Alternativa:** sacar T4-09 y T4-13, dejar T4-10 solo con `--set pool` y hacer T7-04 depender de T4-08 y T4-12.

> **DM-08. Preparar en paralelo, implementar en serie.** En una cadena (L1 sobre todo), la sesión puede llevar el siguiente cambio por discovery, impact, specification y planning, e incluso pedir el `APRUEBO`, mientras el anterior está en verificación o en PR. Solo empieza a implementar cuando el anterior está fusionado y su rama se ha rebasado sobre `main`. Si el rebase cambia algo en lo que se apoyaba el plan, `reopen`. IMPLEMENTATION_PLAN §5 ya permite «preparar su trabajo leyendo la especificación», pero DEFINITION_OF_DONE §1 dice «antes de empezar una tarea, dependencias fusionadas». **Propuesta:** aceptarlo y aclarar DEFINITION_OF_DONE §1: «empezar» es empezar la implementación. Es lo que más acorta el calendario real del carril de base de datos. **Alternativa:** una tarea cada vez por carril, de principio a fin.

> **DM-09. Cuántas sesiones a la vez.** **Propuesta:** 3 permanentes (L1, L2 y L3) y una 4.ª (L4) solo desde T2-10 hasta acabar la interfaz. Con 3 sesiones la entrega se retrasa unas 2 unidades; con 5 o más no se gana nada y sube tu carga de puertas (MR-01). **Alternativa:** 3 sesiones todo el tiempo, repartiendo L4 entre L2 y L3, si prefieres menos puertas abiertas a la vez.

> **DM-10. Agrupar los cambios de la cadena de base de datos.** *Aceptada por Dani el 19/12/2026 con la opción B; la planteó el coordinador del proyecto.* Hoy la cadena son 8 cambios seguidos, cada uno con su puerta y su fusión. Para compararlo, añadí a cada cambio pendiente del proyecto una espera *g*, en unidades: desde que su trabajo está listo hasta que está en `main`. Ruta crítica del MVP resultante, con DM-02 y DM-04:
>
> | Opción | Cambios en la cadena | g = 0 | g = ¼ | g = ½ | g = 1 |
> | --- | --- | --- | --- | --- | --- |
> | Actual: un cambio por tarea | 8 | 14 | 18,25 | 22,5 | 31 |
> | A: {T2-01, T2-02, T2-03} · {T2-04, T2-05, T2-06} · {T2-08, T2-10} | 3 | 14,5 | 17,5 | 20,5 | 26,5 |
> | **B: {T2-01, T2-02, T2-03} · {T2-04, T2-05, T2-06} · T2-08 · T2-10** | **4** | **14** | **17,25** | **20,5** | **27** |
> | C: {T2-01, T2-02, T2-03} · {T2-04, T2-05} · T2-06 · T2-08 · T2-10 | 5 | 14 | 17,5 | 21 | 28 |
>
> **Por qué B.** Agrupa solo la traducción mecánica de DATA_MODEL a migraciones (tipos y tablas), que no se puede paralelizar y que de todos modos no tiene pruebas propias hasta T2-10 (DEFINITION_OF_DONE §4.1). Deja solos T2-08, que crea el contrato C-02 que usan todas las pruebas DB y E2E, y T2-10, las pruebas de aislamiento del §4.6, que merecen su propia revisión. A ahorra una puerta más, pero retiene el arnés (T2-08) hasta acabar T2-10 y con él T2-09, T2-11 y T4-11 (T2-11 solo tiene ½ unidad de holgura): con esperas cortas sale peor que B, y con esperas largas casi igual.
>
> **Cómo encaja en el harness sin cambiarlo.** El cambio toma el id de la primera tarea del grupo (`new T2-01 …`, `new T2-04 …`) y su plan tiene una tarea P por cada tarea del backlog, con su TDD. Los commits y el PR citan solo ese id, porque HC-12 exige el de la rama; las demás tareas se citan en el cuerpo. En completion, TASK_BREAKDOWN marca las tareas absorbidas con «**Estado:** hecha en el cambio T2-01», que es lo que el índice cuenta como hecha (igual que T1-02). DP-02 no cambia: una migración por tarea, también dentro del grupo.
>
> **Qué rompe.** DP-08 (un PR por tarea), REV-01 (un commit por tarea) y DEFINITION_OF_DONE §2.1 («no incluye trabajo de otra tarea») pasan a admitir esta excepción, documentada. El segundo grupo pesa 2,5 unidades, por encima del tamaño máximo M del backlog: es un PR más grande de revisar.
>
> **Propuesta:** B, solo en la cadena de base de datos, aplicada en el mismo cambio `docs` de §9. Con esperas de media jornada ahorra unas 2 unidades de calendario y 4 puertas. **Alternativas:** C si prefieres revisar la RLS (T2-06) en un PR propio; o mantener los 8 cambios.

> **DM-11. Reparto para la entrega.** *Aceptada por dani el 22/12/2026 en el hilo del proyecto (CHG-013).* Queda poco tiempo y se recorta lo que el enunciado no exige. Donde §0 a §6 digan otra cosa, manda esta tabla; las cifras de tareas, oleadas y ruta crítica de §0 y §5 y los carriles de §6 quedan como registro de la planificación y no se recalculan.
>
> | Asunto | Queda así |
> | --- | --- |
> | T6-11, importación desde `/admin` | Fuera del MVP. El enunciado admite un script (§4.1), que es T5-03. En pausa, con P1 y P2 hechas en la rama `t6-11-importacion-admin`, sin fusionar |
> | T6-05, mover tarjetas | Solo el menú «Mover a…», sin arrastre |
> | T6-07, acciones del detalle | Solo «Reintentar»; el selector de estado del detalle queda fuera |
> | T6-10, T6-12 y «Reintentar» | Dentro: los pide el enunciado (§4.5 y §4.2) |
> | T7-01, cierre de la suite | Fuera del MVP. La sustituye una ejecución de CI en verde sobre `main` antes de desplegar |
> | T7-04 y T7-05 | Un solo cambio (`T7-04`) y una sola ejecución con el modelo real |
> | T8-06, importación en producción | Por terminal (T5-03), no desde `/admin`. Antes se hace T5-06 |
> | T5-06, nueva | El script de importación no guarda clasificaciones falsas en una base que no sea local |
> | T8-01 y T8-05 | Dejan de depender de T7-01 y de T6-11 |
> | CHG-012 (harness) | Después de la entrega |
>
> Con esto, el MVP son 76 de 86 tareas: a las ocho de fuera se suman T6-11 y T7-01, y entra T5-06.

## 9. Siguientes pasos

1. ~~Dani revisa DM-01 a DM-10~~. **Aceptadas el 19/12/2026**, DM-10 con la opción B.
2. CHG-001, de tipo `docs`, lleva este documento al repositorio y aplica los ajustes de §4, DM-10 incluida, con TRACEABILITY_MATRIX regenerada. Va antes de abrir worktrees (§6.2).
3. ~~Prerrequisitos 1 y 2 de §6.2~~. **Hechos.** T4-12 y T1-08 (Dani) pueden empezar ya.
4. Con el cambio `harness` del paso 4 de §6.2 fusionado, abrir L1 y L3. L2 abre en cuanto T1-04 está en `main`; con DM-08, su sesión puede preparar T3-01 mientras tanto.
