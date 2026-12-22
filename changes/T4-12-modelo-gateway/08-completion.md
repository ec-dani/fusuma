# Cierre · T4-12 · Elección del modelo (D-07)

> Fase 8. Documentación, trazabilidad y estado del proyecto al día.

## 1. Resumen

Queda elegido el modelo `openai/gpt-5-mini` (decisión de Dani, D-07) y el clasificador real envía en cada llamada la opción `gateway.disallowPromptTraining: true`, para que el Gateway solo enrute a proveedores que no entrenan con los correos. Sin esa opción disponible el Gateway responde 400, que ya es `config_error` y detiene el lote.

## 2. Documentación actualizada

`docs/AI_SPECIFICATION.md`, `docs/TEST_PLAN.md`, `docs/DEPLOYMENT_PLAN.md`, `docs/FUNCTIONAL_REQUIREMENTS.md`, `docs/PRODUCT_SPEC.md`, `docs/ARCHITECTURE.md` y `README.md` («Modelo elegido y motivo»), sin subir versión. `docs/TASK_BREAKDOWN.md`: ficha de T4-12 y la línea de T4-05 sobre el módulo «vacío por defecto».

## 3. Trazabilidad

RNF-03, SEC-17, R-16, D-07 → T4-12 → AT-06 (CA-1 y CA-2). Sin filas nuevas en TRACEABILITY_MATRIX.

## 4. Estado del proyecto

Ficha de T4-12 en `hecha` (el harness exige ese texto, HC-11) con el resto anotado en la propia ficha (DA-1): falta que Dani confirme el acceso y el límite de gasto en el Gateway (VER-03). `changes/INDEX.md` regenerado.

## 5. Desviaciones

Ninguna respecto a lo aprobado. Queda aplazado a T4-13, con DA-2 aprobada, repetir AT-38 con el modelo real y anotar su resultado en el README.

## 6. Trabajo nuevo propuesto

T4-13 (ya en el backlog): validar con el modelo real que ningún proveedor entrena (probar con un correo inventado) y que «ningún proveedor cumple» devuelve 400, además de AT-38.

## 7. Pull request

https://github.com/ec-dani/fusuma/pull/42 · `feat(clasificador): modelo gpt-5-mini y opción del Gateway contra entrenamiento [T4-12]`.
