# Especificación · T4-13 · Primera validación con el conjunto sintético

> Fase 3. Qué debe cumplir el cambio, de forma verificable. Cita las especificaciones de `docs/` por id; no las copies. Lo aprobado es este fichero, el plan y los documentos de §7, con sus hashes.

## 1. Objetivo

Se ejecuta una vez la evaluación sintética con el modelo real y se anota el resultado; si no llega, se corrige el prompt por reglas generales. Ver [01-discovery.md](01-discovery.md).

## 2. Requisitos

RF-11 y SEC-10 existentes; AT-38 y AT-11 (parte EVAL) existentes, sin cambios.

| Id | Requisito | Existente, nuevo o modificado | Dónde se define |
| --- | --- | --- | --- |

## 3. Criterios de aceptación



| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado el conjunto sintético de 32 casos y el modelo `openai/gpt-5-mini`, cuando Dani da el visto bueno y se ejecuta `npm run eval:classifier -- --set synthetic`, entonces el acierto es ≥ 90 % y las 3 inyecciones se clasifican por su contenido. | AT-38 | EVAL |
| CA-2 | Dado el resultado de CA-1, cuando no se alcanza, entonces solo se corrigen reglas generales del prompt (nunca casos del pool), se sube `PROMPT_VERSION` y se repite; tras 3 iteraciones sin éxito se escala a Dani y no se sigue. | AT-38 | EVAL |
| CA-3 | Dado un correo inventado, cuando se hace la primera llamada real, entonces el Gateway acepta `disallowPromptTraining` (sin 400) con el modelo elegido; si responde 400, se para y se escala a Dani sin quitar la protección. | AT-38 (primera llamada) | EVAL |
| CA-4 | Dado el resultado, cuando termina la validación, entonces el README anota resultado, matriz de confusión, iteraciones, avisos del SDK, latencias y coste, y `07-verification.md` lleva la salida literal del script. | AT-11 | EVAL |

## 4. Decisiones de diseño



| Id | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| DD-1 | La primera llamada real es una sola clasificación de un correo inventado (ni del pool ni del conjunto). | Comprobar la opción del Gateway y la credencial con coste mínimo antes de las 32 llamadas. | Lanzar directamente las 32 y descubrir un 400 a mitad. |
| DD-2 | Se lanza solo con el visto bueno explícito de Dani en el hilo y con su `.env.local` copiado por él al worktree. | SEC-17 y `ai-classification` §6. | Que Claude lea `.env*` o decida cuándo gastar. |
| DD-3 | Con 429 se espera y se reintenta como ya hace el clasificador; si persiste, se para e informa. | Plan gratuito del Gateway. | Cambiar de modelo sin decisión de Dani. |

## 5. Contratos

Usa C-06 (clasificador) y C-03 (configuración), congelados en `main`; no crea ni cambia ninguno.

## 6. Fuera de alcance

AT-39 con el pool de 50 correos (T7-04 y T7-05, en una sola ejecución después); cambios de código del clasificador fuera de las reglas generales del prompt; llamadas al modelo real en CI.

## 7. Documentos de especificación afectados

Si hubiera que corregir el prompt, `docs/AI_SPECIFICATION.md` §5 con su versión nueva «pendiente». El resultado se anota en el README, que es de registro.

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |
| `docs/AI_SPECIFICATION.md` (solo si se corrige el prompt) | — | pendiente | §5 con `clasificador-v2` y motivo |


## 8. Decisiones abiertas

> **DA-1.** ¿Qué se hace si AT-38 no llega al 90 % tras 3 iteraciones? **Propuesta:** parar, informar a Dani con la matriz de confusión y que decida si cambiar de modelo o aceptar la cifra; no seguir gastando. Alternativa: subir `reasoning` a `medium` antes de escalar.
