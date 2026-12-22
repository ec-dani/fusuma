# Especificación · T4-12 · Elección del modelo (D-07)

> Fase 3. Qué debe cumplir el cambio, de forma verificable. Cita las especificaciones de `docs/` por id; no las copies. Lo aprobado es este fichero, el plan y los documentos de §7, con sus hashes.

## 1. Objetivo

Fijar `openai/gpt-5-mini` como modelo del clasificador (D-07) y hacer que toda llamada al Gateway lleve `providerOptions.gateway.disallowPromptTraining: true`, de modo que ningún proveedor que entrene con los datos reciba los correos. Contexto en [01-discovery.md](01-discovery.md).

## 2. Requisitos

| Id | Requisito | Existente, nuevo o modificado | Dónde se define |
| --- | --- | --- | --- |
| RNF-03, R-16 | Los correos con datos personales no se usan para entrenar | Existente | NON_FUNCTIONAL_REQUIREMENTS, PRODUCT_SPEC |
| SEC-17 | Control del gasto en el modelo | Existente | SECURITY_SPEC |
| AI_SPECIFICATION §3 y §3.1 | `providerOptions` pasa de «ninguna por defecto» a una opción fija: `gateway.disallowPromptTraining: true` | Modificado | AI_SPECIFICATION (§7 de este fichero) |
| AI_SPECIFICATION §2 (D-07) | El modelo queda elegido: `openai/gpt-5-mini` | Modificado | AI_SPECIFICATION (§7) |

## 3. Criterios de aceptación

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado el módulo `provider-options.ts`, cuando se importa, entonces `PROVIDER_OPTIONS` es exactamente `{ gateway: { disallowPromptTraining: true } }` y el módulo sigue sin importar nada. | AT-06 | U |
| CA-2 | Dado el clasificador real con un modelo simulado, cuando clasifica un correo, entonces la llamada a `generateText` lleva `providerOptions` con `gateway.disallowPromptTraining` a `true`, y sigue sin enviar parámetros de muestreo. | AT-06 | U |
| CA-3 | Dado un error del Gateway con estado 400 (ningún proveedor cumple la condición), cuando el clasificador real lo traduce, entonces es `config_error` sin copiar el mensaje del error, no se reintenta y detiene el lote. | AT-09 | U |
| CA-4 | Dado el fichero `.env.example`, cuando se lee la línea `CLASSIFIER_MODEL`, entonces vale `openai/gpt-5-mini` y esa cadena cumple el esquema de configuración en modo `live`. | AT-43 | U |

El resto de la ficha de T4-12 no son comportamientos del código y no tienen CA: el README con el modelo y el motivo, y las acciones de Dani (clave del Gateway, límite de gasto o alerta, VER-03). Se dejan por escrito en `08-completion.md` y en DA-1.

## 4. Decisiones de diseño

| Id | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| DD-1 | La opción va en `provider-options.ts`, el único módulo de opciones propias (AI_SPECIFICATION §3.1), y `live.ts` la envía siempre, sin condiciones ni configuración. | Una protección de privacidad no debe poder apagarse por una variable de entorno. | Una variable `CLASSIFIER_DISALLOW_TRAINING`. |
| DD-2 | No se cambia el código de traducción de errores: la regla 6 de AI_SPECIFICATION §7 (otro 4xx → `config_error`) ya cubre el 400; se añade solo la prueba. | Mínimo cambio; la condición se comprueba con CA-3. | Un código nuevo `no_compliant_provider`. |
| DD-3 | `.env.example` lleva el valor del modelo, no el README: el README lo explica y el despliegue lo pone Dani en Vercel. | Un único sitio con el valor de ejemplo. | Fijar un valor por defecto en el esquema (AI_SPECIFICATION §2.1 lo prohíbe). |

## 5. Contratos

Usa, sin cambiarlos: C-03 (`CLASSIFIER_MODEL` con la forma `creador/modelo`) y C-06 (contrato del clasificador). No cambia el prompt, el esquema, la política de reintentos ni los códigos de error.

## 6. Fuera de alcance

- La clave del Gateway y el límite de gasto o alerta (VER-03): son de Dani.
- La validación con el modelo real (T4-13: AT-38 y, después, AT-39). Cambiar modelo y opciones la hace obligatoria, pero la ejecuta T4-13 con la clave de Dani.
- Cambiar prompt, esquema o catálogo de errores.

## 7. Documentos de especificación afectados

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |
| `docs/AI_SPECIFICATION.md` | Borrador v3 | pendiente | D-07 resuelto con el modelo elegido y su motivo; §3 y §3.1: `providerOptions` lleva `gateway.disallowPromptTraining: true`; §7: el 400 sin proveedor que cumpla es `config_error` |
| `docs/TEST_PLAN.md` | Borrador v1.9 | pendiente | Filas AT-06, AT-09 y AT-43: este cambio añade pruebas (T4-12) |
| `docs/DEPLOYMENT_PLAN.md` | (según su cabecera) | pendiente | Valor de `CLASSIFIER_MODEL` en Production |
| `docs/TASK_BREAKDOWN.md` | (registro, sin versión) | — | (al cerrar) Ficha T4-12: criterios de código hechos; quedan los de Dani |

## 8. Decisiones abiertas

> **DA-1.** ¿Se da T4-12 por hecha al fusionar este cambio? **Propuesta:** no. La ficha lleva acciones de Dani (acceso al Gateway y límite de gasto o alerta, VER-03). Este cambio marca sus criterios de código y el README como hechos y deja la ficha «parcial» con lo que falta, hasta que Dani lo confirme.

> **DA-2.** ¿Se cierra D-07 en la documentación aquí o tras T4-13? **Propuesta:** aquí se anota el modelo elegido y el motivo; la nota «validado» y el resultado (acierto, coste) los añade T4-13 en el README cuando haya evidencia.

> **DA-3.** ¿Cómo se confirma que el proveedor de `gpt-5-mini` cumple la condición? **Propuesta:** antes de enviar correos reales, T4-13 hace una llamada con un correo inventado. Si responde 400, no se quita la protección: se avisa a Dani y se elige otro modelo. No se prueba en CI (nunca el modelo real).

> **DA-4.** ¿Revisión de seguridad obligatoria? **Propuesta:** sí (`security_review: required`): toca `src/server/classifier/` y protege datos personales.
