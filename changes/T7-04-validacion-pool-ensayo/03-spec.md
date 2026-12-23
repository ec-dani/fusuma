# Especificación · T7-04 · Validación con el pool (AT-39)

> Nivel ligero (docs/HARNESS_SPEC.md §3.6): un solo fichero con lo que debe cumplir el cambio y las tareas para hacerlo. Lo que aprueba Dani son los criterios de la sección 2; las tareas se pueden ajustar después sin reaprobar. Cita las especificaciones de `docs/` por id; no las copies.

## 1. Objetivo

Medir el clasificador final contra el pool de 50 correos en una sola ejecución con el modelo real (T7-04, AT-39) y, con esa misma importación, ensayar en local lo que se hará en producción (T7-05): 50 de 50 clasificados y `MAIL-017` en `acceso` y en «Nuevo» (DM-11). Por qué: la importación de producción no tiene vuelta atrás (A-15) y D-07 sigue abierta hasta medir el pool.

## 2. Criterios de aceptación

Una sola ejecución con el modelo real, con el plan gratuito del Gateway (`openai/gpt-5.4-nano`, `CLASSIFIER_RATE_PER_MINUTE=4`, unos 12,5 min), autorizada por Dani en el hilo.

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dadas las filas de tickets de origen `email` de la base local (`external_id`, `model_category_code`) y la referencia del pool, cuando se ejecuta la comparación, entonces informa de aciertos sobre 50, matriz de confusión con la columna «sin clasificar», fallos por id y `MAIL-017`; y es «CUMPLE» solo con ≥ 45 de 50 y `MAIL-017` en `acceso`. | AT-39 | U |
| CA-2 | Dado un entorno sin configurar, una URL que no es local o una base con un número de correos distinto de 50, cuando se ejecuta la comparación, entonces sale con 2 sin leer nada, nombrando solo variables, y no imprime asuntos, cuerpos, claves ni la URL con credenciales. | AT-39 | U |
| CA-3 | Dada una base local recién creada con seed (con la migración de CHG-015 aplicada), cuando se ejecuta `npm run import:emails` en modo `live` una sola vez, entonces el informe da 50 clasificados y 0 fallidos y no hay corte. | AT-04 (con el modelo real) | EVAL |
| CA-4 | Dada esa misma importación, cuando se ejecuta `npm run compare:pool`, entonces sale con 0: ≥ 45 de 50 y `MAIL-017` en `acceso` y en «Nuevo». | AT-39 | EVAL |
| CA-5 | Dada esa ejecución, cuando se revisan sus logs, entonces no contienen asuntos, cuerpos ni respuestas del modelo, y el consumo (tokens, duración) queda anotado. | REV-02 | REV |
| CA-6 | Dado el resultado, cuando se cierra el cambio, entonces el README anota el resultado y la matriz de confusión, y las fichas de T7-04 y T7-05 quedan como hechas. Si no se llega a 45 o `MAIL-017` no sale en `acceso`, se para y se informa a Dani sin tocar el prompt ni repetir la importación (DA-2). | AT-11 (parte pool) | REV |

La duración no bloquea (DM-11): con ritmo de 4 por minuto la importación tarda unos 12,5 min y la ficha de T7-05 pedía < 120 s; basta con que los 50 queden clasificados y se anota la duración.

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado …, cuando …, entonces … | AT-xx | U |

## 3. Tareas

### P1 · Comparación del pool con la base local (`compare:pool`)

- **Depende de:** —
- **Ficheros:** `scripts/compare-pool.ts`, `tests/unit/scripts/compare-pool.test.ts`, `package.json`
- **Pruebas:** AT-39
- **Comando:** `npm run test:unit -- tests/unit/scripts/compare-pool.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** la comparación cumple CA-1 y CA-2 con filas simuladas (todas acertadas, 44 de 50, `MAIL-017` mal, tickets sin clasificar, menos o más de 50 filas, URL no local, entorno inválido), usa `evaluatePoolCriterion` y el esquema de configuración existentes y está en `package.json` como `compare:pool`.

### P2 · Ejecución real única y ensayo local

- **Depende de:** P1
- **Ficheros:** `changes/T7-04-validacion-pool-ensayo/evidencia-importacion.txt`, `changes/T7-04-validacion-pool-ensayo/evidencia-comparacion.txt`
- **Pruebas:** AT-04, AT-11, AT-39, REV-02
- **Comando:** `npm run compare:pool`
- **TDD:** no aplica: validación con el modelo real (EVAL) y revisión de logs (REV); `Comando` solo lee la base local y no llama al modelo, así que `task done` no gasta una segunda pasada.
- **DoD:** §2, §3.3, §3.6
- **Hecho cuando:** con el candado de la base local tomado, `supabase db reset` y seed (con la migración de CHG-015 en `main`), una única `npm run import:emails` en `live` con salida a fichero, `npm run compare:pool` en 0 y los logs revisados (CA-3 a CA-5); evidencias guardadas literales y sin contenido de correos.

### P3 · Matriz de confusión comprobada celda a celda (hallazgo I1 del revisor)

- **Depende de:** P1
- **Ficheros:** `tests/unit/scripts/compare-pool.test.ts`, `scripts/compare-pool.ts`
- **Pruebas:** AT-39
- **Comando:** `npm run test:unit -- tests/unit/scripts/compare-pool.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** la prueba de la matriz comprueba la fila esperada y la columna obtenida de una confusión y de un ticket sin clasificar, y `compare-pool.ts` comenta que `evaluatePoolCriterion` solo usa `ok` y `category`.

## 4. Fuera de alcance

- Mejorar el prompt o el esquema, o repetir AT-38 o la importación: si el pool no llega al criterio se para y decide Dani (DA-2).
- Producción: la importación de producción es T8-06 y la hace Dani.
- Medir con `eval:classifier --set pool` además de importar: sería una segunda ejecución (DM-11).
- Calcular el coste en dólares: sin precio confirmado (DA-3 de T4-13); se anotan tokens.

## 5. Documentos de especificación afectados

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |
| `docs/AI_SPECIFICATION.md` | Borrador v3, 19/12/2026 | pendiente | §9: medición del pool desde la base local con `compare:pool` (T7-04 con T7-05) |

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |

## 6. Decisiones abiertas

> **DA-1.** ¿Cuándo empieza la ejecución real? CHG-015 (PR 51) cambia los permisos de `service_role` sobre las tablas y aún no está en `main`. **Propuesta:** P1 se hace ya; P2 solo empieza con CHG-015 y T4-13 (PR 52) fusionados y `main` integrado, para que el ensayo valga también para producción. Alternativa: ejecutar antes y repetir si CHG-015 cambia algo (cuesta otra pasada, que Dani tendría que autorizar).
> **DA-2.** ¿Qué pasa si el pool no llega a 45 de 50 o `MAIL-017` no sale en `acceso`? **Propuesta:** parar, dejar el resultado y la matriz en las notas, e informar a Dani; cualquier cambio de prompt es un cambio nuevo con AT-38 repetida, y la importación no se repite sin su autorización. Alternativa: iterar dentro de este cambio hasta 2 ciclos (ficha de T7-04), con una autorización por pasada.
> **DA-3.** ¿Qué hace `compare:pool` con la base? **Propuesta:** solo lee `tickets` de origen `email` con la clave secreta del entorno y exige base local (`isLocalSupabaseUrl`), para no poder leer producción por error. Alternativa: una vista SQL, descartada por tocar `supabase/`.
> **DA-4.** ¿Ritmo de la ejecución? **Propuesta:** `CLASSIFIER_RATE_PER_MINUTE=4` como en T4-13 (sin 429 en 32 llamadas), unos 12,5 min. Alternativa: subirlo si Dani lo permite, con riesgo de 429.
