# Impact analysis · T4-12 · Elección del modelo (D-07)

> Fase 2. Qué toca el cambio, con ids y secciones concretas. Cada dimensión se responde o se marca «No aplica: <motivo>».

## Requisitos

Cumple RNF-03 y R-16 (los correos con datos personales no se usan para entrenar) y SEC-17 (control del gasto: el modelo elegido tiene coste conocido). No cambia ningún RF: la clasificación (RF-07 a RF-15) usa el mismo contrato.

## Arquitectura

Aplica AD-08 (el clasificador es una interfaz y solo `src/server/classifier/` conoce el proveedor) y ARCHITECTURE §4: toca únicamente `src/server/classifier/provider-options.ts` (el módulo único de AI_SPECIFICATION §3.1) y la configuración de ejemplo. Sin cambios en reglas de importación: el módulo sigue sin importar nada.

## Modelo de datos

No aplica: sin migraciones, funciones ni políticas.

## Seguridad

SEC-17 (Medio) y SECURITY_SPEC §4 regla 6; protege RNF-13 y R-16. No entra la clave secreta ni ninguna entrada nueva: la clave del Gateway la gestiona Dani y esta tarea no la lee. Superficie nueva: ninguna; se **reduce** la de proveedores que pueden recibir los correos. El 400 del Gateway cuando ningún proveedor cumple se traduce a `config_error` y detiene el lote (AI_SPECIFICATION §7, regla 6), para que un fallo de la condición no se silencie ni se reintente. Revisión de seguridad obligatoria: toca `src/server/classifier/` (HC-21).

## Clasificador IA

Cambia el modelo (`CLASSIFIER_MODEL=openai/gpt-5-mini`) y `providerOptions` (siempre `gateway.disallowPromptTraining: true`). AI_SPECIFICATION §3 y §3.1 dicen hoy «sin providerOptions por defecto»: se actualizan y suben de versión (v4). Según la skill `ai-classification`, cambiar modelo u opciones obliga a repetir la evaluación sintética (AT-38) y la del pool (AT-39): las hace T4-13 con la clave de Dani; este cambio no llama al modelo real. No cambian C-06, el prompt ni el esquema. Los logs no cambian (SEC-13).

## Funcionalidades afectadas

Ninguna pantalla cambia. AT-06 (pureza de `provider-options.ts`: «vacío por defecto») deja de ser cierto y se actualiza en este cambio; AT-43 (arranque en `live`) debe seguir en verde.

## Dependencias y contratos

Ninguna tarea pendiente: T4-01, T4-02 y T4-06 están fusionadas. Contratos usados sin cambios: C-03 (`CLASSIFIER_MODEL` es `creador/modelo`) y C-06. T4-13 (primera validación) depende de este cambio y de la clave de Dani.

## Riesgos

R-16 (el proveedor entrena con los datos) se mitiga con la opción del Gateway; riesgo nuevo: que el proveedor de `gpt-5-mini` no la cumpla y todas las llamadas devuelvan 400 (se vería como `config_error` en T4-13, antes de enviar correos reales; si ocurre no se quita la protección, se vuelve a elegir modelo). El plan gratuito del Gateway tiene límites por modelo sin cifra publicada, así que los 429 en lotes de 50 son probables: los reintentos y la concurrencia de `CLASSIFIER_CONCURRENCY` lo absorben (AI_SPECIFICATION §7); se vigilará en T4-13. IR-02 e IR-14 aplican a la evaluación, no a este cambio.

## Skills aplicadas

`ai-classification` (§1 preguntas 3 y 5, §2 y §6: opciones del modelo, repetir AT-38 y AT-39, sin llamadas al modelo real en CI) y `supabase-security` (sin superficie nueva ni secretos). Gracias a ellas se añadió la actualización de AI_SPECIFICATION y la comprobación del 400.
