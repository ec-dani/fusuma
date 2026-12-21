# Impact analysis · T4-05 · Clasificador real, logs y factoría

> Fase 2. Qué toca el cambio, con ids y secciones concretas.

## Requisitos

| Id | Cómo lo toca |
| --- | --- |
| RF-07 · RN-03 | Lo cumple: el intento real envía asunto y cuerpo con `buildUserMessage`; nada más. |
| RF-08 | Lo cumple: salida estructurada de las tres propiedades con `Output.object`. |
| RF-10 · RF-38 | Lo cumple en la parte del clasificador: errores traducidos a seis códigos; reintentos de T4-06 compuestos en la factoría. |
| RNF-03 | Lo cumple: modelo por `CLASSIFIER_MODEL` (`creador/modelo`) sin tocar código; `model_id` es el de la respuesta. |
| RNF-13 · SEC-13 | Lo cumple: una línea JSON por llamada, sin asunto, cuerpo ni respuesta del modelo (TP-05). |
| SEC-10 | Lo apoya: la llamada real usa el prompt de T4-03 sin herramientas. |
| SEC-18 | Lo apoya: la factoría lee la configuración validada; `CLASSIFIER_MODE=fake` con `VERCEL_ENV=production` ya no arranca (T1-05). |

Ningún requisito cambia ni queda en riesgo.

## Arquitectura

- AD-08: la factoría es la única puerta para obtener un `Classifier`; solo `live.ts` importa `ai`. El lint de T1-03 ya prohíbe `ai` fuera de la carpeta del clasificador.
- ARCHITECTURE §4: tres módulos nuevos en `src/server/classifier/`: `live.ts` (intento real y traducción de errores), `log.ts` (línea de log) y `index.ts` (factoría). `live.ts` y `log.ts` no importan `next/*` ni `server-only`. `index.ts` es el único que importa la configuración (`../config`, que lleva `server-only`), así que los scripts que quieran el clasificador sin Next construyen `createLiveClassifier` directamente.
- AD-06 y AD-07: no los toca.

## Modelo de datos

No aplica. `model_id` y `classification_attempts` los guarda T3-06/T3-07 con lo que devuelva el clasificador.

## Seguridad

- SEC-13, RN-09: ni los logs ni los resultados de error llevan texto del correo ni del modelo. La traducción de errores no copia mensajes del SDK. Prueba TP-05 con centinelas en asunto, cuerpo y respuesta inválida.
- SEC-10: la llamada real no usa herramientas; el mensaje de usuario sale de `buildUserMessage`.
- SEC-17: `maxOutputTokens` 2.000, `timeout` 30 s, `maxRetries` 0; los reintentos acotados de T4-06.
- SEC-18 y secretos: el módulo no lee `process.env`; recibe modelo y razonamiento por parámetro. La clave del Gateway no se toca (OIDC o `AI_GATEWAY_API_KEY` en el entorno, fuera del código).
- **Revisión de seguridad: obligatoria** (`src/server/classifier/**`).

## Clasificador IA

1. **Entrada:** no cambia (RF-07).
2. **Contrato C-06:** no cambia. Un resultado de error lleva `retryAfterMs` y los tokens de la llamada.
3. **Prompt, esquema, modelo, `reasoning`, `providerOptions` o parámetros:** el prompt y el esquema no cambian de texto ni de versión (`clasificador-v1`). Se **añade** la configuración de la llamada de §3 (`reasoning`, `maxOutputTokens` 2.000, `timeout` 30 s, `maxRetries` 0, sin muestreo, `providerOptions` vacío en un único módulo). Es la primera llamada real, no cambia un comportamiento ya medido; AT-38 la hará T4-13.
4. **Defensas de §6:** sin herramientas y salida cerrada; el resto ya lo da T4-03.
5. **Logs:** se añade el log de §10 (nunca contenido).
6. **Modelo real en CI:** no; modelo simulado de AI SDK (`MockLanguageModelV4`) y el falso.

## Funcionalidades afectadas

Ninguna pantalla. Consumidores: T5-01, T5-02, T4-10, T7-04. Las pruebas de T4-06 cambian si se toca `retry.ts` (DA-3): sus pruebas actuales siguen valiendo.

## Dependencias y contratos

- **Dependencias en `main`:** T1-05 (`getConfig`, `ClassifierConfig`), T4-02 (esquema), T4-03 (prompt), T4-04 (falso), T4-06 (reintentos), T4-01 (contrato).
- **Contratos que usa:** C-03, C-06, C-07. **Crea:** ninguno.
- **Dependencia externa:** `ai` 7.1.15 ya instalada; **no se añade ninguna** (DP-15). Se confirma con `package.json`.
- **Choques con otros carriles:** ninguno. Solo `src/server/classifier/` y `tests/unit/classifier/`. Si se necesita un script en `package.json` no se toca.

## Riesgos

| Riesgo | Aplica | Mitigación |
| --- | --- | --- |
| La traducción de errores depende de los tipos de `ai` 7.1.15 y de `@ai-sdk/gateway`, que pueden variar. | Sí | Usar solo las clases y guardas exportadas por `ai`; un caso por código con el modelo simulado; el PR enlaza la documentación de la versión instalada (R-14). |
| Un log con contenido. | Baja, impacto alto | TP-05 con centinelas; el log se construye con campos explícitos, nunca con el objeto de resultado ni de error. |
| El cambio es largo (3 tareas + ajuste de retry). | Sí | Orden T4-05 → T4-07 → T4-08; si algo no encaja, se parte antes de aprobar. |
| `getClassifier()` con estado de proceso. | Baja | Una instancia por proceso con función de reinicio solo para pruebas. |

## Skills aplicadas

`dev-flow`; `ai-classification` (§2, §4 y §5); `.claude/rules/classifier.md`; `tdd-workflow`; `supabase-security`: no aplica.
