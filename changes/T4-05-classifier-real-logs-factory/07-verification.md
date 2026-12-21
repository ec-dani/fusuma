# Verificación y revisión · T4-05 · Clasificador real sobre AI SDK y traducción de errores

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify T4-05`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 16.4 |
| lint | `npm run lint` | ok | 18.5 |
| format | `npm run format:check` | ok | 4.8 |
| unit | `npm run test:unit` | ok | 39.1 |
| db | `npm run test:db` | ok | 3.7 |
| e2e | `npm run test:e2e` | no aplica | 0 |
| build | `npm run build` | ok | 17.1 |
| audit | `npm audit --audit-level=high` | ok | 4.8 |
| harness | `node scripts/harness/cli.ts check --change T4-05` | ok | 1.9 |

Commit verificado: `7f1a9b843853` · Árbol limpio: sí · Fecha (UTC): 2026-12-21T20:39:17Z
<!-- harness:gates:end -->

## 2. Criterios de aceptación

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| CA-1 | AT-06 · `live-call.test.ts` (llamada y parámetros) | pasa | gate unit sobre `7f1a9b843853` |
| CA-2 | AT-06 · `live-call.test.ts` (éxito normalizado) | pasa | gate unit sobre `7f1a9b843853` |
| CA-3 | AT-43 · `live-call.test.ts` (modelId configurado y cadena sin cambios) | pasa | gate unit sobre `7f1a9b843853` |
| CA-4 | AT-06 · `live-call.test.ts` (onWarnings) | pasa | gate unit sobre `7f1a9b843853` |
| CA-5 | AT-09 · `live-errors.test.ts` (salida inválida, length, content-filter) | pasa | gate unit sobre `7f1a9b843853` |
| CA-6 | AT-09 · `live-errors.test.ts` (timeout, 408) | pasa | gate unit sobre `7f1a9b843853` |
| CA-7 | AT-09 · `live-errors.test.ts` (429 y retry-after, también en la causa) | pasa | gate unit sobre `7f1a9b843853` |
| CA-8 | AT-09 · `live-errors.test.ts` (4xx, nombres del Gateway sin estado, Gateway con causa 429/408/500 tras P8) | pasa | gate unit sobre `7f1a9b843853` |
| CA-9 | AT-09, TP-05 · `live-errors.test.ts` (provider_error, sin texto del error, sin rechazo) | pasa | gate unit sobre `7f1a9b843853` |
| CA-10 | AT-06 · `live-purity.test.ts` | pasa | gate unit sobre `7f1a9b843853` |
| CA-11 | AT-09 · `retry-limits.test.ts` (tope solo con rate_limited) | pasa | gate unit sobre `7f1a9b843853` |
| CA-12 | AT-09 · `retry-limits.test.ts` (NaN, Infinity, negativo) | pasa | gate unit sobre `7f1a9b843853` |
| CA-13 | AT-08 · `retry-on-attempt.test.ts` | pasa | gate unit sobre `7f1a9b843853` |
| CA-14 | TP-05 · `log-line.test.ts` | pasa | gate unit sobre `7f1a9b843853` |
| CA-15 | TP-05 · `factory-logs.test.ts` (sin contenido en éxito, fallo y aviso) | pasa | gate unit sobre `7f1a9b843853` |
| CA-16 | AT-08 · `factory-logs.test.ts` (3 líneas) | pasa | gate unit sobre `7f1a9b843853` |
| CA-17 | TP-05 · `log-line.test.ts` (línea de avisos) | pasa | gate unit sobre `7f1a9b843853` |
| CA-18 | TP-05 · `log-line.test.ts` (destino que falla, console.info) | pasa | gate unit sobre `7f1a9b843853` |
| CA-19 | TP-05 · `log-purity.test.ts` | pasa | gate unit sobre `7f1a9b843853` |
| CA-20 | AT-43 · `factory-modes.test.ts` (modo fake) | pasa | gate unit sobre `7f1a9b843853` |
| CA-21 | AT-43 · `factory-modes.test.ts` (modo live compuesto) | pasa | gate unit sobre `7f1a9b843853` |
| CA-22 | AT-43 · `factory-singleton.test.ts` | pasa | gate unit sobre `7f1a9b843853` |
| CA-23 | AT-43 · `factory-purity.test.ts` | pasa | gate unit sobre `7f1a9b843853` |

Requisito de proceso: la documentación de `ai` 7.1.15 usada (`node_modules/ai/docs/03-ai-sdk-core/55-testing.mdx`, `generateText` y errores de `ai`) se enlaza en `08-completion.md` y en el PR.

## 3. Definition of Done

Cumple DEFINITION_OF_DONE §2 y §3.3 (clasificador):

- Pruebas por criterio, con camino de error, y ninguna prueba existente tocada ni desactivada: el diff de `tests/` solo añade ficheros (gate unit en verde sobre `7f1a9b843853`).
- Sin dependencias nuevas (`package.json` sin cambios); `npm audit` en verde.
- Logs sin contenido (SEC-13): CA-14 a CA-18 y revisión de seguridad.
- Sin llamadas al modelo real: todo con `MockLanguageModelV4` y `generate` inyectado.
- Docs: AI_SPECIFICATION §3, §7 y §10, IMPLEMENTATION_PLAN (DP-08) y TEST_PLAN §7 en la §7 de la especificación, versión «pendiente»; ninguna otra versión cambia.
- README: no cambia el arranque ni las variables. No aplica.
- Evaluación con el modelo real (`eval:classifier`): no aplica a este cambio; la lanza Dani cuando lo pida (T4-10).

## 4. Revisión de código

Veredicto: aprobado

- I1 (importante): un `GatewayError` envuelto con estado 429, 408 o 5xx en la causa acababa en `config_error`. Resuelto en P8 con prueba en RED previa; la regla por nombre solo vale sin estado HTTP.
- I2: las secciones de este fichero estaban sin rellenar; ya están.
- M1: `factory.ts` se tocó en P7 (ver §6).
- M2 (nota): `String(config.model)` solo se usa con la cadena de la configuración; la factoría siempre la pasa. Sin acción.

## 5. Revisión de seguridad

Veredicto: aprobado

- S1: todo 4xx salvo 408, 409 y 429 es `config_error` y detiene el lote; es la regla de AI_SPECIFICATION §7 y la decisión DA-7 (pendiente de Dani). El llamador que trata `config_error` como parada es de otra tarea (T4-10 y el flujo de importación).
- S2: el código nunca copia `error.message`, así que no puede filtrar texto de AI Gateway.
- Verificado: SEC-13 (campos explícitos, sin volcar resultado ni error), SEC-17 y SEC-18 (la comprobación de `VERCEL_ENV` sigue en config, sin tocar), inyección de prompt (escape, nada del contexto al modelo), sin secretos ni modelo real en pruebas.

## 6. Ficheros fuera del alcance del plan

- `src/server/classifier/factory.ts`: lo crea P6 (T4-08) y P7 lo ajusta solo para quitar el import de `ai` (tipos tomados de `live.ts`), necesario para CA-23.
- `src/server/classifier/retry.ts` y `tests/unit/classifier/retry-*.test.ts`: ajustes de P3 y P4 previstos en el plan.
- `tests/unit/classifier/live-helpers.ts`: ayudante de pruebas de P1.
