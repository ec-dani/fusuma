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
| CA-2 | Dado el clasificador real con un modelo simulado, cuando clasifica un correo, entonces la llamada a `generateText` lleva `providerOptions` con `gateway.disallowPromptTraining` a `true`, en cada intento (también en los reintentos) con el mismo objeto `PROVIDER_OPTIONS`, y sigue sin enviar parámetros de muestreo. | AT-06 | U |

Qué cubre el cambio de los cuatro criterios de la ficha de T4-12: el modelo con salida estructurada y que no entrena con los datos queda elegido y protegido en código (CA-1, CA-2); el valor de `CLASSIFIER_MODEL` se anota en README y DEPLOYMENT_PLAN; y el README recoge el modelo y el motivo. **No cubre** el acceso al Gateway ni el límite de gasto o alerta (VER-03), que son de Dani (DA-1). La traducción del 400 del Gateway a `config_error` no necesita CA nuevo: ya la prueban `tests/unit/classifier/live-errors.test.ts` (fila `400`, AT-09) y la política de lote de AI_SPECIFICATION §7 (DD-2).

## 4. Decisiones de diseño

| Id | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| DD-1 | La opción va en `provider-options.ts`, el único módulo de opciones propias (AI_SPECIFICATION §3.1), y `live.ts` la envía siempre, sin condiciones ni configuración. | Una protección de privacidad no debe poder apagarse por una variable de entorno. | Una variable `CLASSIFIER_DISALLOW_TRAINING`. |
| DD-2 | No se cambia la traducción de errores ni se añade prueba: la regla 6 de AI_SPECIFICATION §7 (otro 4xx → `config_error`) ya cubre el 400 y su caso está en `live-errors.test.ts`; `config_error` ya detiene el lote. | Mínimo cambio, sin duplicar pruebas. | Un código nuevo `no_compliant_provider`. |
| DD-3 | El valor del modelo no va en `.env.example`: ese fichero lleva solo nombres sin valores (SECURITY_SPEC §3, TP-21). Vive en el README y en DEPLOYMENT_PLAN, y Dani lo pone en las variables de Vercel y en su entorno local. | No relajar una regla de seguridad ni una prueba de otra tarea. | Poner el id del modelo en `.env.example`. |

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
| `docs/TEST_PLAN.md` | Borrador v1.9 | pendiente | Fila AT-06: este cambio añade pruebas (T4-12) |
| `docs/DEPLOYMENT_PLAN.md` | Borrador v1.3 | pendiente | Valor de `CLASSIFIER_MODEL` en Production |
| `docs/FUNCTIONAL_REQUIREMENTS.md` | Borrador v1.4 | pendiente | RNF-03: el modelo ya está elegido |
| `docs/PRODUCT_SPEC.md` | Borrador v1.1 | pendiente | D-07: modelo elegido |
| `docs/ARCHITECTURE.md` | Borrador v1.5 | pendiente | AD-11 y variable `CLASSIFIER_MODEL`: modelo elegido |
| `README.md` | (registro) | — | «Modelo elegido y motivo» (se escribe en esta fase, no en implementación) |

## 8. Decisiones abiertas

> **DA-1.** ¿Se da T4-12 por hecha al fusionar este cambio? **Propuesta:** no. La ficha lleva acciones de Dani (acceso al Gateway y límite de gasto o alerta, VER-03). Este cambio marca sus criterios de código y el README como hechos y deja la ficha «parcial» con lo que falta, hasta que Dani lo confirme.

> **DA-2.** DEFINITION_OF_DONE §3.6 exige, al cambiar el modelo, repetir AT-38 y anotar resultado y coste en el README. ¿Se aplaza a T4-13? **Propuesta:** sí: aquí se anota el modelo y el motivo; la repetición de AT-38 y AT-39 y su resultado los hace T4-13 con la clave de Dani y los añade al README. Es una excepción a §3.6 que Dani acepta o rechaza en la puerta; hasta T4-13 el modelo está elegido, no validado.

> **DA-3.** ¿Cómo se confirma que el proveedor de `gpt-5-mini` cumple la condición? **Propuesta:** antes de enviar correos reales, T4-13 hace una llamada con un correo inventado. Si responde 400, no se quita la protección: se avisa a Dani y se elige otro modelo. No se prueba en CI (nunca el modelo real).

> **DA-4.** ¿Revisión de seguridad obligatoria? **Propuesta:** sí (`security_review: required`): toca `src/server/classifier/` y protege datos personales.
