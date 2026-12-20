# Especificación · CHG-001 · Alcance del MVP y ajustes del backlog

> Fase 3. Qué debe cumplir el cambio, de forma verificable. Cita las especificaciones de `docs/` por id; no las copies. Lo aprobado es este fichero, el plan y los documentos de §7, con sus hashes.

## 1. Objetivo

Que el repositorio tenga [MVP_SCOPE](../../docs/MVP_SCOPE.md) como fuente del alcance del MVP y que el backlog y los documentos de planificación apliquen sus decisiones aceptadas (DM-01 a DM-10, DM-10 con la opción B), de modo que varias sesiones puedan trabajar en paralelo en worktrees sin bloquearse a mitad ([01-discovery.md](01-discovery.md)). Además, que un worktree dentro del repositorio, en `.worktrees/<id>`, no afecte al checkout principal.

## 2. Requisitos

Este cambio no toca requisitos de producto (DA-5). Lo que debe cumplir son las decisiones de planificación aceptadas por Dani el 19/12/2026, definidas en MVP_SCOPE §8:

| Id | Requisito | Existente, nuevo o modificado | Dónde se define |
| --- | --- | --- | --- |
| DM-01 | El MVP es lo obligatorio del enunciado, desplegado; lo de fuera va después de producción, salvo T9-03, que va antes de T8-06 o no va. | Existente, aceptada | MVP_SCOPE §1, §3.1, §8 |
| DM-02 | T3-04 fuera del MVP; T3-11 solo corrige y T6-07 solo cambia el estado y reintenta. | Existente, aceptada | MVP_SCOPE §3, §4, §8 |
| DM-03 | T7-02 y T7-03 fuera del MVP; T8-05 no depende de ellas. | Existente, aceptada | MVP_SCOPE §3, §8 |
| DM-04 | T8-01 depende de las dependencias de T7-01; T7-05 de T5-03 y T7-04; T8-05 sigue esperando a T7-01. | Existente, aceptada | MVP_SCOPE §4, §8 |
| DM-05 | T3-01 y T1-10 dependen de T1-04; T4-09 de T4-03. | Existente, aceptada | MVP_SCOPE §4, §8 |
| DM-06 | T1-06, T2-09, T2-14 y T6-03 se crean como cambio `harness`, con un fichero de workflow por job. | Existente, aceptada | MVP_SCOPE §4, §8 |
| DM-07 | El conjunto sintético (T4-09, T4-10, T4-13) se queda en el MVP. | Existente, aceptada | MVP_SCOPE §2.2, §8 |
| DM-08 | La condición de inicio de DEFINITION_OF_DONE §1 es de la implementación; las fases 1 a 4 se preparan antes. | Existente, aceptada | MVP_SCOPE §8 |
| DM-09 | Tres carriles permanentes (L1 a L3) y uno temporal (L4). | Existente, aceptada | MVP_SCOPE §6, §8 |
| DM-10 | Opción B: T2-01 a T2-03 en un cambio y T2-04 a T2-06 en otro; T2-08 y T2-10, solos. | Existente, aceptada | MVP_SCOPE §8 |

## 3. Criterios de aceptación

REV-05 y REV-06 son revisiones nuevas que este cambio añade a TEST_PLAN §3.2 (§7). REV-05 se hace con los scripts de recuento descritos en el plan, no a ojo.

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado el repositorio tras CHG-001, cuando se abre `docs/MVP_SCOPE.md`, entonces existe con la v1.1, dice que DM-01 a DM-10 están aceptadas (DM-10 con la opción B), que CHG-001 aplica los ajustes de §4 y que T3-12 y T6-13 recogen lo recortado, y sus cifras (77 de 85 tareas, ruta crítica de 14 unidades pendientes) coinciden con las calculadas. | REV-05 | REV |
| CA-2 | Dado TASK_BREAKDOWN v1.5, cuando un script recalcula el grafo desde el índice de §2, entonces hay 85 tareas y 156 dependencias, todas a tareas que existen, ninguna a una fase posterior, sin ciclos ni dependencias redundantes, y la columna «Oleada» de cada tarea del MVP coincide con la calculada (22 oleadas); las 8 de fuera del MVP tienen «—». | REV-05 | REV |
| CA-3 | Dadas las fichas de T1-06, T1-10, T2-09, T2-14, T3-01, T3-11, T4-09, T6-03, T6-07, T7-01, T7-05, T8-01, T8-05 y T8-08, cuando se comparan con la fila de MVP_SCOPE §4 que les toca, entonces cada una tiene su ajuste (dependencias, alcance, tamaño, tipo de cambio o criterio) y la ficha coincide con su fila del índice de §2. | REV-05 | REV |
| CA-4 | Dado lo recortado de T3-11 y T6-07, cuando se busca en el backlog, entonces está en las fichas nuevas T3-12 y T6-13, fuera del MVP, con criterios, pruebas (TP-10 en T3-12; AT-27 y la parte de confirmar de AT-28 en E2E en T6-13) y «Cubre», y ninguna parte de AT-27 ni de AT-28 queda sin tarea en TEST_PLAN §3.1: la de umbral y corregir la escriben T3-09 (DB) y T6-09 (E2E, umbral). | REV-05 | REV |
| CA-5 | Dadas las 8 tareas de MVP_SCOPE §3 (T3-04, T3-12, T6-13, T7-02, T7-03, T9-01 a T9-03), cuando se abre su ficha, entonces lleva la marca **Fuera del MVP** con su decisión y su puesto en el orden de MVP_SCOPE §3.1, y T7-02 sigue dependiendo solo de T7-01 (DA-2). | REV-05 | REV |
| CA-6 | Dadas T2-01 a T2-06, cuando se leen sus fichas y TASK_BREAKDOWN §1, entonces T2-01 a T2-03 van en el cambio agrupado `T2-01` y T2-04 a T2-06 en `T2-04`, con una tarea del plan y una migración por tarea del backlog, y la excepción está en DP-08 (IMPLEMENTATION_PLAN §9), REV-01 (TEST_PLAN §3.2) y DEFINITION_OF_DONE §2.1 y §2.5. | REV-05 | REV |
| CA-7 | Dado IMPLEMENTATION_PLAN v1.3, cuando se leen §3 a §6, entonces los hitos H3, H6 y H7 no exigen lo de fuera del MVP, F8 y F9 empiezan según DM-04 y DM-01, §4.2 sustituye «T7-01 → T8-01» por DM-04 y añade DM-05, C-09 incluye T3-12, las oleadas y la ruta crítica de §6.1 y §6.2 son las calculadas (22 oleadas; 22 tareas y 14,5 unidades contando T1-01), §6.3 remite a los carriles de MVP_SCOPE §6 y §6.4 incluye los `scripts` de `package.json`. | REV-05 | REV |
| CA-8 | Dado DEFINITION_OF_DONE v1.2, cuando una tarea tiene una dependencia aún en PR, entonces §1 le permite preparar las fases 1 a 4 y le exige dependencias fusionadas y rebase solo antes de implementar (DM-08); §3.4 no exige axe en el MVP (DA-3); §3.2 y §3.4 incluyen T3-12 y T6-13; y §6 exige las 77 tareas del MVP y lo de fuera, cerrado o anotado en el README. | REV-05 | REV |
| CA-9 | Dados TEST_PLAN v1.5 y DEPLOYMENT_PLAN v1.3, cuando se leen, entonces los criterios de salida de TEST_PLAN §10 y su tabla de §6 son los del MVP (sin AT-27, la parte de confirmar de AT-28, TP-08, TP-09 ni T7-02), TP-10, SEC-06 y SEC-15 incluyen T3-12, y DEPLOYMENT_PLAN §7 empieza los pasos 1 a 4 en paralelo a T7-01 (DM-04) y dice cómo desplegar una tarea posterior al MVP con migración (MR-03). | REV-05 | REV |
| CA-10 | Dada TRACEABILITY_MATRIX v1.4, cuando un script compara cada fila de §2 a §4 con el «Cubre» de las fichas y recuenta TASK_BREAKDOWN, entonces coinciden, las cifras de §1 (85 tareas, 299 criterios, 156 dependencias, 22 oleadas, ruta crítica) son las calculadas, y §1.8 lista lo que el MVP deja sin cubrir (RF-32 entero, «Confirmar» de RF-31, RF-41 a RF-43, axe y tres navegadores) sin que ningún control SEC quede sin tarea del MVP. | REV-05 | REV |
| CA-11 | Dada una carpeta `.worktrees/<sonda>/` con un fichero `.ts` que tiene un error de tipos y otro de lint, simulada en el worktree de este cambio, cuando se ejecutan `git status`, `npm run typecheck` y `npm run lint`, entonces `git status` no la lista y typecheck y lint terminan en verde sin recorrerla; antes de la configuración de P1, `git status` la listaba y `npm run lint` fallaba. | REV-06 | REV |
| CA-12 | Dados DEV_FLOW v1.2, HARNESS_SPEC v1.3 y MVP_SCOPE §6.1, cuando se busca cómo crear un worktree, entonces los tres admiten `--worktree ../fusuma-<id>` y `--worktree .worktrees/<id>`, DEV_FLOW §8 remite a los carriles de MVP_SCOPE §6 en lugar de a IMPLEMENTATION_PLAN §6.3 y pide `npm ci` en cada worktree. | REV-05 | REV |
| CA-13 | Dados los tres documentos que el hash de la aprobación no cubre (DD-4), cuando se verifica el cambio y antes de abrir el PR, entonces `tools/hashes.mjs --check` los da iguales a la tabla de huellas de `04-plan.md` §1. | REV-05 | REV |
| CA-14 | Dado MVP_SCOPE §6.2, cuando se lee qué hace falta antes de abrir los carriles, entonces incluye el cambio `harness` de DA-7 y §9 lo exige antes de abrir L1 y L3. | REV-05 | REV |

## 4. Decisiones de diseño

| Id | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| DD-1 | DM-05 se aplica sustituyendo dependencias: T3-01 y T1-10 pasan de T1-02 a T1-04, y T4-09 de T1-04 a T4-03. | TASK_BREAKDOWN §2 lista solo dependencias directas y TRACEABILITY_MATRIX §1.3 prohíbe las redundantes; T1-04 ya depende de T1-02, y T4-03 de T1-04 a través de T1-10. | Añadirlas sin quitar las anteriores, que deja dependencias implícitas por transitividad. |
| DD-2 | Las oleadas se calculan sobre las 77 tareas del MVP con todas sus dependencias, también las hechas; las 8 de fuera no tienen oleada («—»). La ruta crítica se da con T1-01 (14,5 unidades, 22 tareas) en IMPLEMENTATION_PLAN y TRACEABILITY_MATRIX, y sin las tareas hechas (14 unidades, 21 tareas) en MVP_SCOPE, diciendo en cada sitio cuál es. | Las oleadas describen el grafo, no el avance; meter lo de fuera en las oleadas sugiere hacerlo antes de producción, contra DM-01. | Oleadas de las 85 tareas; o recalcularlas cada vez que se cierra una tarea. |
| DD-3 | Lo de fuera del MVP se marca con una línea **Fuera del MVP** en la ficha y «(fuera del MVP)» en el título del índice, sin columna nueva. | El índice lo leen scripts del harness (recuento de hechas, HC-03); una columna nueva obliga a revisar su parser, que es zona harness. | Una columna «MVP» en el índice. |
| DD-4 | `docs/MVP_SCOPE.md`, `docs/TASK_BREAKDOWN.md` y `docs/TRACEABILITY_MATRIX.md` no entran en el hash de la aprobación (HARNESS_SPEC §3.3.8). Su SHA-256 al pedir la aprobación se anota en `04-plan.md` y la verificación comprueba que no han cambiado. | Son la mayor parte del cambio y lo que Dani aprueba; sin esto podrían cambiar después de `APRUEBO` sin que nada lo detecte. | Cambiar el harness para que los incluya, que exige un cambio `harness`. |
| DD-5 | La configuración que ignora `.worktrees/` (`.gitignore` y `eslint.config.mjs`) va en este cambio, como tarea sin TDD de la fase de implementación. `tsconfig.json` no cambia: el `**` de TypeScript no entra en carpetas que empiezan por punto (`node_modules/typescript/lib/typescript.js`, `doubleAsteriskRegexFragment`), mientras que ESLint solo ignora por defecto `node_modules/` y `.git/`. Vitest la recibe como criterio de T1-04, que es quien crea su configuración. | El worktree de este mismo cambio vive en `.worktrees/` y el coordinador pidió que esté en `.gitignore`. Un cambio `chore` aparte añadiría una puerta por dos líneas. | Un cambio `chore` propio; o ignorarlo solo en `.git/info/exclude`, que no se versiona y el harness no deja escribir desde `main`. |

## 5. Contratos

- **C-09** (firmas de las Server Actions, ARCHITECTURE §1): la lista de tareas que lo crean en IMPLEMENTATION_PLAN §5 añade T3-12, que trae su propio fichero de acciones. La definición del contrato no cambia y aún no está congelado: ninguna de sus tareas está fusionada.
- Ningún otro contrato cambia. C-05 sigue incluyendo las funciones de T3-04 (DATA_MODEL §5.1), que se congelan cuando T3-04 se fusione, después del MVP.
- La tabla de contratos de `CLAUDE.md` repite la lista de C-09 sin T3-12. Está en zona harness, así que se anota como trabajo nuevo (§6).

## 6. Fuera de alcance

- Las especificaciones de producto: FUNCTIONAL_REQUIREMENTS, PRODUCT_SPEC y ACCEPTANCE_TESTS no cambian (DA-5).
- La zona harness, que este cambio de tipo `docs` no puede tocar (HR-09). Queda como trabajo nuevo en dos cambios `harness`:
- El primero, el de DA-7, es solo texto y es requisito para abrir los carriles (MVP_SCOPE §6.2, paso 4):
  - `CLAUDE.md`: la tabla de contratos (C-09 con T3-12), la ruta de los worktrees y «una tarea que usa un contrato aún no fusionado no puede empezar», que con DM-08 es empezar la implementación.
  - `.claude/skills/dev-flow/SKILL.md`: el paso 0 exige dependencias fusionadas antes de `new`, contra DM-08; `next` propondría tareas de fuera del MVP; la ruta de los worktrees.
  - `.claude/skills/sdd-workflow/SKILL.md` §3: «usar uno no fusionado bloquea el inicio», que pasa a «bloquea la implementación».
- El segundo lleva código del harness (TDD, pruebas HT) y no bloquea los carriles:
  - El catálogo de prefijos del CLI (DM, MR), que HC-03 hoy ignora.
  - MVP_SCOPE como documento normativo en HARNESS_SPEC §3.3.8 y `model.ts`, para que entre en el hash de las aprobaciones y solo cambie en specification o planning. Hoy está en la zona «Resto»: cualquier cambio lo puede tocar en cualquier fase. Mientras tanto, la huella de DD-4 lo protege en este cambio y la revisión de cada PR, en los siguientes.
- El README: «Qué he dejado fuera» lo escribe T8-08.
- Implementar cualquier tarea del backlog. La configuración de Vitest es de T1-04.
- Crear los worktrees de los carriles: es el paso 4 de MVP_SCOPE §9, después de fusionar este cambio y el primer cambio `harness` de DA-7.

## 7. Documentos de especificación afectados

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |
| `docs/IMPLEMENTATION_PLAN.md` | v1.2 | v1.3 | Fases, hitos, §4.2, C-09, oleadas y ruta crítica del MVP, carriles en MVP_SCOPE, `package.json` en §6.4, excepción de DM-10 en DP-08. |
| `docs/DEFINITION_OF_DONE.md` | v1.1 | v1.2 | §1 de la implementación (DM-08), excepción de DM-10 en §2.1 y §2.5, T3-12 y T6-13, axe fuera del MVP (DA-3), §5 y §6 del MVP. |
| `docs/TEST_PLAN.md` | v1.4 | v1.5 | AT-27 y AT-28 por partes, TP-08 y TP-09 fuera del MVP, T3-12 en TP-10 y §4, REV-01 con DM-10, REV-05 y REV-06 nuevas, §6 y §10 del MVP. |
| `docs/DEPLOYMENT_PLAN.md` | v1.2 | v1.3 | Condiciones de partida de §7 con DM-03 y DM-04; despliegue de lo posterior al MVP (MR-03). |
| `docs/HARNESS_SPEC.md` | v1.2 | v1.3 | §3.5 admite el worktree en `.worktrees/<id>`. |
| `docs/process/DEV_FLOW.md` | v1.1 | v1.2 | §8 admite `.worktrees/<id>` y remite a los carriles de MVP_SCOPE §6. |

Documentos que también cambian y que el harness no incluye en el hash (DD-4):

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |
| `docs/MVP_SCOPE.md` | Nuevo (v1.0 en la carpeta del proyecto) | v1.1 | Entra al repositorio con DM-10 aceptada y lo que resuelve este cambio. |
| `docs/TASK_BREAKDOWN.md` | v1.4 | v1.5 | Ajustes de MVP_SCOPE §4, T3-12 y T6-13, marcas de fuera del MVP, oleadas, cambios agrupados y AT-28 por partes. |
| `docs/TRACEABILITY_MATRIX.md` | v1.3 | v1.4 | Regenerada: cifras de §1, §1.5 del MVP, §1.8 nueva, RF-31, RF-32, SEC-06 y SEC-15. |

## 8. Decisiones abiertas

> **DA-1.** ¿Dónde van las partes que DM-02 recorta de T3-11 (acciones de asignar y confirmar) y de T6-07 (botones «Confirmar» y «Asignar categoría»)? **Propuesta:** dos tareas nuevas, T3-12 y T6-13, fuera del MVP y 3.ª en el orden de MVP_SCOPE §3.1 junto a T3-04, porque cada parte conserva su ficha, sus criterios y sus pruebas, y respetan la regla de un fichero de acciones por tarea (IMPLEMENTATION_PLAN §6.4). Alternativa: absorberlas en T3-04, que pasaría a mezclar SQL, acciones e interfaz en un cambio más grande que M.

> **DA-2.** MVP_SCOPE §3.1 pone T7-02 después de T8-05, pero una dependencia T7-02 → T8-05 va de F7 a F8 y TRACEABILITY_MATRIX §1.3 no admite dependencias a una fase posterior. ¿Se añade? **Propuesta:** no; T7-02 sigue dependiendo solo de T7-01 y el «después de T8-05» queda como orden en MVP_SCOPE §3.1 y en su ficha, porque el orden ya lo fija DM-01 (lo de fuera va con el MVP en producción) sin romper la regla. Alternativa: añadir la dependencia como excepción documentada en §1.3.

> **DA-3.** DEFINITION_OF_DONE §3.4 exige que cada pantalla no tenga infracciones de axe, pero axe (TP-08) llega con T7-03, que DM-03 saca del MVP, y `@axe-core/playwright` no está en `package.json`. ¿Qué exige §3.4 en el MVP? **Propuesta:** teclado, etiquetas, foco visible y contraste se comprueban en la verificación de cada pantalla y se anotan en `07-verification.md`; axe se exige desde que T7-03 esté fusionada. Así no hace falta un cambio `deps` (DP-15) y la accesibilidad básica de RNF-11 no se pierde. Alternativa: un cambio `deps` antes de F6 y axe en la E2E de cada pantalla.

> **DA-4.** ¿Dónde van los worktrees de los carriles? **Propuesta:** se admiten los dos sitios: `../fusuma-<id>`, como hasta ahora, y `.worktrees/<id>` dentro del repositorio, que es lo único posible para una sesión que no puede salir de su carpeta (como la de este hilo). `.worktrees/` se ignora en git y en ESLint en este cambio (DD-5), TypeScript ya no la recorre y Vitest la ignorará con T1-04. Como un worktree anidado sin `node_modules` resuelve los paquetes desde el del checkout principal, DEV_FLOW §8 pide `npm ci` en cada worktree. `CLAUDE.md` y la skill `dev-flow` se actualizan después en un cambio `harness`. Alternativa: solo `../fusuma-<id>`, que deja fuera a esas sesiones.

> **DA-5.** RF-31 y RF-32 tienen prioridad **M**, obligatorio, en FUNCTIONAL_REQUIREMENTS (decisiones de producto D-02 y D-03), y DM-02 deja fuera del MVP RF-32 entero y el «Confirmar» de RF-31: si el tiempo se acaba, la entrega sale con un requisito M a medias y otro sin hacer. ¿Se cambian las especificaciones de producto? **Propuesta:** no; FUNCTIONAL_REQUIREMENTS, PRODUCT_SPEC y ACCEPTANCE_TESTS describen el producto completo, el enunciado no pide ninguno de los dos, y qué entra en el MVP es planificación: vive en MVP_SCOPE, TASK_BREAKDOWN y TRACEABILITY_MATRIX §1.8, y el README lo explica al evaluador (T8-08). Si T3-04, T3-12 y T6-13 se hacen después del MVP, la contradicción desaparece. Alternativa: bajar RF-32 a S y partir RF-31 para que el «Confirmar» sea S, que sube FUNCTIONAL_REQUIREMENTS y PRODUCT_SPEC y revierte D-02 y D-03 en el producto, no solo en el plan.

> **DA-6.** ¿Quién escribe la parte de AT-28 que se queda en el MVP (umbral, umbral configurable y «corregir quita la marca»)? Hasta ahora la escribían T3-04 (DB) y T6-07 (E2E, entera), y las dos pierden esa parte. **Propuesta:** T3-09 en DB las tres partes y T6-09 en E2E solo el umbral, porque son las tareas que calculan y muestran la marca; el umbral configurable y «corregir» se quedan solo en DB, como pide la pirámide de TEST_PLAN §1 (regla 5): la E2E comprueba que la pantalla muestra la marca, no cada regla. Sin esto, RF-31 se quedaría sin prueba en el MVP. Alternativas: también la E2E de «corregir» en T6-08; o solo DB en el MVP y la E2E entera con T6-13.

> **DA-7.** Las instrucciones que siguen las sesiones contradicen DM-08: la skill `dev-flow` exige dependencias fusionadas antes de `new`, `CLAUDE.md` dice que una tarea con un contrato no fusionado «no puede empezar» y `sdd-workflow` §3 que «bloquea el inicio». Además, `next` propondría tareas de fuera del MVP. Este cambio no puede tocarlas (zona harness, HR-09). ¿El cambio `harness` que las alinea (el primero de §6) va antes de abrir los carriles? **Propuesta:** sí, como paso 4 de los prerrequisitos de MVP_SCOPE §6.2, justo después de fusionar CHG-001. Es solo texto (`CLAUDE.md` y dos skills; el CLI no comprueba que las dependencias del backlog estén fusionadas) y sin él DM-08, lo que más acorta el calendario de L1, no se puede usar. El segundo cambio `harness` de §6 (prefijos DM y MR, y MVP_SCOPE como documento normativo) lleva código y va después, sin bloquear los carriles. Alternativa: abrir los carriles ya y hacer el cambio `harness` en paralelo; hasta que se fusione, cada sesión espera a que sus dependencias estén en `main` para crear el cambio.
