# Cierre · CHG-007 · Consolidar harness ligero: HR-47 y estado de carriles

> Fase 8. Documentación, trazabilidad y estado del proyecto al día.

## 1. Resumen

HR-47 de HARNESS_SPEC recoge ahora el riesgo residual que Dani aceptó en CHG-004: editar el plan tras la aprobación puede cambiar el flag `TDD:` o el `Comando` de una tarea. HARNESS_SPEC sube a v1.8.

## 2. Documentación actualizada

`docs/HARNESS_SPEC.md` v1.8 (HR-47 y línea `Estado`).

## 3. Trazabilidad

Cambio fuera del backlog (CHG): sin ficha en TASK_BREAKDOWN ni filas en TRACEABILITY_MATRIX. CA-1 y CA-2 se verifican por REV-03 (`07-verification.md` §2).

## 4. Estado del proyecto

No aplica: no es una tarea de TASK_BREAKDOWN ni contribuye a un hito. `changes/INDEX.md` regenerado con el CLI.

## 5. Desviaciones

Ninguna.

## 6. Trabajo nuevo propuesto

1. Cambio `harness` aparte con los endurecimientos de CHG-004: HC-01 admite `specification → awaiting-approval` con `level: full`; HC-21 falla en abierto si falta `docs/SECURITY_SPEC.md`; el registro TDD no reconoce `node:test`; mensaje de HC-06 cuando una aprobación antigua no tiene la sección de criterios.
2. Unir las líneas `Estado` de los carriles T1-05, T2-01 y T3-01 cuando se fusionen (DA-3 y DA-7 de CHG-004).

## 7. Pull request

Pendiente: no se abre hasta que Dani lo autorice. Título previsto: `docs(harness): anotar el riesgo residual de HR-47 [CHG-007]`.
