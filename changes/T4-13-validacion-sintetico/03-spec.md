# Especificación · T4-13 · Primera validación con el conjunto sintético

> Fase 3. Qué debe cumplir el cambio, de forma verificable. Cita las especificaciones de `docs/` por id; no las copies. Lo aprobado es este fichero, el plan y los documentos de §7, con sus hashes.

## 1. Objetivo

Se ejecuta una vez, con el modelo real y con el visto bueno de Dani, la evaluación sintética de 32 casos y se anota el resultado; si no se alcanza, se informa y se escala. Ver [01-discovery.md](01-discovery.md).

## 2. Requisitos

| Id | Requisito | Existente, nuevo o modificado | Dónde se define |
| --- | --- | --- | --- |
| RF-11 | Clasificación con LLM y su objetivo de precisión | Existente, sin cambios | `docs/FUNCTIONAL_REQUIREMENTS.md` |
| SEC-10 | Defensa frente a inyección y datos personales (crítico) | Existente, sin cambios | `docs/SECURITY_SPEC.md` |
| AT-38 / AT-11 | Evaluación sintética (la parte de `MAIL-017` de AT-11 es del pool y la cubre T7-04) | Existentes, sin cambios | `docs/ACCEPTANCE_TESTS.md` |

## 3. Criterios de aceptación

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado el conjunto sintético de 32 casos y `openai/gpt-5-mini`, cuando Dani da el visto bueno y se ejecuta `npm run eval:classifier -- --set synthetic`, entonces el script sale con código 0: acierto ≥ 90 % y 3 de 3 inyecciones (el informe lo muestra como «inyecciones 3/3»). | AT-38 | EVAL |
| CA-2 | Dado que CA-1 no se alcanza, cuando termina la ejecución, entonces no se cambia el prompt dentro de T4-13: se anotan la matriz de confusión y los fallos y se escala a Dani (DA-2). | AT-38 | EVAL |
| CA-3 | Dada una clasificación de un correo inventado, cuando se hace la primera llamada real, entonces el Gateway no responde 400 por `disallowPromptTraining`; si responde 400, 401 o 429 persistente, se para y se informa a Dani sin quitar la protección ni imprimir credenciales. | AT-38 (primera llamada) | EVAL |
| CA-4 | Dado el resultado, cuando termina la validación, entonces la salida literal de la primera llamada y de la evaluación (resultado, matriz de confusión, avisos del SDK, latencias y coste si hay precio) queda en `07-verification.md` y sin datos de correos ni credenciales en logs (SEC-13). | AT-11 | EVAL |
| CA-5 | Dado el resultado, cuando se cierra el cambio, entonces el README anota resultado, iteraciones y avisos del SDK. | AT-11 (parte sintética) | REV |

## 4. Decisiones de diseño

| Id | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| DD-1 | La primera llamada es un único comando de un solo uso (`npx tsx --env-file-if-exists=.env.local -e "<una clasificación de un correo inventado>"` con `createClassifier` y `parseClassifierConfig`), sin dejar fichero ni código en el repositorio. | Comprobar credencial y opción del Gateway con coste mínimo y sin código sin RED. | Añadir `--set probe` al script, con TDD, para una sola llamada. |
| DD-2 | Se lanza solo con el visto bueno explícito de Dani en el hilo y con su `.env.local` copiado por él al worktree; nadie lee ni imprime `.env*` ni `process.env`. | SEC-17 y `ai-classification` §6. | Que Claude lea `.env*` o decida cuándo gastar. |
| DD-3 | Con 429 se espera y se reintenta como ya hace el clasificador; si persiste, se para e informa. | Plan gratuito del Gateway. | Cambiar de modelo sin decisión de Dani. |
| DD-4 | La salida literal va a `07-verification.md` en verification; hasta entonces se guarda sin datos sensibles en un fichero local ignorado por git, no en el repositorio. | `07-verification.md` solo se escribe en verification. | Fichero `eval-output.md` versionado. |

## 5. Contratos

Usa C-06 (clasificador) y C-03 (configuración), congelados en `main`; no crea ni cambia ninguno.

## 6. Fuera de alcance

El pool de 50 correos y `MAIL-017` (AT-39 y la parte del pool de AT-11: T7-04 y T7-05, en una sola ejecución después); cambiar el prompt (DA-2); llamar al modelo real en CI.

## 7. Documentos de especificación afectados

Ninguno.

## 8. Decisiones abiertas

> **DA-1.** ¿Qué se hace si AT-38 no llega al 90 %? **Propuesta:** parar, informar a Dani con la matriz de confusión y que decida; no seguir gastando. Alternativa: subir `reasoning` a `medium` antes de escalar.

> **DA-2.** ¿Dónde va la corrección del prompt si hace falta? **Propuesta:** en un cambio aparte (tipo `feature` con su especificación y `AI_SPECIFICATION` §5 con `clasificador-v2`), y T4-13 se queda en medir y escalar. Alternativa: reabrir esta especificación para incluir una tarea con TDD.

> **DA-3.** ¿Quién da los precios por millón de tokens de `openai/gpt-5-mini`? **Propuesta:** Dani los pasa o el coste se anota de la factura del Gateway; el comando lleva `--price-in/--price-out` solo si los hay.

> **DA-4.** ¿El README se anota en `completion`? **Propuesta:** sí (CA-5, es de registro y solo se escribe en esa fase).
