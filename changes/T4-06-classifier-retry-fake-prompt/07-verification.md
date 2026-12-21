# Verificación y revisión · T4-06 · Política de reintentos

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify T4-06`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 70.4 |
| lint | `npm run lint` | ok | 57.2 |
| format | `npm run format:check` | ok | 15.1 |
| unit | `npm run test:unit` | ok | 65.5 |
| db | `npm run test:db` | ok | 6.4 |
| e2e | `npm run test:e2e` | no aplica | 0 |
| build | `npm run build` | ok | 29.9 |
| audit | `npm audit --audit-level=high` | ok | 10.5 |
| harness | `node scripts/harness/cli.ts check --change T4-06` | ok | 5.4 |

Commit verificado: `dc13de77165e` · Árbol limpio: sí · Fecha (UTC): 2026-12-21T17:06:19Z
<!-- harness:gates:end -->

## 2. Criterios de aceptación

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| CA-1 | AT-09 · retry-schedule | cumple | gates ok sobre `dc13de77165e`: un acierto: 1 llamada, sin espera |
| CA-2 | AT-09 · retry-schedule | cumple | gates ok sobre `dc13de77165e`: 429 y acierto: 2 intentos, espera 1499 |
| CA-3 | AT-08, AT-09 · retry-schedule | cumple | gates ok sobre `dc13de77165e`: 3 errores reintentables: 3 llamadas, 2 esperas |
| CA-4 | AT-09 · retry-schedule | cumple | gates ok sobre `dc13de77165e`: refused y config_error no se reintentan |
| CA-5 | AT-09 · retry-accumulation | cumple | gates ok sobre `dc13de77165e`: retry-after 3000/3001, 0/null, tope de 7000 ms |
| CA-6 | AT-09 · retry-accumulation | cumple | gates ok sobre `dc13de77165e`: intentos, latencia y consumo acumulados |
| CA-7 | AT-09 · retry-accumulation | cumple | gates ok sobre `dc13de77165e`: excepción = provider_error sin su texto |
| CA-8 | AT-09 · retry-purity | cumple | gates ok sobre `dc13de77165e`: solo importa ./contract (lista exacta, P9) |
| CA-9 | TP-23 · fake-default | cumple | gates ok sobre `dc13de77165e`: clasificación por defecto |
| CA-10 | TP-23 · fake-rules | cumple | gates ok sobre `dc13de77165e`: prioridad id, asunto, marcador, default |
| CA-11 | TP-23 · fake-rules | cumple | gates ok sobre `dc13de77165e`: marcador válido e inválido (incluye `confidence=` vacío, P9) |
| CA-12 | TP-23 · fake-rules | cumple | gates ok sobre `dc13de77165e`: confianza redondeada; reglas inválidas, config_error |
| CA-13 | TP-23 · fake-spy-scenario | cumple | gates ok sobre `dc13de77165e`: callCount, calls, reset |
| CA-14 | TP-23 · fake-spy-scenario | cumple | gates ok sobre `dc13de77165e`: latencia simulada |
| CA-15 | TP-23 · fake-spy-scenario | cumple | gates ok sobre `dc13de77165e`: parseFakeScenario y FakeScenarioError |
| CA-16 | TP-23 · fake-purity | cumple | gates ok sobre `dc13de77165e`: imports exactos |
| CA-17 | AT-06 · prompt-system | cumple | gates ok sobre `dc13de77165e`: versión y SYSTEM_PROMPT igual a §5.1 |
| CA-18 | AT-06 · prompt-user-message | cumple | gates ok sobre `dc13de77165e`: plantilla de §5.2 y escape |
| CA-19 | AT-06 · prompt-user-message | cumple | gates ok sobre `dc13de77165e`: sin nombre, email, fecha ni id |
| CA-20 | AT-11 · prompt-injection | cumple | gates ok sobre `dc13de77165e`: MAIL-017 y correo sintético dentro de los delimitadores; esquema sin campo de estado (ver nota) |
| CA-21 | TP-13 · prompt-pool | cumple | gates ok sobre `dc13de77165e`: ningún correo del pool en el prompt |
| CA-22 | AT-06 · prompt-purity | cumple | gates ok sobre `dc13de77165e`: no importa nada |
| CA-23 | REV | cumple | gates ok sobre `dc13de77165e`: README: ver la salida de grep abajo |

**Notas.**

- CA-20: ningún correo del pool contiene `<` ni `>` (lo comprobó la revisión), así que la prueba de `MAIL-017` demuestra que su texto queda dentro de los delimitadores y el correo sintético con `</cuerpo>` y `<script>` es el que prueba el escape. El comportamiento exigido no cambia; solo la precondición del texto de CA-20.
- CA-22: la prueba exige que `prompt.ts` no importe nada, que es más estricto que la lista del criterio.
- CA-23, salida de `grep -c` sobre `README.md`: `clasificador-v1` 1, `&lt;` 1, `MAIL-017` 1, `TP-13` 1, `clasificador-v2` 1, `Pendiente (T4-03)` 0.

## 3. Definition of Done

DEFINITION_OF_DONE §2: criterios en verde con su prueba (§2 arriba); pruebas del camino de error en cada módulo (errores, marcadores inválidos, excepciones, escenarios rotos); ninguna prueba existente desactivada ni relajada; sin logs ni secretos; README actualizado (CA-23); especificación actualizada en TEST_PLAN §7 (C-07), AI_SPECIFICATION §5 y §7, con versión «pendiente» según la regla de carriles (solo `docs` y `harness` suben versión).

§3.3 (clasificador): cumple. Sin `next/*`, `server-only`, `ai` ni `@ai-sdk` (pruebas de pureza con lista exacta); al modelo solo llegan asunto y cuerpo; respuesta inválida fuera de los resultados; sin llamadas al modelo real. §3.6 (prompt): crea `clasificador-v1`, sin versión anterior; AT-38 lo hará T4-13 con este texto. No aplican §3.1, §3.2, §3.4 ni §3.5: sin migraciones, pantallas ni Server Actions.

## 4. Revisión de código

Veredicto: aprobado

Sin bloqueantes. Importantes: I1 (CA-20 y el pool sin `<`; resuelto con la nota de §2), I2 (pureza con lista exacta, resuelto en P9) e I3 (rellenar este fichero, resuelto). Menores: M3 (marcador con confianza vacía, resuelto en P9); M2 (tope de `retry-after` solo para `rate_limited`), M4 a M8 anotados como trabajo nuevo en `note` y en `08-completion.md`.

## 5. Revisión de seguridad

Veredicto: aprobado

Sin bloqueantes ni importantes. SEC-10, SEC-13, SEC-17, SEC-18, ReDoS e imports prohibidos revisados. Menores: S1 (normalizar `retryAfterMs` finito y no negativo, para T4-05), S2 (tope de `latencyMs` del escenario), S3 (ReDoS despreciable), S4 (`Object.hasOwn` en las reglas del falso). La comprobación de `VERCEL_ENV` queda para T4-08.

## 6. Ficheros fuera del alcance del plan

- `tests/unit/classifier/retry-helpers.ts` y `tests/unit/classifier/import-specifiers.ts`: ayudas de prueba compartidas por las pruebas del plan.
- `docs/ACCEPTANCE_TESTS.md`, `docs/AI_SPECIFICATION.md`, `docs/IMPLEMENTATION_PLAN.md` y `docs/TEST_PLAN.md`: los de la §7 de la especificación.
- `docs/TASK_BREAKDOWN.md`: nota del cambio agrupado en §1 y marcas de las fichas absorbidas; es documento de registro (HC-16).
- `README.md`: P8.
- `changes/**`: ficheros del propio cambio.
