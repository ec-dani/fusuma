# Cierre · CHG-001 · Alcance del MVP y ajustes del backlog

> Fase 8. Documentación, trazabilidad y estado del proyecto al día.

## 1. Resumen

El repositorio describe ya el MVP que Dani aceptó (DM-01 a DM-10, la DM-10 con la opción B). Son 77 de las 85 tareas del backlog, con su orden, sus oleadas, su ruta crítica (14,5 unidades y 22 tareas) y los carriles para trabajar en paralelo. Las dependencias ocultas de DM-05 y los recortes de DM-02 están en las fichas, y lo recortado de T3-11 y T6-07 vive en dos tareas nuevas fuera del MVP, T3-12 y T6-13. Los worktrees pueden ir en `.worktrees/<id>`, que git y ESLint ignoran desde este cambio.

## 2. Documentación actualizada

| Documento | Versión | Cambio |
| --- | --- | --- |
| `docs/MVP_SCOPE.md` (nuevo) | v1.1 | Alcance del MVP, decisiones DM-01 a DM-10 aceptadas, ajustes de §4 aplicados, ruta crítica recalculada y prerrequisitos de los carriles con el cambio `harness` de DA-7 |
| `docs/IMPLEMENTATION_PLAN.md` (normativo) | Borrador v1.3 | Hitos y fases según el MVP, §4.2 con DM-04 y DM-05, C-09 con T3-12, oleadas y ruta crítica del MVP, carriles remitidos a MVP_SCOPE, DP-08 con los cambios agrupados |
| `docs/DEFINITION_OF_DONE.md` (normativo) | Borrador v1.2 | §1 según DM-08, cambios agrupados (DM-10), §3.2 con T3-12, §3.4 sin axe en el MVP (DA-3), cierre de fase y de proyecto sobre las tareas del MVP |
| `docs/TEST_PLAN.md` (normativo) | Borrador v1.5 | AT-27 y AT-28 repartidas por partes, TP-08 a TP-10 y SEC-06 y SEC-15 con su tarea, REV-05 y REV-06 nuevas, criterios de salida del MVP |
| `docs/DEPLOYMENT_PLAN.md` (normativo) | Borrador v1.3 | Puesta en producción según DM-04, repetición del paso 2 si llega una migración, despliegue de lo posterior al MVP |
| `docs/HARNESS_SPEC.md` (normativo) | Borrador v1.3 | `--worktree .worktrees/<id>` admitido |
| `docs/process/DEV_FLOW.md` (normativo) | Borrador v1.2 | Worktrees en `.worktrees/<id>`, `npm ci` en cada uno y carriles en MVP_SCOPE §6 |
| `docs/TASK_BREAKDOWN.md` (registro) | Borrador v1.5 | Índice y fichas según MVP_SCOPE §4, T3-12 y T6-13 nuevas, marcas «Fuera del MVP» |
| `docs/TRACEABILITY_MATRIX.md` (registro) | Borrador v1.4 | Recuentos del MVP, §1.8 nueva, RF-31, RF-32, SEC-06 y SEC-15 con T3-12 y T6-13 |

Configuración: `.gitignore` y `eslint.config.mjs` ignoran `.worktrees/` (P1). El README no cambia: «Qué he dejado fuera» lo escribe T8-08.

## 3. Trazabilidad

Este cambio no implementa requisitos de producto: reorganiza el plan que los implementa.

| Origen | Dónde queda | Prueba | Evidencia |
| --- | --- | --- | --- |
| MVP_SCOPE §4 (DM-01 a DM-10) | TASK_BREAKDOWN, IMPLEMENTATION_PLAN, DEFINITION_OF_DONE, TEST_PLAN, DEPLOYMENT_PLAN, TRACEABILITY_MATRIX | REV-05 | 07-verification.md §1 y §2 (CA-1 a CA-10, CA-12 a CA-14) |
| MVP_SCOPE §6.1 (worktrees en `.worktrees/`) | P1: `.gitignore`, `eslint.config.mjs` | REV-06 | `rev06-antes.md` y 07-verification.md §1 (CA-11) |
| RF-31 («Confirmar»), RF-32 | T3-04, T3-12 y T6-13, fuera del MVP | AT-27, AT-28 (parte: confirmar), TP-10 | TEST_PLAN §3.1 y §3.2 |
| RF-31 (umbral y corregir) | T3-09 (DB) y T6-09 (E2E: umbral), dentro del MVP | AT-28 (partes) | TEST_PLAN §3.1 |

En TRACEABILITY_MATRIX cambian las filas de RF-31, RF-32, SEC-06 y SEC-15 (T3-12 y T6-13), los recuentos de §1 y la §1.8 nueva con la cobertura del MVP. REV-05 y REV-06 no cubren ningún requisito, así que no tienen fila.

## 4. Estado del proyecto

- CHG-001 no es una tarea del backlog: no hay ficha que marcar como hecha.
- Al fusionarse cumple el prerrequisito 3 de MVP_SCOPE §6.2. Para abrir los carriles L1 y L3 falta el paso 4: el cambio `harness` de DA-7 (§6, punto 1).
- No contribuye a ningún hito de IMPLEMENTATION_PLAN §3: cambia qué exigen H3, H6 y H7.
- `changes/INDEX.md` regenerado con `index`.
- Huellas de DD-4 comprobadas antes del PR: `hashes.mjs --check` da los tres documentos iguales a `04-plan.md` §1.

## 5. Desviaciones

Ninguna respecto a lo aprobado. Tres notas de proceso:

- El primer `verify` dio el build en rojo porque el worktree no tenía `node_modules` propio. Se instaló con `npm ci`, sin cambiar `package.json` ni el lockfile (07-verification.md §1).
- `tools/rev06.mjs`, el comando de P1, se corrigió después de la aprobación por un hallazgo de seguridad (S2): la limpieza ya no borra `.worktrees/` de forma recursiva. Lo que comprueba no cambia, y REV-06 sigue en verde sobre el último commit verificado.
- La salida en rojo de REV-06 se confirmó en el mismo commit que la configuración de P1 (`567e831`); las horas del registro lo ordenan (07-verification.md §4, M2).

## 6. Trabajo nuevo propuesto

1. **Cambio `harness` de DA-7, solo texto, antes de abrir los carriles** (MVP_SCOPE §6.2, paso 4).
   - Motivo: `CLAUDE.md` y las skills contradicen DM-08 y `next` propondría tareas de fuera del MVP.
   - Alcance:
     - `CLAUDE.md`: C-09 con T3-12, ruta `.worktrees/<id>` y «no puede empezar» → «no puede empezar la implementación».
     - `.claude/skills/dev-flow/SKILL.md`: paso 0 según DM-08, `next` sin tareas de fuera del MVP, ruta de los worktrees.
     - `.claude/skills/sdd-workflow/SKILL.md` §3: «bloquea el inicio» → «bloquea la implementación».
   - Propuesta: incluir también el motivo completo de `npm ci` en DEV_FLOW §8 y MVP_SCOPE §6.1, porque sin `node_modules` propio el build falla (07-verification.md §4, I1).
   - Referencias: 03-spec.md §6 y DA-7.
2. **Cambio `harness` con código, después de abrir los carriles.**
   - Alcance: los prefijos DM y MR en el catálogo de HC-03, y MVP_SCOPE como documento normativo (HARNESS_SPEC §3.3.8 y `model.ts`), para que entre en el hash de las aprobaciones.
   - Referencias: 03-spec.md §6.
3. **Decisión de Dani antes de T8-01: exposición de producción antes de H7** (07-verification.md §5, S1).
   - Motivo: con DM-04, T8-04 puede cargar las variables de Production antes de T7-01 y T7-05, y la siguiente fusión en `main` desplegaría la aplicación configurada.
   - Opciones:
     - (a) T8-04 deja las variables secretas para el paso 5.
     - (b) T8-04 depende también de T7-01.
     - (c) Desactivar los despliegues automáticos de producción hasta T8-05.
   - En las tres opciones, añadir una verificación manual VER-10.
   - Propuesta: (b), si `recount.mjs` confirma que no alarga la ruta crítica; si la alarga, (a).
   - Referencias: DEPLOYMENT_PLAN §3 y §7, MVP_SCOPE DM-04.
4. **T3-04: probar el rol en sus funciones** (07-verification.md §5, S3, anterior a este cambio).
   - Alcance: «AT-32 (parte: funciones)», `forbidden` para un responsable y `ticket_not_found` igual para un ticket inexistente y uno ajeno.
   - Cuándo: al abrir T3-04, después del MVP.
   - Referencias: SEC-02, SEC-03, DEFINITION_OF_DONE §3.1.
5. **Cambios agrupados T2-01 y T2-04: TDD y migración donde apliquen** (07-verification.md §4, M1).
   - Motivo: TASK_BREAKDOWN §1 y MVP_SCOPE DM-10 dicen «una tarea del plan por cada tarea, con su TDD y su migración», pero T2-01 no crea migración y T2-04 a T2-06 están exentas de pruebas propias (DEFINITION_OF_DONE §4.1).
   - Dónde: aclararlo en la especificación del cambio `T2-01` o en el siguiente cambio `docs`.

## 7. Pull request

[PR #3](https://github.com/ec-dani/fusuma/pull/3), abierto el 20/12/2026 con la confirmación de Dani. Título: `docs(mvp): alcance del MVP y ajustes del backlog [CHG-001]`. Fusión squash, la hace Dani.
