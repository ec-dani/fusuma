---
name: ai-classification
description: Reglas del clasificador LLM de Fusuma. Contrato del clasificador (C-06), Vercel AI SDK con AI Gateway, esquema de salida y Zod, prompt versionado, defensa frente a inyección, errores y reintentos, logs sin contenido, clasificador falso para pruebas y evaluación con el modelo real. Úsala en el análisis de impacto y al implementar, probar o revisar cualquier cambio en src/server/classifier/, en el prompt, en el esquema, en la configuración del modelo, en los casos sintéticos o en el script de evaluación.
---

# ai-classification

La precisión del clasificador es el único criterio cuantitativo de la evaluación (R-05). Cualquier cambio en el prompt, el esquema, el modelo o sus opciones se trata como un cambio de comportamiento con su propia evidencia.

Referencias: AI_SPECIFICATION completo · AD-06, AD-07, AD-08, AD-11 · RF-07 a RF-15 · SEC-10, SEC-13, SEC-17, SEC-18 · DEFINITION_OF_DONE §3.3, §3.6 · TEST_PLAN §8.

## 1. Análisis de impacto: preguntas obligatorias

Responde en `02-impact.md` § Clasificador IA:

1. ¿Cambia la entrada del clasificador? Solo pueden entrar asunto y cuerpo (RF-07, A-27).
2. ¿Cambia el contrato C-06 (entrada, salida, errores, efectos)? Si está congelado, primero AI_SPECIFICATION §1.
3. ¿Cambia el texto del prompt, el esquema, el modelo, `reasoning`, `providerOptions` o los parámetros de la llamada? Entonces: versión del prompt nueva, AT-38 repetida y, si es después de T7-04, AT-39 (DEFINITION_OF_DONE §3.6).
4. ¿Afecta a alguna defensa de AI_SPECIFICATION §6?
5. ¿Añade algo a los logs? Nunca asunto, cuerpo ni respuesta del modelo (SEC-13).
6. ¿Introduce llamadas al modelo real en algún camino de CI? Está prohibido.

## 2. Arquitectura que no se negocia

- El clasificador es una interfaz con dos implementaciones: la real sobre AI SDK y la falsa para pruebas (AD-08). Ninguna otra parte importa `ai` ni `@ai-sdk/*` (lo bloquea el lint de T1-03).
- `src/server/classifier/` no importa `next/*` ni `server-only` (ARCHITECTURE §4): lo usan también los scripts.
- El clasificador no tiene efectos: no toca la base de datos. Quien lo llama aplica el resultado con `apply_ticket_classification` o `record_classification_failure` (AI_SPECIFICATION §1, AD-06).
- Modelo por `CLASSIFIER_MODEL` (`creador/modelo`) a través de AI Gateway, sin valor por defecto; las opciones propias del modelo, si existen, en un único módulo (AI_SPECIFICATION §2.1, §3.1).
- `maxRetries` del SDK a 0: los reintentos los controla el clasificador, hasta 3 intentos con esperas de 1 s y 3 s más variación (AI_SPECIFICATION §7).
- El clasificador falso no arranca cuando `VERCEL_ENV === 'production'` (DP-04, SEC-18).

## 3. Prompt y esquema

- El prompt de AI_SPECIFICATION §5 se implementa literal. Cualquier cambio de texto sube la versión (`clasificador-v2`…) y se documenta en AI_SPECIFICATION y en el README con el resultado de la evaluación.
- Instrucciones solo en el mensaje de sistema; el correo solo en el mensaje de usuario, dentro de las etiquetas y con `<` y `>` escapados (AI_SPECIFICATION §5.2, §6).
- Ningún correo del pool (`data/emails.json`) en el prompt ni en ejemplos (TP-13, R-06). Como mucho cuatro ejemplos sintéticos, documentados.
- Esquema con `motivo` primero, `categoria` como enumerado cerrado y `confianza` en [0, 1], sin propiedades adicionales ni ningún campo de estado (AI_SPECIFICATION §4). El enumerado coincide con `categories.code` (T4-11).
- Toda salida se valida con Zod al recibirla; cualquier fallo es `invalid_output`.

## 4. Errores y reintentos

Traduce los errores con los tipos y la `finishReason` de AI SDK, no con los de un proveedor (AI_SPECIFICATION §7):

| Código | Se reintenta |
| --- | --- |
| `invalid_output`, `timeout`, `rate_limited`, `provider_error` | Sí |
| `refused` | No |
| `config_error` | No, y detiene el lote |

La respuesta inválida del modelo no se guarda en ninguna tabla ni log (RN-09).

## 5. Pruebas

| Nivel | Qué | Con qué |
| --- | --- | --- |
| U | Construcción del mensaje, escape de delimitadores, que no se envía el remitente, validación y normalización del esquema, traducción de errores, política de reintentos, logs sin contenido | Modelo simulado de AI SDK o clasificador falso; reloj inyectado para las esperas |
| U, DB, E2E | Todo lo que usa clasificación (importación, alta manual, interfaz) | Clasificador falso (C-07), programado por asunto o id externo |
| EVAL | Precisión con el modelo real | `npm run eval:classifier`; nunca en CI |

En TDD, la prueba en RED usa siempre el modelo simulado o el falso: nunca dependas del modelo real para ver una prueba fallar o pasar.

## 6. Evaluación con el modelo real

- Conjunto sintético (`tests/fixtures/classifier-cases.json`, 32 casos, etiquetas revisadas por Dani, DP-14): ≥ 90 % y 3 de 3 inyecciones (AT-38). Se repite con cada cambio de prompt, esquema, modelo u opciones.
- Pool: una vez con el modelo elegido, solo con el sintético en verde (T7-04): ≥ 45 de 50 y `MAIL-017` en `acceso` (AT-39).
- Si no se llega: se analizan los errores por tipo, se corrige la regla general y se añaden casos sintéticos de ese tipo. **No se ajusta el prompt caso a caso contra el pool** (IR-03).
- Número máximo de iteraciones el que fije la tarea; al agotarlo, se para y se escala a Dani (IR-02).
- Ejecutar la evaluación tiene coste real (SEC-17, IR-14) y usa credenciales de Dani: Claude no la lanza sin que Dani lo pida en ese momento. La evidencia (acierto, matriz de confusión, señalados, inválidas, latencias, coste) va al README y a `07-verification.md`.
