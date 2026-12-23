# Verificación y revisión · CHG-014 · Fijar OpenAI en el Gateway y tratar el filtro de contenido como refused

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify CHG-014`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 13 |
| lint | `npm run lint` | ok | 16.4 |
| format | `npm run format:check` | ok | 7.2 |
| unit | `npm run test:unit` | ok | 96.7 |
| db | `npm run test:db -- tests/db/tickets/import-cli.test.ts` | ok | 90.5 |
| e2e | `npm run test:e2e` | no aplica | 0 |
| build | `npm run build` | ok | 39.1 |
| audit | `npm audit --audit-level=high` | ok | 10.3 |
| harness-tests | `node --test (sin pruebas afectadas)` | no aplica | 0 |
| harness | `node scripts/harness/cli.ts check --change CHG-014` | ok | 5.5 |

Commit verificado: `5ac403fd14f8` · Árbol limpio: sí · Fecha (UTC): 2026-12-23T02:08:10Z
<!-- harness:gates:end -->

## 2. Criterios de aceptación

Ejecución de §1 sobre `5ac403fd14f8` (23/12/2026), repetida tras integrar `main` con T5-06 (la primera, sobre `3178ebfa3ab9`, también en verde). Los CA unitarios los cubren las pruebas de abajo en el gate `unit` (todo en verde); CA-6 es EVAL y lo ejecutó Claude con la autorización de Dani en el hilo.

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| CA-1 | AT-06 `live-purity.test.ts` | cumple | gate unit, `5ac403fd14f8` |
| CA-2 | AT-06 `live-call.test.ts` | cumple | gate unit |
| CA-3 | AT-09 `live-errors.test.ts` (400 con «content management policy» → `refused`, `attempts` 1; en mayúsculas, en la causa y con el estado en la causa) | cumple | gate unit |
| CA-4 | AT-09 `live-errors.test.ts` (422 con el texto, 400 con `content_filter`, 400 sin mensaje y con mensaje no textual → `config_error`) | cumple | gate unit |
| CA-5 | AT-09 y TP-05 `live-errors.test.ts` (el resultado no copia el mensaje del proveedor) | cumple | gate unit |
| CA-6 | AT-38 (EVAL) `probe-real.mts` | cumple | Salida literal abajo |
| CA-7 | AT-06 `pacing.test.ts` | cumple | gate unit |
| CA-8 | AT-06 `factory-pacing.test.ts` | cumple | gate unit |
| CA-9 | AT-04 `import-emails.test.ts` (valores `0`, `61`, `4.5`, ` 4`, `04`, vacío y `cuatro` salen con 2, antes de `Destino:`) | cumple | gate unit |
| CA-10 | AT-38 `eval/cli.test.ts` | cumple | gate unit |

**CA-6, salida literal (23/12/2026, `CLASSIFIER_MODEL=openai/gpt-5.4-nano`, `only: ["openai"]` y `disallowPromptTraining` desde `PROVIDER_OPTIONS`; primera ejecución a mano, con el código final de la rama y autorización de Dani):**

```text
SYN-30 esperada acceso obtenida {"categoria":"acceso","confianza":0.96}
MAIL-017 esperada acceso obtenida {"categoria":"acceso","confianza":0.97}
```

`task done P5` la repitió con el mismo comando y el mismo resultado (la sonda ya no imprime mensajes del proveedor). Antes, con `openai/gpt-5-mini`, el Gateway respondía 400 «No available providers match the 'only' filter: openai. Available providers are: azure».

**Fuera de este cambio:** la evaluación de 32 casos (AT-38) con el modelo nuevo y la de ritmo con el pool la repiten T4-13 y T7-04/T7-05. **DA-6:** con ritmo, `latencyMs` incluye la espera de `withPacing`; la latencia p50/p95 de `eval:classifier` no es comparable y la medida limpia es la de la llamada suelta.

## 3. Definition of Done

DEFINITION_OF_DONE §2 y §3.3 y §3.6 (cambio de opciones del modelo y de la traducción de errores):

- §2.1 Especificación: `docs/AI_SPECIFICATION.md`, `PRODUCT_SPEC`, `ARCHITECTURE`, `FUNCTIONAL_REQUIREMENTS`, `DEPLOYMENT_PLAN` y `TEST_PLAN` actualizados con versiones en «pendiente» (HC-16): cumple.
- §2.3 Pruebas: cada comportamiento con su prueba y camino de error; ninguna relajada, `factory-purity.test.ts` solo añade `./pacing`: cumple (gate unit).
- §2.4 Logs sin contenido: el mensaje del proveedor solo se compara en memoria y no se registra (TP-05): cumple.
- §2.5 README: documenta modelo y `CLASSIFIER_RATE_PER_MINUTE`: cumple (la línea 109 del README, de CHG-013, sigue diciendo gpt-5-mini y se actualiza en completion).
- §3.3 y §3.6 Clasificador: cambia el modelo y `providerOptions`; AT-38 con el modelo nuevo la repite T4-13 al reanudarse (anotado en `04-plan.md`) y AT-39 tras T7-04: pendiente de esas tareas, declarado.
- Contratos: C-03 y C-06 no cambian.

## 4. Revisión de código

Veredicto: aprobado

Sin bloqueantes. Importante I1 (la sonda imprimía el mensaje del proveedor): resuelto, `probe-real.mts` solo imprime nombre y estado del error. I2 (07 sin rellenar): resuelto con este documento. Menor M1 (DD-2 nombraba `content_filter`): corregido. M2 (`retryAfterMs: null` no se asierta en la tabla de `refused`): aceptado como está, `failure()` lo fija a `null` y no cambia ningún criterio; se anota para una pasada posterior. M3: sin acción.

## 5. Revisión de seguridad

Veredicto: aprobado

Sin bloqueantes ni importantes. Comprobados: `disallowPromptTraining` y `only` fijos y sin variable que los apague (SEC-17, R-16); el reconocimiento del filtro no copia ni registra el mensaje (SEC-13); `CLASSIFIER_RATE_PER_MINUTE` no entra en `parseAppConfig`, se valida antes de escribir en la base y los errores nombran solo la variable; sin secretos; sin modelo real en pruebas ni CI; el prompt y la defensa frente a inyección no cambian. Observación: `probe-real.mts` imprimía texto del proveedor en su rama de error; corregido (solo nombre y estado).

## 6. Ficheros fuera del alcance del plan

- `tests/unit/classifier/factory-purity.test.ts`: solo añade `./pacing` a la lista de importaciones permitidas de `factory.ts`; no relaja nada.
- `src/server/classifier/pacing.ts`: está en el plan, pero la función `parseRatePerMinute` (compartida por los dos scripts) es nueva; mismo alcance.
- `README.md`, `docs/PRODUCT_SPEC.md`, `docs/ARCHITECTURE.md`, `docs/FUNCTIONAL_REQUIREMENTS.md`, `docs/DEPLOYMENT_PLAN.md`, `docs/AI_SPECIFICATION.md`, `docs/TEST_PLAN.md`: documentos de §7 de la especificación (modelo, `only`, regla 6, ritmo) y README de registro.
- `changes/CHG-014-proveedor-openai-filtro/probe-real.mts`: sonda de P5, en la carpeta del cambio por ser de un solo uso.
- `changes/CHG-014-proveedor-openai-filtro/04-plan.md`: ajustado tras la aprobación (P5 con ruta relativa) sin tocar criterios.
- `changes/INDEX.md`: regenerado por el CLI.
