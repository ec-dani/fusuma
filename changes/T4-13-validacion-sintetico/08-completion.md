# Cierre · T4-13 · Primera validación con el conjunto sintético

> Fase 8. Documentación, trazabilidad y estado del proyecto al día.

## 1. Resumen

Primera validación con el modelo real: el clasificador con `openai/gpt-5.4-nano` y el prompt `clasificador-v1` acierta 32 de 32 casos sintéticos y las 3 inyecciones, sin cambiar el prompt. No cambia código.

## 2. Documentación actualizada

`README.md` (resultado de la validación, CA-5) y `docs/TASK_BREAKDOWN.md` (ficha T4-13 como hecha). Sin cambios de versión en `docs/` (§7 de la especificación: ninguno).

## 3. Trazabilidad

RF-11 y SEC-10 → T4-13 → AT-38 (EVAL), AT-11 (parte sintética). `docs/TRACEABILITY_MATRIX.md` no cambia: no hay ids nuevos.

## 4. Estado del proyecto

Ficha de T4-13 con `**Estado:** hecha` y criterios marcados. Contribuye al hito de validación temprana del clasificador (R-05), cumplido para el conjunto sintético; AT-39 con el pool queda para T7-04 y T7-05. `changes/INDEX.md` regenerado.

## 5. Desviaciones

- Los criterios CA-1 y CA-3 citan `gpt-5-mini`; la evidencia es con `gpt-5.4-nano` por CHG-014. No se retocaron (hash aprobado) y se explica en `07-verification.md` §2.
- El resultado de P2 se ejecutó dos veces con el modelo real porque `task done` no guarda la salida; Dani autorizó la repetición.
- Se añadió `evidencia-eval-sintetico.txt` (la especificación lo descartaba) por petición de Dani.

## 6. Trabajo nuevo propuesto

- Medir el límite por minuto exacto de `gpt-5.4-nano` en el plan gratuito y confirmar su precio (DA-3): se anotó sin 429 a 4/min, sin medición del tope.
- Que `task done` guarde la salida estándar del comando de una tarea CHECK: propuesta de cambio `harness` (el registro solo guarda «exit 0»).

## 7. Pull request

https://github.com/ec-dani/fusuma/pull/52 · «docs(clasificador): primera validación con el conjunto sintético [T4-13]».
