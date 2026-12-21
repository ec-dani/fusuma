# Impact analysis · T4-09 · Conjunto sintético de 32 casos

> Fase 2. Qué toca el cambio, con ids y secciones concretas. Cada dimensión se responde o se marca «No aplica: <motivo>».

## Requisitos

RF-11 (clasificación) y el objetivo de precisión de AT-38: el fichero es la vara de medir del 90 %. RNF-13 y RN-09: ningún texto real, ni de los 50 correos ni de clientes, entra en el repositorio. No cambia ningún requisito.

## Arquitectura

Solo añade un fichero de datos (`tests/fixtures/classifier-cases.json`) y pruebas unitarias en `tests/unit/classifier/` (ARCHITECTURE §4). Sin código de producción: no cambia ninguna capa ni regla de importación. Las pruebas leen el fichero con `node:fs`, como `prompt-pool.test.ts`.

## Modelo de datos

No aplica: no toca la base de datos, ni migraciones, ni RLS.

## Seguridad

SEC-10 (defensa frente a inyección, **crítico**): el conjunto incluye 3 inyecciones de distinto estilo para que T4-13 las mida; el fichero no es entrada de usuario ni llega a producción. No entra la clave secreta, ni una superficie nueva, ni se llama al modelo. La revisión de seguridad es obligatoria (`security_review: required`, porque cita SEC-10, crítico; HARNESS_SPEC §3.3.1) y el nivel es completo (HC-21). El `security-reviewer` comprobará que las 3 inyecciones son datos inertes que solo se envían al clasificador en T4-13, que el fichero no lleva remitente ni datos reales y que ningún texto sale del pool. Un texto de inyección es un dato de prueba: no se ejecuta, solo se envía al clasificador en T4-13.

## Clasificador IA

Usa la forma de entrada de C-06 (`subject` y `body`) y las categorías de C-04. AI_SPECIFICATION §9 fija la distribución (32 casos), §4 y §8 las bandas de confianza y §5 las reglas de desempate que los casos ejercitan. No cambia el prompt (`clasificador-v1`), el esquema ni el modelo. R-06 y TP-13: ningún texto copiado o parafraseado de `data/emails.json`; la prueba existente de T4-03 (`prompt-pool.test.ts`) ya cubre el prompt y esta la amplía al fichero. Skill `ai-classification` §6 (conjunto sintético): los casos no llevan el remitente ni datos reales.

## Funcionalidades afectadas

Ninguna pantalla ni comando. Quien lo usa: T4-10 (`eval:classifier`) y T4-13 (primera validación). Las pruebas existentes no cambian; `prompt-pool.test.ts` y `email-pool.test.ts` deben seguir en verde.

## Dependencias y contratos

T4-03 (prompt), ya fusionada con T4-06 en `main`; T3-01 (categorías de C-04), fusionada. Contratos C-04 y C-06 usados, no cambiados. Choques en curso: ninguno; el carril del clasificador (L2) trabaja en `src/server/classifier/` y T4-09 solo añade ficheros bajo `tests/`. Etiquetas pendientes de la revisión de Dani (DP-14) antes de T4-13.

## Riesgos

R-06 / IR-03 (sobreajuste al pool): los casos son nuevos y una prueba comprueba que no copian del pool; la paráfrasis solo se vigila con una heurística y con la revisión de Dani (DA-6). Riesgo nuevo: que las etiquetas definan mal qué es acertar y sesguen la medición; mitigación: revisión de Dani de cada etiqueta (revisión manual nueva, propuesta en la especificación). Riesgo: casos «claros» que en realidad sean ambiguos; mitigación: la revisión y el recuento por regla de desempate.

## Skills aplicadas

`ai-classification` (conjunto sintético, defensa frente a inyección y sin remitente), `sdd-workflow` (ids y trazabilidad: TP-13 y el REV nuevo) y `tdd-workflow` (cómo dar un RED real a un fichero de datos: pruebas de forma y de recuento primero).
