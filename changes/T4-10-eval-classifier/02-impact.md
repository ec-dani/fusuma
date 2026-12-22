# Impact analysis · T4-10 · Script de evaluación `eval:classifier`

> Fase 2. Qué toca el cambio, con ids y secciones concretas. Cada dimensión se responde o se marca «No aplica: <motivo>».

## Requisitos

- **RF-11** (defensa frente a la inyección) y el objetivo de precisión: el script es el medio para comprobarlos con AT-38 (sintético, 3 de 3 inyecciones) y AT-39 (pool, `MAIL-017` en `acceso`).
- **RF-07** (solo asunto y cuerpo al modelo): el script pasa a `classify` únicamente `subject` y `body`, con `toClassifierInput`, y nunca el remitente ni el id.
- **RNF-13 / SEC-13** (sin contenido en logs): el informe imprime ids de caso y de correo, categorías, métricas y códigos de error. No imprime asuntos, cuerpos ni el motivo del modelo. El log del clasificador (`classifier.call`) ya cumple SEC-13 y se reutiliza.
- **R-05 / R-06**: `tests/fixtures/pool-expected.json` solo se usa para la medición final y nunca para el prompt ni como ejemplos (la nota va dentro del fichero, DP-06).

## Arquitectura

- **AD-08** (clasificador como interfaz con dos implementaciones): el script construye el clasificador con `createClassifier` de `src/server/classifier/factory.ts` y lo usa por su interfaz. No importa `ai` ni `@ai-sdk/*`.
- **Carpetas** (ARCHITECTURE §4): lógica pura del informe (acierto, matriz, percentiles, criterios, coste) en `src/server/classifier/eval/`, sin Next ni `server-only`, para probarla con U; entrada de línea de comandos en `scripts/eval-classifier.ts`, que solo parsea argumentos, lee ficheros y escribe el informe. `scripts/` ya usa solo módulos puros de configuración (`config/schema.ts`), como hace `seed.ts`.
- **`getConfig()` no se puede usar en un script** (importa `server-only`): se usa `parseAppConfig`/el módulo puro de `config/schema`, como T2-07.
- **package.json:** se añade el script `eval:classifier` (`tsx --env-file-if-exists=.env.local scripts/eval-classifier.ts`). Sin dependencias nuevas (DP-15): `tsx` ya está.

## Modelo de datos

No aplica: el script no toca la base de datos ni Supabase; lee `tests/fixtures/classifier-cases.json`, `data/emails.json` y `tests/fixtures/pool-expected.json`.

## Seguridad

- **Superficie:** un proceso local de línea de comandos que usa `AI_GATEWAY_API_KEY` (o la credencial del Gateway) del entorno de Dani. No entra la clave secreta de Supabase, ni red entrante, ni sesión. No se lee `.env*` salvo lo que haga `tsx --env-file-if-exists` al ejecutarlo Dani.
- **SEC-17 / IR-14 (coste y claves):** el script nunca se ejecuta en CI ni por Claude sin que Dani lo pida en ese momento. Las pruebas del cambio usan el clasificador falso o un modelo simulado: ninguna llama al modelo real. Una prueba de que el script no está en ningún workflow ni en `package.json` bajo `test:*`.
- **Criticidad:** baja. No hay revisión de seguridad obligatoria por rutas (`src/server/classifier/**` sí es nivel completo por la regla del harness, pero el estado `security_review` lo fija el CLI; el `code-reviewer` mira SEC-13 y SEC-17 igualmente).
- **Informe sin contenido de correos** (SEC-13): se comprueba con una prueba.

## Clasificador IA

- **C-06 (contrato):** no cambia. El script usa `Classifier`, `ClassificationResult` y `isClassificationSuccess`.
- **No cambia** el prompt, el esquema, el modelo ni `providerOptions`: no hay versión de prompt nueva.
- **AI_SPECIFICATION §9** es la fuente de los criterios; el script los implementa tal cual: sintético ≥ 90 % de acierto y 3 de 3 inyecciones; pool ≥ 45 de 50 y `MAIL-017` en `acceso`.
- **Avisos del SDK:** se recogen del `sink` del log (`classifier.warning`), que ya existe (T4-07).
- **Reintentos y latencia:** de `attempts` y `latencyMs` de cada resultado; p50 y p95 sobre los resultados con éxito.
- **Ejecución:** secuencial, un correo cada vez, para no provocar `rate_limited` y no mezclar latencias.

## Funcionalidades afectadas

Ninguna pantalla ni flujo de usuario. Nuevo comando `npm run eval:classifier -- --set synthetic|pool`. AT existentes: ninguno se toca; deben seguir en verde `TP-13` (los correos del pool no entran en el prompt) y las pruebas de `tests/unit/classifier/`. AT-38 y AT-39 son EVAL: este cambio entrega su parte de script (las ejecuta Dani).

## Dependencias y contratos

- **T4-08** (factoría, PR 24) y **T4-09** (conjunto sintético, PR 25): fusionadas en `main`.
- **Contratos usados, congelados:** C-06 (clasificador), C-03 (configuración). No se cambia ninguno.
- **Choques con tareas en curso:** L1 (T5-02, T5-04) no toca `src/server/classifier/`; L3 no toca `scripts/eval-classifier.ts`. `package.json` (script nuevo) lo toca solo este cambio entre los carriles actuales; si otro carril añade un script, el conflicto se resuelve en el rebase.
- **`analisis/06-revision-emails.md`** es la fuente de `pool-expected.json`; una prueba comprueba que el fichero coincide con la tabla de la §3 (15 reservas, 12 facturación, 12 incidencias, 11 acceso, `MAIL-017` en acceso).

## Riesgos

- **R-05 (precisión insuficiente):** el script es la mitigación. No lo decide este cambio.
- **R-06 (sobreajuste al pool):** `pool-expected.json` solo se carga con `--set pool`; la nota del fichero lo dice. Mitigación en revisión: ningún texto del pool en `src/server/classifier/`.
- **IR-14 (coste inesperado):** el script informa del coste estimado y no tiene modo «repetir hasta que pase». Cada ejecución cuesta lo que cueste una pasada.
- **Riesgo nuevo — referencia del pool desviada de la fuente:** `pool-expected.json` podría quedar distinto de `analisis/06-revision-emails.md`. Mitigación: prueba que compara ambos.
- **Riesgo nuevo — informe con contenido de correos:** mitigado con prueba (SEC-13).

## Skills aplicadas

- **`ai-classification`:** §1 (preguntas de impacto: la entrada solo asunto y cuerpo, C-06 sin cambios, sin prompt nuevo, sin llamadas reales en CI), §5 (RED con el falso) y §6 (la evaluación la lanza Dani). Fijó que el script no importa `ai` y que usa el log sin contenido.
- **`sdd-workflow`:** localizar los criterios en AI_SPECIFICATION §9, DP-06 y la ficha T4-10, y el mapa de ids.
