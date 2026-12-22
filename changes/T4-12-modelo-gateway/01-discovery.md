# Discovery · T4-12 · Elección del modelo (D-07)

> Fase 1. Qué se quiere cambiar, por qué y qué problema resuelve. Todavía sin solución.

## Qué se quiere cambiar

Que el clasificador use el modelo `openai/gpt-5-mini` elegido por Dani (D-07) y que toda llamada al Gateway exija que el proveedor no entrene con los datos, para que los correos con datos personales no se usen para mejorar modelos.

## Por qué

D-07 (elección del modelo), R-16 y el criterio de T4-12 «no entrena con los datos de la API» (AI_SPECIFICATION §2.2), SECURITY_SPEC §4 (regla 6) y SEC-17. Dani eligió `openai/gpt-5-mini` el 22/12/2026 (mensaje: «si vamos con este gpt-5-mini»), descartando un modelo gratuito de NVIDIA porque registra prompts y respuestas para mejorar sus productos.

## Problema que resuelve

Sin este cambio `CLASSIFIER_MODEL` queda vacío y la aplicación en `live` no arranca; T4-13 (primera validación con el modelo real) y T7-04 no pueden empezar. Además, hoy `providerOptions` está vacío, así que nada impide que el Gateway enrute a un proveedor que entrene con los correos.

## Origen

Ficha T4-12 de `docs/TASK_BREAKDOWN.md` (decisión de Dani) y petición del coordinador (22/12/2026): fijar `CLASSIFIER_MODEL=openai/gpt-5-mini`, escribir en el README el modelo y el motivo, y enviar siempre `providerOptions.gateway.disallowPromptTraining: true`. La documentación del Gateway indica que, si ningún proveedor cumple, responde 400 (`invalid_request_error`).

## Fuera de alcance

- La clave del Gateway y el límite de gasto o alerta (VER-03): los pone Dani en su cuenta; este cambio no lee ni escribe secretos.
- Ejecutar la validación con el modelo real (T4-13) y el resultado en el README: este cambio deja el modelo elegido, no validado.
- Confirmar con un correo inventado que el proveedor de `gpt-5-mini` cumple la condición: lo hace Dani o T4-13 antes de enviar correos reales.
- Cambiar el prompt, el esquema, el contrato C-06 o el catálogo de errores.

## Preguntas abiertas

| # | Pregunta | Dónde se buscó | Qué pasa con ella |
| --- | --- | --- | --- |
| 1 | ¿Qué proveedores de `openai/gpt-5-mini` en el Gateway cumplen la condición de no entrenar? | Coordinador (ficha de Vercel solo muestra Azure) | No se puede confirmar sin la clave: prueba con un correo inventado antes de usar correos reales (DA-3 de la especificación). |
| 2 | ¿Cómo se traduce el 400 del Gateway cuando ningún proveedor cumple? | `translateError` en AI_SPECIFICATION §7 (regla 6) | Ya es `config_error` y detiene el lote; se fija con una prueba (CA-3). |

| # | Pregunta | Dónde se buscó | Qué pasa con ella |
| --- | --- | --- | --- |
