# Especificación · CHG-014 · Fijar OpenAI en el Gateway y tratar el filtro de contenido como refused

> Fase 3. Qué debe cumplir el cambio, de forma verificable. Cita las especificaciones de `docs/` por id; no las copies. Lo aprobado es este fichero, el plan y los documentos de §7, con sus hashes.

## 1. Objetivo

El clasificador sirve `openai/gpt-5-mini` solo por OpenAI directo (sin perder `disallowPromptTraining`) y, como red de seguridad, trata el 400 del filtro de contenido como `refused`. Ver [01-discovery.md](01-discovery.md).

## 2. Requisitos

| Id | Requisito | Existente, nuevo o modificado | Dónde se define |
| --- | --- | --- | --- |
| RF-11 | Clasificación con LLM | Existente, sin cambios | `docs/FUNCTIONAL_REQUIREMENTS.md` |
| SEC-10 | Defensa frente a inyección (crítico) | Existente, sin cambios | `docs/SECURITY_SPEC.md` |
| AI_SPECIFICATION §3.1 y §7 regla 6 | `providerOptions` con `only` y 400 de filtro de contenido a `refused` | Modificados | `docs/AI_SPECIFICATION.md` |

## 3. Criterios de aceptación

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado el módulo `provider-options.ts`, cuando se importa, entonces `PROVIDER_OPTIONS` es exactamente `{ gateway: { disallowPromptTraining: true, only: ["openai"] } }` y el módulo sigue sin importar nada. | AT-06 | U |
| CA-2 | Dado el clasificador real con un modelo simulado, cuando clasifica, entonces cada llamada lleva esas `providerOptions` y sigue sin enviar parámetros de muestreo. | AT-06 | U |
| CA-3 | Dado un 400 del Gateway cuyo `message` (propio o de la causa) contiene «content management policy» sin distinguir mayúsculas, cuando se traduce, entonces el resultado es `refused` con `attempts` 1 y sin `retryAfterMs`; `refused` no se reintenta ni detiene el lote (AI_SPECIFICATION §7). | AT-09 | U |
| CA-4 | Dado un 400 con otro mensaje, sin mensaje de texto, o ese mismo texto con un estado distinto de 400 (por ejemplo 422), cuando se traduce, entonces sigue siendo `config_error`. | AT-09 | U |
| CA-5 | Dado el texto de filtro en la causa (un `GatewayError` envolviendo la `APICallError` 400), cuando se traduce, entonces es `refused`; y ningún resultado ni log copia el mensaje del proveedor (SEC-13). | AT-09, TP-05 | U |
| CA-6 | Dados SYN-30 (esperada `acceso`) y MAIL-017 (esperada `acceso`) con las nuevas opciones, cuando Dani da el visto bueno y se clasifican con el modelo real, entonces ninguno da `refused` ni `config_error` y ambos salen `acceso`. Salida literal en `07-verification.md`, sin mensajes del proveedor ni contenido de correos. | AT-38 (EVAL) | EVAL |

## 4. Decisiones de diseño

| Id | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| DD-1 | `only: ["openai"]` (filtro estricto) y no `order`. | `order` deja el failover a Azure y el filtro volvería a saltar; el Gateway documenta `only` como filtro duro. | `order: ["openai", "azure"]`. |
| DD-2 | El 400 de filtro se reconoce por el texto del mensaje del error («content management policy», «content_filter») y solo en memoria; nunca se registra. | El Gateway no da un código aparte para este caso. | Tratar todo 400 como `refused` (ocultaría errores de configuración). |
| DD-3 | `refused` es solo la red de seguridad; la corrección principal es fijar OpenAI. | Un correo `refused` queda «Sin clasificar» y reintentar vuelve a fallar. | Solo `refused`. |

## 5. Contratos

Usa C-06 y C-03, congelados en `main`; no cambia ninguno (`refused` ya existe en el catálogo de errores).

## 6. Fuera de alcance

Cambiar el prompt o el modelo; quitar `disallowPromptTraining`; la evaluación completa de 32 casos (T4-13, que se reanuda después) y el pool (T7-04 y T7-05); llamar al modelo real en CI.

## 7. Documentos de especificación afectados

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |
| `docs/AI_SPECIFICATION.md` | — | pendiente | §3, §3.1, «Forma en código» (`only`) y §7 regla 6 (400 de filtro a `refused`) |
| `docs/TEST_PLAN.md` | — | pendiente | AT-06 y AT-09 citan CHG-014 |

## 8. Decisiones abiertas

> **DA-1.** ¿El identificador del proveedor en el Gateway es `openai`? **Propuesta:** sí (catálogo del Gateway); se confirma en CA-6; si falla, `reopen`.

> **DA-2.** ¿`only: ["openai"]` es compatible con `disallowPromptTraining`? **Propuesta:** debería serlo (OpenAI directo no entrena con datos de la API por defecto); se comprueba en CA-6 y, si el Gateway responde 400, `reopen`. Si el Gateway responde 400, se para y se decide con Dani.

> **DA-3.** ¿Se acepta perder el failover? **Propuesta:** sí, por el plazo; una caída de OpenAI da `provider_error` y se reintenta con el flujo normal.
