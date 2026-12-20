# Cierre · CHG-004 · Harness ligero: dos niveles de tarea y una sola aprobación

> Fase 8. Documentación, trazabilidad y estado del proyecto al día.

## 1. Resumen

El harness tiene ahora dos niveles de tarea. El ligero, que es el que usan por defecto los cambios de bajo riesgo, lleva criterios y tareas en un solo `03-spec.md`, sin discovery, impacto ni planning y sin `spec-reviewer`. El completo, obligatorio para `harness`, `T2-xx`, `T4-xx` y lo que toque base de datos, seguridad, autenticación o IA (HC-21), conserva las ocho fases. La aprobación de Dani es una sola por cambio y se liga solo al hash de los criterios de aceptación: ya no la invalidan un rebase, un cambio de versión en `docs/` ni los ajustes del plan, que ahora se puede ampliar sin reabrir (por ejemplo, con la tarea de un hallazgo del revisor). Solo los cambios `docs` y `harness` suben la versión de un documento. Las aprobaciones y solicitudes anteriores a la v1.5 siguen valiendo con el formato antiguo, sin mirar `docs/`.

## 2. Documentación actualizada

- `docs/HARNESS_SPEC.md` v1.5: niveles (§3.6), hash de criterios (§3.3.8, §4.3), HC-16, HC-19 y HC-21, `promote`, zonas editables (§11), HT-22 a HT-26, HR-47.
- `docs/DEFINITION_OF_DONE.md` v1.3: el rebase no reabre; la versión de `docs/` la sube la consolidación en cambios que no son `docs` ni `harness`.
- `docs/process/DEV_FLOW.md` v1.4: los dos niveles y la aprobación única.
- Instrucciones de agentes: `CLAUDE.md`, skills `dev-flow`, `sdd-workflow`, `implementation`, `verification`, `code-review`, plantillas (nueva `03-spec-light.md`), subagentes `code-reviewer` y `spec-reviewer` (solo el cuerpo), `.claude/rules/change-records.md`, `changes/README.md` y la plantilla de PR.

## 3. Trazabilidad

Cambio de harness fuera del backlog (CHG): no tiene ficha en TASK_BREAKDOWN ni filas en TRACEABILITY_MATRIX. Sus criterios CA-1 a CA-11 se trazan a las pruebas `TP-19` (HT-22 a HT-26, HT-02 a HT-05, HT-13, HT-19) y a REV-03, como detalla `07-verification.md` §2.

## 4. Estado del proyecto

No aplica: CHG-004 no es una tarea de TASK_BREAKDOWN ni contribuye a un hito de IMPLEMENTATION_PLAN §3; es mejora del proceso. `changes/INDEX.md` regenerado con el CLI.

## 5. Desviaciones

- La tarea de typecheck (un import sin usar en `cli.ts` que detectó `verify`) no pasó por el plan: la corrigió Dani a mano porque el harness en vigor congela el plan tras la aprobación y no permite añadir una tarea. La versión nueva sí lo permite.
- El riesgo B1 de la revisión (editar el plan tras aprobar permite pasar una tarea a «TDD: no aplica» o cambiar su `Comando`) lo evaluó Dani y lo aceptó como riesgo residual, sin reabrir.
- La segunda revisión de código se pidió tras esa decisión porque la primera pedía cambios; las dos constan en `07-verification.md` §4.

## 6. Trabajo nuevo propuesto

1. **`historyErrors` según el nivel (I1).** HC-01 admite `specification → awaiting-approval` también con `level: full`; debería valer solo con `light`. Motivo: se podría saltar plan y revisión del nivel completo con un `state.md` manipulado. Referencias: HARNESS_SPEC §3.2, HC-01, `scripts/harness/lib/checks.ts`.
2. **HC-21 en cerrado (I2).** `criticalSecIds` devuelve vacío si falta `docs/SECURITY_SPEC.md` y HC-21 deja pasar; debe fallar. Referencias: HC-21, `checks.ts`.
3. **Registro TDD con `node:test` (M1).** El registro reconoce Vitest y Playwright, pero no el ejecutor del harness, así que los RED y GREEN de los cambios `harness` quedan «por código de salida».
4. **Mensaje de HC-06 sin sección de criterios (M3).** Explicar que falta «Criterios de aceptación» cuando una aprobación antigua pierde esa sección.
5. **Cambio `docs` de consolidación.** Anotar en HR-47 el riesgo residual de B1 aceptado por Dani y unir las líneas `Estado` de los carriles en paralelo (DA-3 y DA-7 de la especificación), antes de fusionar los demás carriles.

## 7. Pull request

Pendiente: no se abre el PR hasta que Dani lo autorice. Título previsto: `feat(harness): harness ligero con dos niveles y una sola aprobación [CHG-004]`.
