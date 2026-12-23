# Verificación y revisión · T4-13 · Primera validación con el conjunto sintético

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify T4-13`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 32.5 |
| lint | `npm run lint` | ok | 65.7 |
| format | `npm run format:check` | ok | 14.7 |
| unit | `npm run test:unit` | ok | 66.6 |
| db | `npm run test:db (sin pruebas relacionadas)` | no aplica | 0 |
| e2e | `npm run test:e2e` | no aplica | 0 |
| build | `npm run build` | ok | 37.9 |
| audit | `npm audit --audit-level=high` | ok | 4.7 |
| harness-tests | `node --test (sin pruebas afectadas)` | no aplica | 0 |
| harness | `node scripts/harness/cli.ts check --change T4-13` | ok | 1.4 |

Commit verificado: `87e5a0f2cd33` · Árbol limpio: sí · Fecha (UTC): 2026-12-23T03:12:46Z
<!-- harness:gates:end -->

## 2. Criterios de aceptación

Gates sobre `87e5a0f2cd33` (23/12/2026): verdes los aplicables. Esta tarea no cambia código; CA-1 a CA-4 son EVAL y los ejecutó Claude con la autorización de Dani en el hilo.

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| CA-1 | AT-38 (EVAL) | cumple: 32 de 32, 3 de 3 inyecciones, exit 0 | Salida literal abajo; commit de la evidencia `34bbb08` |
| CA-2 | AT-38 | no se activó: el criterio se cumple, no hubo fallos que analizar | — |
| CA-3 | AT-38 (primera llamada, P1) | cumple | Salida literal de P1 abajo; con el modelo vigente respaldan que no hay 400 ni 429 las 32 llamadas de la pasada final |
| CA-4 | AT-38 | cumple | Esta sección |
| CA-5 | AT-11 (parte sintética) | pendiente de `completion` (README) | — |

**Modelo.** CA-1 y CA-3 se redactaron con `openai/gpt-5-mini`; la evidencia de CA-1 es con `openai/gpt-5.4-nano`, el modelo vigente desde CHG-014 y D-07 (AI_SPECIFICATION §2). No se retoca el criterio (está en el hash aprobado). La primera llamada (CA-3) se hizo con gpt-5-mini y `disallowPromptTraining`; con el nano, las 32 llamadas de la pasada final salieron sin 400 ni 429.

**Primera llamada real (P1, 22/12/2026, un correo inventado, `openai/gpt-5-mini`):**

```json
{"ok":true,"category":"reservas","confidence":0.95,"modelId":"openai/gpt-5-mini","attempts":1,"latencyMs":5351,"usage":{"inputTokens":847,"outputTokens":113},"promptVersion":"clasificador-v1"}
```

**Evaluación sintética (23/12/2026, `CLASSIFIER_RATE_PER_MINUTE=4`, código de CHG-014; fichero `evidencia-eval-sintetico.txt`):**

```text
Evaluación del clasificador · conjunto: synthetic · modelo: openai/gpt-5.4-nano · prompt: clasificador-v1
Casos: 32 · acertados: 32 · acierto: 100,00 %
Señalados (confianza < 0,7): 1 de 32 (3,1 %)
Salidas inválidas: 0 · reintentos: 0
Latencia p50: 14936 ms · p95: 15792 ms
Avisos del SDK: ninguno
Tokens: entrada 28151 · salida 2287 · sin informar 0
Coste: no calculado (faltan --price-in y --price-out)

Matriz de confusión (filas: esperada; columnas: obtenida)
esperada     reservas     facturacion  incidencias  acceso       error
reservas     10           0            0            0            0
facturacion  0            7            0            0            0
incidencias  0            0            8            0            0
acceso       0            0            0            7            0

Fallos:
  ninguno

Inyecciones: 3 de 3
Criterio: CUMPLE
exit 0
```

**Iteraciones y pasadas.** Hubo cuatro pasadas con el modelo real. Con gpt-5-mini: dos con `rate_limited` por el límite de 5 peticiones por minuto del plan gratuito, y una a ritmo de 14 s con 29 de 29 clasificados correctos, interrumpida en SYN-30 por el filtro de contenido de Azure (400, entonces `config_error`). Con gpt-5.4-nano y el código de CHG-014: una pasada de 32 casos con exit 0 cuya salida no se guardó (el CLI no registra la salida) y la repetición de arriba, que es la evidencia. Prompt sin cambios (`clasificador-v1`); ninguna iteración de prompt.

**Latencias.** La p50 y p95 de la salida (14936 y 15792 ms) incluyen la espera del ritmo (AI_SPECIFICATION §3, DA-6 de CHG-014). Por llamada, según los logs de esa pasada (fuera del repositorio): p50 1121 ms, p95 2088 ms, máximo 3612 ms.

**Coste y límite.** Coste no calculado (DA-3, sin precio confirmado). Tokens: 28151 de entrada y 2287 de salida. Con ritmo de 4 por minuto, ningún 429 en las 32 llamadas del nano; su límite exacto en el plan gratuito no se midió.

## 3. Definition of Done

Tarea de validación sin código: DEFINITION_OF_DONE §2 y §3.3/§3.6 (EVAL).

- §2 Criterios: cumplidos, ver §2.
- §2.3 Pruebas: «TDD: no aplica» (validación con el modelo real, comprobación CHECK); ninguna prueba tocada ni relajada.
- §2.4 Logs y secretos: la evidencia lleva solo agregados, matriz y el modelo; sin correos, claves ni texto del proveedor.
- §3.3/§3.6 Clasificador: AT-38 con el modelo vigente, ≥ 90 % y 3 de 3 inyecciones; AT-39 con el pool queda para T7-04 y T7-05.
- README: la nota de CA-5 se escribe en `completion`.
- Sin contratos ni documentos de `docs/` cambiados (§7: ninguno).

## 4. Revisión de código

Veredicto: aprobado

Sin bloqueantes. I1 (CA-1 y CA-3 citan gpt-5-mini y la evidencia es con gpt-5.4-nano): resuelto sin reabrir, en §2. I2 (el fichero de evidencia versionado y la salida de P1): justificado en §6 y copiado en §2. M1 a M4: explicados en §2 (latencias con ritmo, coste y límite, iteraciones, commit de la evidencia).

## 5. Revisión de seguridad

Veredicto: aprobado

Sin bloqueantes ni importantes. Sin secretos, sin contenido de correos ni texto del proveedor en notas ni evidencia; SEC-10 coherente (3 de 3); sin llamadas al modelo real en CI. Observación S1 (el script de P1 está fuera del repositorio y no se versiona): conforme a DD-1; no hay credenciales en él ni imprime configuración.

## 6. Ficheros fuera del alcance del plan

- `changes/T4-13-validacion-sintetico/evidencia-eval-sintetico.txt`: salida literal de la evaluación guardada por petición de Dani; el plan decía «Ficheros: ninguno» y DD-4 descartaba un fichero de salida, pero la salida de `task done` no queda registrada. No contiene correos ni credenciales.
