# Verificación y revisión · T7-04 · Validación con el pool (AT-39)

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify T7-04`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 19.7 |
| lint | `npm run lint` | ok | 26.9 |
| format | `npm run format:check` | ok | 12 |
| unit | `npm run test:unit` | ok | 54.3 |
| db | `npm run test:db` | ok | 397.4 |
| e2e | `npm run test:e2e` | no aplica | 0 |
| build | `npm run build` | ok | 12.8 |
| audit | `npm audit --audit-level=high` | ok | 3.3 |
| harness-tests | `node --test (sin pruebas afectadas)` | no aplica | 0 |
| harness | `node scripts/harness/cli.ts check --change T7-04` | ok | 1.5 |

Commit verificado: `d187fc099a5f` · Árbol limpio: sí · Fecha (UTC): 2026-12-23T12:50:47Z
<!-- harness:gates:end -->

## 2. Criterios de aceptación

Gates sobre `d187fc099a5f` (23/12/2026, commit final con `main` integrado), todos los aplicables en verde. Dos pasadas anteriores fallaron solo en `db`: una sobre `b36f7d90fa15` (1081 s, con la base cargada con los 50 tickets de la importación) y otra sobre `d187fc099a5f` con la base recién creada. El gate no guarda qué prueba cayó y no se pudo determinar la causa. Lo comprobado después: `npm run test:db` aislado, con la máquina en silencio y la base recreada, pasó entero (57 ficheros, 153 pruebas, 4,7 min; salida fuera del repositorio), y el verify repetido pasó en verde sobre el mismo commit `d187fc099a5f`. La diferencia entre `b36f7d9` y `d187fc0` son solo documentos (`changes/T8-01-*`, `changes/INDEX.md`, `docs/TASK_BREAKDOWN.md`, `README.md`), que ninguna prueba de `tests/db` lee. La explicación más probable es la carga de la máquina o la interferencia de otro proceso sobre la base compartida, pero queda como hipótesis; si el rojo reaparece, `test:db` debe ejecutarse con la salida a fichero. CA-3 a CA-5 son EVAL y REV: los ejecutó Claude con la autorización de Dani en el hilo.

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| CA-1 | AT-39 `compare-pool.test.ts`: 50 de 50, 45 cumple y 44 no, `MAIL-017` mal, `MAIL-017` fuera de «Nuevo», sin clasificar y matriz celda a celda | cumple | gate unit, `b36f7d90fa15` |
| CA-2 | AT-39 `compare-pool.test.ts`: URL no local, entorno incompleto, 49 y 51 filas, id repetido o desconocido, fallo de lectura y argumentos; sin asuntos, cuerpos ni claves | cumple | gate unit |
| CA-3 | AT-04 con el modelo real (EVAL) | cumple: 50 clasificados, 0 fallidos, corte ninguno | Salida literal abajo |
| CA-4 | AT-39 (EVAL) `npm run compare:pool` | cumple: 50 de 50, `MAIL-017` en `acceso` y «Nuevo», exit 0 | Salida literal abajo |
| CA-5 | REV-02 | cumple | Revisión abajo |
| CA-6 | AT-11 (parte pool) | README y fichas en `completion` | `08-completion.md` |

**Ejecución única (23/12/2026, `openai/gpt-5.4-nano`, `CLASSIFIER_RATE_PER_MINUTE=4`, base local recién creada con `supabase db reset` y seed, con la migración de CHG-015).** `npm run import:emails`:

```text
Destino: http://127.0.0.1:54321
Correos leídos: 50
Tickets creados: 50
Ya existían: 0
Clasificados: 50
Fallidos: 0
Ya clasificados: 0
Sin guardar: 0
Sin intentar: 0
Corte: ninguno
Duración: 736572 ms
```

`npm run compare:pool`:

```text
Comparación del pool con la base local · Destino: http://127.0.0.1:54321
Correos: 50 · Clasificados: 50 · sin clasificar: 0
Acertados: 50 de 50

Matriz de confusión (filas: esperada; columnas: obtenida)
esperada     reservas       facturacion    incidencias    acceso         sin clasificar
reservas     15             0              0              0              0
facturacion  0              12             0              0              0
incidencias  0              0              12             0              0
acceso       0              0              0              11             0

Fallos:
  ninguno

MAIL-017: acceso · Nuevo
Criterio: CUMPLE
```

**Duración.** 736572 ms (12,3 min) por el ritmo de 4 por minuto del plan gratuito, frente a los 120 s de RNF-10 y de la ficha de T7-05. La excepción solo consta como propuesta en `changes/CHG-013-reparto-recortes-entrega/03-spec.md` (DA-4), no en `docs/`: no se da por cumplido el umbral y se registra como desviación (`08-completion.md` §5).

**REV-02 (logs).** Las 50 líneas de stderr son `classifier.call` y solo llevan `ticketId`, `modelId`, `promptVersion`, intento, latencia, tokens y resultado (todas `ok`, intento 1). Ningún asunto, cuerpo, remitente ni respuesta del modelo en stdout ni stderr: comprobado buscando en la salida el asunto, el remitente y el arranque del cuerpo de los 50 correos de `data/emails.json` (sin coincidencias). Consumo: 43340 tokens de entrada y 3564 de salida; latencia por llamada p50 1098 ms, p95 2074 ms, máximo 2580 ms; sin 429 ni reintentos. El detalle de stderr no se versiona: está resumido aquí y en las notas de `state.md`.

**Nota sobre el resultado.** 50 de 50 contra el etiquetado de Dani es un resultado exacto, anotado tal cual; el pool no se usó en el prompt (R-06, IR-03).

## 3. Definition of Done

Tarea de validación con un script nuevo: DEFINITION_OF_DONE §2 y §3.3/§3.6 (clasificador, EVAL).

- §2 Criterios: cumplidos, ver §2.
- §2.3 Pruebas: `compare:pool` con TDD (RED, GREEN y REFACTOR de P1 y P3), 15 pruebas con el id AT-39, camino de error incluido; ninguna prueba existente tocada ni relajada; ninguna llama al modelo real.
- §2.4 Logs y secretos: el script solo imprime el origen de la URL, ids y categorías; lee `tickets` sin asunto ni cuerpo; la evidencia no lleva correos ni claves.
- §2.2 Sin dependencias nuevas; sin `any`; lint, formato y tipos en verde.
- §2.5 README: el resultado y `compare:pool` se anotan en `completion`.
- §3.3/§3.6: AT-39 con una ejecución, ≥ 45 de 50 y `MAIL-017` en `acceso`; `eval:classifier --set pool` no se ejecutó (DM-11).
- Contratos: ninguno cambia; AI_SPECIFICATION §9 con versión «pendiente».

## 4. Revisión de código

Veredicto: aprobado

Sin bloqueantes. I1 (la prueba de la matriz solo comprobaba la suma): resuelto con P3, ahora comprueba fila esperada y columna obtenida celda a celda, incluido «sin clasificar». M1 (comentario de que `evaluatePoolCriterion` solo usa `ok` y `category`): añadido. M3 (CA-1 omite `Nuevo` en su redacción, aunque el código y CA-4 lo exigen) y M2 (restos de plantilla en el CA-1 de la tabla y una tabla vacía de §5 de `03-spec.md`): no se retocan porque la sección de criterios está en el hash aprobado; `compare:pool` exige `Nuevo` y lo prueba. M4 (la línea resumen en la evidencia de la importación): eliminada, el resumen vive en §2.

## 5. Revisión de seguridad

No aplica: `security_review` es `not-required` en `state.md`. El cambio solo añade un script de lectura sobre una base local (se niega a otra URL) y no toca `supabase/`, acciones, sesión ni el clasificador; la defensa frente a inyección (SEC-10) la cubren AT-38 de T4-13 y `MAIL-017` en `acceso` en CA-4.

## 6. Ficheros fuera del alcance del plan

Ninguno. (`package.json`, `scripts/compare-pool.ts`, su prueba y las evidencias están en los «Ficheros» del plan; `docs/AI_SPECIFICATION.md` §9 está en la §5 de la especificación y `changes/INDEX.md` lo regenera el CLI.)
