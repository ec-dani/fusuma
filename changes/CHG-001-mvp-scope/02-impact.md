# Impact analysis · CHG-001 · Alcance del MVP y ajustes del backlog

> Fase 2. Qué toca el cambio, con ids y secciones concretas. Cada dimensión se responde o se marca «No aplica: <motivo>».

Leído para este análisis: `MVP_SCOPE.md` v1.0 completo (carpeta del proyecto); TASK_BREAKDOWN v1.4 §1, §2 y las fichas de T1-06, T1-10, T2-01 a T2-10, T2-14, T3-01, T3-04, T3-11, T4-03, T4-09, T6-03, T6-07, T7-01 a T7-05, T8-01 a T8-09 y T9-01 a T9-03; IMPLEMENTATION_PLAN v1.2 §3 a §6 y DP-08; DEFINITION_OF_DONE v1.1 completo; TEST_PLAN v1.4 §3.1, §3.2, §4 a §6 y §10; TRACEABILITY_MATRIX v1.3 completo; DEPLOYMENT_PLAN v1.2 §7; ACCEPTANCE_TESTS v1.4 AT-10, AT-27, AT-28 y §10; FUNCTIONAL_REQUIREMENTS RF-25, RF-31 y RF-32; PRODUCT_SPEC §5; HARNESS_SPEC v1.2 §3.4, §3.5 y §11; DEV_FLOW v1.1 §8; `scripts/harness/lib/zones.ts`, `catalog.ts` y `hooks.ts` (qué puede tocar un cambio `docs` y cómo se aprueba).

Las cifras del grafo de tareas se recalcularon con un script de un solo uso sobre la tabla de TASK_BREAKDOWN §2 (fuera del repositorio): con los ajustes, 85 tareas, 156 dependencias, sin ciclos ni dependencias redundantes, 22 oleadas para las tareas del MVP y ruta crítica del MVP de 14 unidades y 21 tareas pendientes, que coinciden con `MVP_SCOPE` §5.

## Requisitos

- **Ningún requisito cambia de texto.** RF-01 a RF-44, RNF-01 a RNF-14, RN e INV quedan igual. El cambio decide el orden de entrega, no el producto.
- **RF-31 (señal de baja confianza) y RF-32 (asignación manual):** la parte de confirmar de RF-31 y todo RF-32 pasan a después del MVP (DM-02). La señal de RF-31 se mantiene en el MVP (T3-01, T3-09, T6-09) y solo desaparece al corregir (MR-04). AT-27 y la parte de confirmar de AT-28 quedan sin ejecutar en la entrega.
- **RNF-11 y RNF-14:** sus pruebas automáticas TP-08 (axe) y TP-09 (tres navegadores) son de T7-03, fuera del MVP (DM-03). La accesibilidad de teclado del tablero sigue en el MVP (T6-05, AT-21). Afecta a DEFINITION_OF_DONE §3.4, que exige axe en cada pantalla (pregunta abierta 3 de discovery).
- **RNF-07 (commits legibles):** REV-01 dice «un commit por tarea con su id». Con DM-10, los cambios agrupados T2-01 y T2-04 dejan un commit en `main` por grupo; la excepción se documenta en REV-01.

## Arquitectura

- No cambia ninguna decisión AD ni la estructura de ARCHITECTURE §4.
- Las Server Actions de asignar y confirmar (ARCHITECTURE §5.4 solo describe la de corregir) dejan de estar en T3-11. Quien las haga después del MVP crea esa parte de C-09 (pregunta abierta 1 de discovery).
- La regla de un fichero de acciones por tarea (IMPLEMENTATION_PLAN §6.4) no cambia.

## Modelo de datos

No aplica: ninguna tabla, función, vista, política ni migración cambia. DATA_MODEL §5.1 sigue definiendo `assign_ticket_category` y `confirm_ticket_classification`, que crea T3-04 después del MVP. DM-10 agrupa la entrega de T2-01 a T2-06 en dos cambios, pero DP-02 se mantiene: una migración por tarea, también dentro de un grupo. DEFINITION_OF_DONE §4.1 (T2-04 a T2-06 sin pruebas propias hasta T2-10) sigue valiendo dentro del grupo T2-04.

## Seguridad

- Ningún control SEC cambia de texto ni de criticidad (SECURITY_SPEC §10).
- **T7-02 sale del MVP (DM-03).** Sus comprobaciones siguen cubiertas en la entrega: TP-04 en CI desde T2-10, TP-10 en cada Server Action (T2-11, T3-10, T3-11, T5-04, T5-05), TP-14 desde T1-06 y el subagente `security-reviewer` en cada cambio que lo exija. Los 11 controles críticos SEC-01 a SEC-11 conservan al menos una tarea del MVP y una prueba; lo comprueba la matriz regenerada. Se pierde la tabla de evidencias de T7-02 hasta después del MVP.
- **DM-06:** T1-06, T2-09, T2-14 y T6-03 se crean como cambios `harness`, que exigen además la suite del harness (TP-19). No debilita ninguna guarda: el harness no cambia.
- El cambio no toca `supabase/**`, la sesión, Server Actions, la clave secreta ni el clasificador. Aun así, el harness fijó `security_review: required` al pasar a specification, porque este análisis cita controles SEC críticos (SEC-06, por T3-12). La verificación pasa por `security-reviewer`, con el alcance de comprobar que ningún control pierde tarea y prueba en el MVP.
- Ignorar `.worktrees/` en git reduce un riesgo: que un `git add` en la copia principal meta otro worktree en un commit.

## Clasificador IA

No aplica al contrato, al prompt, al esquema, al modelo, a los reintentos ni a los logs (AI_SPECIFICATION sin cambios). Solo cambia el orden de dos tareas de evaluación: T4-09 pasa a depender de T4-03 porque ambas escriben TP-13 (DM-05), y T7-05 deja de esperar a T7-01 y espera a T5-03 y T7-04 (DM-04). DM-07 mantiene en el MVP el conjunto sintético (T4-09, T4-10, T4-13) y T7-04.

## Funcionalidades afectadas

- **Hoy:** ninguna. No hay código de aplicación más allá del esqueleto, así que no se rompe ninguna prueba existente; las suites del harness (TP-19) no leen los documentos que cambian salvo TASK_BREAKDOWN (`new` toma el título de la ficha y `index` cuenta las tareas hechas).
- **En la entrega (MVP):** el detalle del ticket no tendrá «Confirmar» ni «Asignar categoría» (T6-07 recortada). Un ticket «Sin clasificar» se resuelve con «Reintentar» (RF-25, AT-10). Un ticket con baja confianza correcto sigue señalado hasta que alguien lo corrige (MR-04).
- **Índice del harness:** `changes/INDEX.md` cuenta las tareas por fase desde TASK_BREAKDOWN; si se añaden tareas, cambian los totales de F3 y F6.
- **Comando `new`:** toma el título de la ficha. Las fichas renombradas (T3-11, T6-07) darán su título nuevo a sus cambios.

## Dependencias y contratos

- **Tareas que deben estar fusionadas:** T1-09 (harness) y T1-01 (salvaguardas), las dos en `main` (PR #1 y #2). No hay ninguna otra condición.
- **Cambios en curso:** ninguno en `changes/INDEX.md` de `main`. Este cambio va antes de abrir los worktrees de los carriles (`MVP_SCOPE` §6.2). Si otro cambio se abre antes y toca TASK_BREAKDOWN, el conflicto se resuelve al rebasar, línea a línea (`MVP_SCOPE` §6.5).
- **Contratos:** no se usa ni se cambia ningún contrato congelado (ninguno lo está aún salvo los de T1-02). C-09 (firmas de las Server Actions) pierde de T3-11 las de asignar y confirmar; la tarea que las cree después del MVP las añade a C-09 (IMPLEMENTATION_PLAN §5). `CLAUDE.md` repite la tabla de contratos y la ruta de ejemplo de los worktrees; es zona harness y se anota como trabajo nuevo si hay que cambiarla.
- **Dependencias del backlog que cambian** (`MVP_SCOPE` §4): T1-10 y T3-01 pasan a T1-04 (T1-02 queda implícita a través de T1-04 y se quita, porque TASK_BREAKDOWN §1 solo lista dependencias directas); T4-09 pasa a T4-03 (T1-04 queda implícita a través de T4-03 → T1-10 → T1-04); T3-11, T6-07, T7-05, T8-01 y T8-05 según `MVP_SCOPE` §4. Ninguna crea un ciclo.
- **Regla de fases:** `MVP_SCOPE` §3.1 dice que T7-02 «pasa a depender de T8-05». TRACEABILITY_MATRIX §1.3 exige que ninguna tarea dependa de otra de una fase posterior, y T8-05 es de F8. Es una contradicción entre el documento aceptado y una regla del backlog (pregunta abierta 2 de discovery).

## Riesgos

| Riesgo | Aplica | Mitigación en este cambio |
| --- | --- | --- |
| IR-01 | Sesiones trabajando sobre un backlog que cambia. | Este cambio va antes de abrir worktrees (`MVP_SCOPE` §6.2, MR-02). |
| IR-04 | Conflictos con varias ramas abiertas. | `MVP_SCOPE` §6.5 añade `package.json` (`scripts`), README, TASK_BREAKDOWN y TRACEABILITY_MATRIX a los puntos de choque de IMPLEMENTATION_PLAN §6.4. |
| MR-01 a MR-04 | Riesgos propios del MVP. | Entran al repositorio con `MVP_SCOPE` §7. |
| Nuevo: cifras a mano | TRACEABILITY_MATRIX §1 y IMPLEMENTATION_PLAN §6 contienen cifras (dependencias, oleadas, unidades) que, escritas a mano, se desincronizan. | Se recalculan con un script sobre TASK_BREAKDOWN §2 y la salida literal queda como evidencia en `07-verification.md`. |
| Nuevo: diff grande de documentación | Muchas filas tocadas en seis documentos; una revisión superficial deja pasar incoherencias. | Revisión de `spec-reviewer` antes de la puerta y de `code-reviewer` en la verificación, con la lista de ajustes de `MVP_SCOPE` §4 como guía. |
| Nuevo: canal de aprobación | El harness solo reconoce `APRUEBO CHG-001` si es el mensaje entero de la sesión (`APPROVE_RE`); los mensajes del hilo pueden llegar envueltos y no registrarse. | Si no se registra, Dani aprueba desde su terminal con `approve` en el worktree (DEV_FLOW §5). Se explica en el resumen de la puerta. |
| Nuevo: worktrees dentro del repositorio | En la copia principal, ESLint recorre `.worktrees/` (solo ignora `node_modules/` y `.git/`) y un `git add` lo incluiría. `tsc` no: el `**` de TypeScript no entra en carpetas que empiezan por punto. Un worktree anidado sin `node_modules` propio usa el de la copia principal. | Ignorar `.worktrees/` en `.gitignore` y `eslint.config.mjs`, y `npm ci` en cada worktree (pregunta abierta 4 de discovery; DD-5 y DA-4 de 03-spec.md). |

## Skills aplicadas

- `dev-flow`: fases, qué se confirma antes de la aprobación y cómo se presenta la puerta. Llevó a separar el ajuste de `.gitignore` como tarea del plan, porque es zona de configuración y solo se escribe en implementation.
- `sdd-workflow`: localizar cada id en su documento de definición, no copiar especificaciones, subir la versión de cada documento tocado y no renumerar ids. Llevó a proponer ids nuevos en lugar de reutilizar o vaciar fichas, y a regenerar la matriz.
- `supabase-security` y `ai-classification`: no aplican, porque no se toca ni el esquema ni el clasificador. Se comprobó que DM-10 no cambia DP-02 ni DEFINITION_OF_DONE §4.1.
