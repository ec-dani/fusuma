# Plan · T4-05 · Clasificador real, logs y factoría

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Tras la aprobación se puede ajustar (añadir una tarea, partirla, cambiar sus ficheros) sin reabrir, mientras no cambien los criterios de aceptación; `task start` sincroniza `state.md`. El progreso se registra en `state.md` y `06-tdd-log.md`.

## 1. Estrategia

Orden del carril: intento real (T4-05, P1 y P2), ajustes de los reintentos que el intento real necesita (P3, de T4-05), logs (T4-07, P4 y P5) y factoría (T4-08, P6 y P7). Todo es unitario con el modelo simulado de AI SDK (`MockLanguageModelV4` de `ai/test`), el falso y relojes y destinos de log falsos; sin red. La primera tarea de cada módulo crea el fichero, así que su RED es real (el módulo no existe). Las pruebas de importaciones usan la lista exacta de especificadores, también los `./`, con el ayudante `import-specifiers.ts` de T4-06. Cada commit y el PR citan el cambio `T4-05` y nombran la tarea del backlog en el cuerpo; al cerrar, las fichas de T4-07 y T4-08 quedan «hecha en el cambio T4-05».

## 2. Tareas

### P1 · [T4-05] Intento real: llamada, parámetros, resultado de éxito y pureza

- **Depende de:** —
- **Ficheros:** `src/server/classifier/live.ts`, `src/server/classifier/provider-options.ts`, `tests/unit/classifier/live-helpers.ts`, `tests/unit/classifier/live-call.test.ts`, `tests/unit/classifier/live-purity.test.ts`
- **Pruebas:** AT-06, AT-43
- **Comando:** `npm run test:unit -- tests/unit/classifier/live-call.test.ts tests/unit/classifier/live-purity.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** CA-1, CA-2, CA-3, CA-4 y CA-10 en verde. RED: `live.ts` no existe.

### P2 · [T4-05] Intento real: traducción de errores a los seis códigos

- **Depende de:** P1
- **Ficheros:** `src/server/classifier/live.ts`, `tests/unit/classifier/live-errors.test.ts`
- **Pruebas:** AT-09, TP-05
- **Comando:** `npm run test:unit -- tests/unit/classifier/live-errors.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** CA-5, CA-6, CA-7, CA-8 y CA-9 en verde. RED: un error del modelo hace rechazar la promesa o no se traduce.

### P3 · [T4-05] Reintentos: tope de `retry-after` solo para `rate_limited` y valores no válidos

- **Depende de:** P2
- **Ficheros:** `src/server/classifier/retry.ts`, `tests/unit/classifier/retry-limits.test.ts`
- **Pruebas:** AT-09
- **Comando:** `npm run test:unit -- tests/unit/classifier/retry-limits.test.ts tests/unit/classifier/retry-accumulation.test.ts tests/unit/classifier/retry-schedule.test.ts tests/unit/classifier/retry-purity.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** CA-11 y CA-12 en verde, y las pruebas de T4-06 de reintentos siguen verdes. RED: un `timeout` con `retryAfterMs` de 5000 no se reintenta y un `NaN` rompe la espera.

### P4 · [T4-07] Reintentos: gancho `onAttempt`

- **Depende de:** P3
- **Ficheros:** `src/server/classifier/retry.ts`, `tests/unit/classifier/retry-on-attempt.test.ts`
- **Pruebas:** AT-08
- **Comando:** `npm run test:unit -- tests/unit/classifier/retry-on-attempt.test.ts tests/unit/classifier/retry-purity.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** CA-13 en verde. RED: `onAttempt` no se llama.

### P5 · [T4-07] Línea de log, línea de avisos y destino que falla

- **Depende de:** P4
- **Ficheros:** `src/server/classifier/log.ts`, `tests/unit/classifier/log-line.test.ts`, `tests/unit/classifier/log-purity.test.ts`
- **Pruebas:** TP-05
- **Comando:** `npm run test:unit -- tests/unit/classifier/log-line.test.ts tests/unit/classifier/log-purity.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** CA-14, CA-17, CA-18 y CA-19 en verde. RED: `log.ts` no existe.

### P6 · [T4-08] Factoría: modo `fake`, modo `live` compuesto y log sin contenido

- **Depende de:** P5
- **Ficheros:** `src/server/classifier/factory.ts`, `tests/unit/classifier/factory-modes.test.ts`, `tests/unit/classifier/factory-logs.test.ts`
- **Pruebas:** AT-43, TP-05, AT-08
- **Comando:** `npm run test:unit -- tests/unit/classifier/factory-modes.test.ts tests/unit/classifier/factory-logs.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** CA-15, CA-16, CA-20 y CA-21 en verde. RED: `factory.ts` no existe.

### P7 · [T4-08] `getClassifier()`: una instancia por proceso y pureza de la factoría

- **Depende de:** P6
- **Ficheros:** `src/server/classifier/index.ts`, `tests/unit/classifier/factory-singleton.test.ts`, `tests/unit/classifier/factory-purity.test.ts`
- **Pruebas:** AT-43
- **Comando:** `npm run test:unit -- tests/unit/classifier/factory-singleton.test.ts tests/unit/classifier/factory-purity.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** CA-22 y CA-23 en verde, y el enlace de la documentación de `ai` anotado en `07-verification.md` §6 y en el PR. RED: `index.ts` no existe.

### P8 · [T4-05] Errores del Gateway con estado: la regla por nombre solo sin `statusCode`

Hallazgo I1 del code-reviewer: un `GatewayError` envuelto con causa 429 o 5xx acabaría en `config_error` y detendría el lote.

- **Depende de:** P2
- **Ficheros:** `src/server/classifier/live.ts`, `tests/unit/classifier/live-errors.test.ts`
- **Pruebas:** AT-09
- **Comando:** `npm run test:unit -- tests/unit/classifier/live-errors.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** CA-8 en verde con un `GatewayError` de causa 429 (`rate_limited`), de causa 500 (`provider_error`) y de causa 408 (`timeout`). RED: hoy dan `config_error`.

## 3. Orden y paralelismo

P1 → P2 → P3 → P4 → P5 → P6 → P7 → P8, en serie: dentro de un cambio va una tarea en curso a la vez, y cada tarea usa el fichero de la anterior. P3 y P4 podrían ir antes de P1 si se bloqueara el intento real, porque solo tocan `retry.ts`.

## 4. Riesgos del plan

| Riesgo | Qué se hará |
| --- | --- |
| Los errores reales del Gateway no coinciden con los simulados. | Los casos de CA-6 a CA-8 construyen objetos con `statusCode`, `name` y `responseHeaders` como los de `APICallError` y `GatewayError` de la versión instalada; se enlaza su documentación en el PR (CA-24). La evaluación con el modelo real (T4-13) lo confirma. |
| `MockLanguageModelV4` cambia su forma en otra versión de `ai`. | `ai` va fijada en 7.1.15; si cambia, es un cambio `deps`. |
| `index.ts` importa `server-only` vía `../config`. | La prueba de `getClassifier` simula `../config` con `vi.mock`; la lógica de composición vive en `factory.ts`, que no lo importa. |
| El cambio es largo (7 tareas, 23 criterios). | Si a mitad hay un hallazgo grande, se parte: lo hecho y revisado va en este cambio y el resto en otro, con `reopen`. |

## 5. Definition of Done aplicable

- §2 completa. §2.5: README sin cambios (la sección del modelo la escribe T4-12).
- §3.3 (clasificador): sin `next/*` ni `server-only` fuera de `index.ts`, que lo hereda de `../config`; al clasificador solo llegan asunto y cuerpo; respuesta inválida fuera de resultados y logs; sin llamadas al modelo real.
- §3.6 (prompt, esquema o modelo): ni el prompt ni el esquema cambian; el modelo sigue sin elegir (D-07).
- Revisión de seguridad obligatoria: toca `src/server/classifier/**`.

## 6. Revisión previa

spec-reviewer (1.ª pasada): 7 bloqueantes (errores del Gateway sin `statusCode`, cabeceras en `cause`, orden de `finishReason`, API de avisos, AT-06 completa, id de CA-24, asignación del fichero de escenarios) y observaciones, todos aplicados en spec, plan y AI_SPECIFICATION; DA-4 y DA-7 quedan para Dani.
