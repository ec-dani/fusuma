# Especificación · CHG-014 · Fijar OpenAI en el Gateway y tratar el filtro de contenido como refused

> Fase 3. Qué debe cumplir el cambio, de forma verificable. Cita las especificaciones de `docs/` por id; no las copies. Lo aprobado es este fichero, el plan y los documentos de §7, con sus hashes.

## 1. Objetivo

Cambio de modelo (23/12/2026): `openai/gpt-5-mini` solo existe en Azure en el Gateway (el filtro `only: ["openai"]` da 400), así que Dani elige `openai/gpt-5.4-nano`, sin crédito; con él, SYN-30 y MAIL-017 salieron `acceso` (confianza 0,97 y 0,95) con `only: ["openai"]` y `disallowPromptTraining` (llamadas autorizadas por Dani el 23/12/2026).

El clasificador sirve `openai/gpt-5-mini` solo por OpenAI directo (sin perder `disallowPromptTraining`) y, como red de seguridad, trata el 400 del filtro de contenido como `refused`. Ver [01-discovery.md](01-discovery.md).

## 2. Requisitos

| Id | Requisito | Existente, nuevo o modificado | Dónde se define |
| --- | --- | --- | --- |
| RF-11 | Clasificación con LLM | Existente, sin cambios | `docs/FUNCTIONAL_REQUIREMENTS.md` |
| SEC-10 | Defensa frente a inyección (crítico) | Existente, sin cambios | `docs/SECURITY_SPEC.md` |
| D-07 (modelo) | `openai/gpt-5.4-nano` sustituye a `openai/gpt-5-mini` | Modificado | `docs/PRODUCT_SPEC.md`, `docs/AI_SPECIFICATION.md` §2 |
| AI_SPECIFICATION §3.1, §7 regla 6 y §7 «Ritmo opcional» (con `README.md`, que cambia pero es de registro) | `providerOptions` con `only`, 400 de filtro de contenido a `refused` y ritmo opcional para los scripts | Modificados | `docs/PRODUCT_SPEC.md` | — | pendiente | D-07: modelo |
| `docs/ARCHITECTURE.md` | — | pendiente | AD-11: modelo |
| `docs/FUNCTIONAL_REQUIREMENTS.md` | — | pendiente | RNF-03: modelo |
| `docs/DEPLOYMENT_PLAN.md` | — | pendiente | `CLASSIFIER_MODEL` |
| `docs/AI_SPECIFICATION.md` |

## 3. Criterios de aceptación

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado el módulo `provider-options.ts`, cuando se importa, entonces `PROVIDER_OPTIONS` es exactamente `{ gateway: { disallowPromptTraining: true, only: ["openai"] } }` y el módulo sigue sin importar nada. | AT-06 | U |
| CA-2 | Dado el clasificador real con un modelo simulado, cuando clasifica, entonces cada llamada lleva esas `providerOptions` y sigue sin enviar parámetros de muestreo. | AT-06 | U |
| CA-3 | Dado un 400 del Gateway cuyo `message` (propio o de la causa) contiene «content management policy» sin distinguir mayúsculas, cuando se traduce, entonces el resultado es `refused` con `attempts` 1 y sin `retryAfterMs`; `refused` no se reintenta ni detiene el lote (AI_SPECIFICATION §7). | AT-09 | U |
| CA-4 | Dado un 400 con otro mensaje, sin mensaje de texto, o ese mismo texto con un estado distinto de 400 (por ejemplo 422), cuando se traduce, entonces sigue siendo `config_error`. | AT-09 | U |
| CA-5 | Dado el texto de filtro en la causa (un `GatewayError` envolviendo la `APICallError` 400), cuando se traduce, entonces es `refused`; y ningún resultado ni log copia el mensaje del proveedor (SEC-13). | AT-09, TP-05 | U |
| CA-6 | Dados SYN-30 (esperada `acceso`) y MAIL-017 (esperada `acceso`) con las nuevas opciones, cuando Dani da el visto bueno y se clasifican con el modelo real, entonces ninguno da `refused` ni `config_error` y ambos salen `acceso`. Salida literal en `07-verification.md`, sin mensajes del proveedor ni contenido de correos. | AT-38 (EVAL) | EVAL |
| CA-7 | Dado `withPacing` con `perMinute` 4 y reloj y espera simulados, cuando se hacen 3 llamadas seguidas, entonces la 1.ª sale sin espera y cada siguiente empieza a 15 000 ms del inicio de la anterior (también con 3 llamadas simultáneas); tras un tiempo ocioso mayor que el intervalo, la llamada sale sin espera (`max(ahora, último + intervalo)`). | AT-06 | U |
| CA-8 | Dado `createClassifier`, cuando no recibe `perMinute`, entonces no espera nada; con `perMinute` la composición es `withRetries(withPacing(intento))`, así que cada intento, reintentos incluidos, queda espaciado; con `CLASSIFIER_MODE=fake` el ritmo se ignora; `withPacing` y `createClassifier` lanzan error si `perMinute` no es un entero de 1 a 60. | AT-06 | U |
| CA-9 | Dado `scripts/import-emails.ts`, cuando `CLASSIFIER_RATE_PER_MINUTE` cumple `^[1-9]\d?$` y está entre 1 y 60, entonces pasa `perMinute` a `createClassifier`; si no (`0`, `61`, `4.5`, ` 4`, `04`, vacío), sale con código 2 nombrando solo la variable y **antes** de imprimir `Destino:` o escribir nada; sin definir, no hay ritmo. | AT-04 | U |
| CA-10 | Dado `scripts/eval-classifier.ts`, cuando se da la misma variable, entonces se aplican las mismas reglas que en CA-9 (valor válido → `perMinute`; inválido → código 2 con solo el nombre de la variable; sin definir → sin ritmo). | AT-38 | U |

## 4. Decisiones de diseño

| Id | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| DD-4 | El ritmo vive en el clasificador como `withRetries(withPacing(intento))`: se aplica a cada intento, reintentos incluidos, y se activa solo desde los dos scripts por `CLASSIFIER_RATE_PER_MINUTE`. | Los reintentos también cuentan para el límite; C-03 está congelado y el alta manual y «Reintentar» no deben volverse lentos. | Nueva variable en `parseAppConfig`; ritmo en `classify-tickets` (afecta a todos). |
| DD-1 | `only: ["openai"]` (filtro estricto) y no `order`. | `order` deja el failover a Azure y el filtro volvería a saltar; el Gateway documenta `only` como filtro duro. | `order: ["openai", "azure"]`. |
| DD-2 | El 400 de filtro se reconoce por el texto del mensaje del error («content management policy», «content_filter») y solo en memoria; nunca se registra. | El Gateway no da un código aparte para este caso. | Tratar todo 400 como `refused` (ocultaría errores de configuración). |
| DD-3 | `refused` es solo la red de seguridad; la corrección principal es fijar OpenAI. | Un correo `refused` queda «Sin clasificar» y reintentar vuelve a fallar. | Solo `refused`. |

## 5. Contratos

Usa C-06 y C-03, congelados en `main`; no cambia ninguno (`refused` ya existe en el catálogo de errores).

## 6. Fuera de alcance

Pacing en la importación del administrador (/admin) y en «Reintentar»; cambiar el prompt o el modelo; quitar `disallowPromptTraining`; la evaluación completa de 32 casos (T4-13, que se reanuda después) y el pool (T7-04 y T7-05); llamar al modelo real en CI.

## 7. Documentos de especificación afectados

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |
| `docs/AI_SPECIFICATION.md` | — | pendiente | §3, §3.1, «Forma en código» (`only`) y §7 regla 6 (400 de filtro a `refused`) |
| `docs/TEST_PLAN.md` | — | pendiente | AT-06, AT-09, AT-04 y AT-38 citan CHG-014 |
| `docs/PRODUCT_SPEC.md` | — | pendiente | D-07: modelo |
| `docs/ARCHITECTURE.md` | — | pendiente | AD-11: modelo |
| `docs/FUNCTIONAL_REQUIREMENTS.md` | — | pendiente | RNF-03: modelo |
| `docs/DEPLOYMENT_PLAN.md` | — | pendiente | `CLASSIFIER_MODEL` |

## 8. Decisiones abiertas

> **DA-0 (resuelta).** El modelo pasa a `openai/gpt-5.4-nano` por decisión de Dani (23/12/2026); no se compra crédito. Si el modelo no pasa AT-38 en T4-13, se para y se decide con Dani.

> **DA-1 (resuelta).** El identificador del proveedor es `openai`: con `openai/gpt-5.4-nano` y `only: ["openai"]` el Gateway respondió sin error (23/12/2026). Con `openai/gpt-5-mini` daba 400 porque solo existe en Azure.

> **DA-2 (resuelta).** `only: ["openai"]` es compatible con `disallowPromptTraining`: las dos llamadas de prueba pasaron con ambas opciones y sin 403 de crédito.

> **DA-3.** ¿Se acepta perder el failover? **Propuesta:** sí, por el plazo; una caída de OpenAI da `provider_error` y se reintenta con el flujo normal.

> **DA-4.** El criterio «< 120 s» (RNF-10) no se cumple a 5 peticiones por minuto. **Resuelta por CHG-013 (DA-4, aprobada por Dani; sus documentos los edita CHG-013, no este cambio):** si salen los 50 clasificados, superar los 120 s por los 429 no bloquea; aquí solo se registra la duración.

> **DA-5.** La importación de `/admin` en Vercel no lleva ritmo. **Resuelta por CHG-013 (CA-3):** T8-06 importa producción por terminal, que es donde aplica `CLASSIFIER_RATE_PER_MINUTE`.

> **DA-6.** Con ritmo, `latencyMs` (medido en `withRetries`) incluye la espera de `withPacing` (AI_SPECIFICATION §1.1, «esperas incluidas»), y la latencia p50/p95 de `eval:classifier` sale inflada (unos 15 s por caso). **Propuesta:** dejarlo así y anotar en `07-verification.md` y en T4-13/T7-05 que la latencia con ritmo no es comparable; la medida limpia es la de la llamada suelta (5,3 s en P1 de T4-13).
