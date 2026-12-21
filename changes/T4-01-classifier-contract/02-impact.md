# Impact analysis · T4-01 · Contrato del clasificador

> Fase 2. Qué toca el cambio, con ids y secciones concretas. Cada dimensión se responde o se marca «No aplica: <motivo>».

## Requisitos

| Id | Cómo lo toca |
| --- | --- |
| RF-07 | Lo cumple en el contrato: la entrada solo admite asunto y cuerpo, en tipos y en tiempo de ejecución (pregunta 6 de discovery). Que el servicio la use es de T5-01. |
| RF-08 | Lo apoya: la salida correcta trae categoría del enumerado de C-04, confianza y motivo. Validarla es de T4-02. |
| RF-10 · RF-38 | Lo apoyan: el resultado de error trae el código cerrado y los intentos, que `record_classification_failure` guarda. Reintentar es de T4-06. |
| RN-09 | Lo protege: ni el resultado de error ni su mensaje breve contienen la respuesta del modelo (pregunta 2 de discovery). |
| RN-01 | Lo usa: la categoría del resultado es `CategoryCode` de C-04 (`src/domain/categories.ts`), no una copia. |

Ningún requisito cambia ni queda en riesgo.

## Arquitectura

- AD-08: este cambio crea la interfaz propia; las dos implementaciones llegan en T4-04 y T4-05.
- AD-06: el contrato no tiene efectos y no recibe cliente de base de datos.
- AD-07 y AD-11: no los toca (concurrencia de T5-01; Gateway y modelo de T4-05).
- ARCHITECTURE §4: carpeta `src/server/classifier/`. El contrato no importa `next/*`, `server-only`, `ai` ni `@ai-sdk/*`; solo tipos de `src/domain/` (C-04). Lo usarán también los scripts (`scripts/eval-classifier.ts`, `scripts/import-emails.ts`).

## Modelo de datos

No aplica: ni tablas ni funciones nuevas. El contrato **alimenta** sin cambiarlas las columnas de DATA_MODEL §3.3 que rellenan las funciones de sistema de §5.2: `model_category_code`, `model_confidence` (`numeric(4,3)`), `model_reason` (1 a 500), `model_id`, `prompt_version`, `classification_attempts` y `last_classification_error` (≤ 500, «código y mensaje breve; nunca la respuesta del modelo»). El mensaje breve del contrato debe caber en esos 500 caracteres.

## Seguridad

- SEC-13 (logs sin contenido, Alto) y RN-09: el resultado de error no lleva texto del modelo ni del SDK; el mensaje breve sale de una tabla fija por código.
- SEC-10 (inyección de prompt, Crítico): no lo toca directamente (prompt y delimitadores son de T4-03), pero la entrada mínima del contrato es la primera barrera de RF-07.
- SEC-18 (clasificador falso fuera de producción, Alto): no lo toca; es de T4-04 y T1-05.
- No entra ninguna clave, entrada externa ni superficie nueva: son tipos y funciones puras.
- **Revisión de seguridad: obligatoria.** El cambio toca `src/server/classifier/**` (skill `dev-flow`, `phases.md` § Impact analysis). Hay que marcar `security_review: required`; si el CLI no lo hace solo, se anota con `note` y se pide `security-reviewer` igualmente en la verificación.

## Clasificador IA

Respuestas a las preguntas de la skill `ai-classification` §1:

1. **Entrada:** cambia en el sentido de fijarla: solo asunto y cuerpo (RF-07, A-27).
2. **Contrato C-06:** lo crea y lo congela (AI_SPECIFICATION §1, §7). No estaba congelado.
3. **Prompt, esquema, modelo, `reasoning`, `providerOptions` o parámetros:** no cambia ninguno. No hace falta versión de prompt nueva ni AT-38.
4. **Defensas de AI_SPECIFICATION §6:** no las cambia.
5. **Logs:** no añade nada; el contrato no registra.
6. **Modelo real en CI:** no; las pruebas son unitarias, sin red.

## Funcionalidades afectadas

Ninguna pantalla ni comando cambia. Es el contrato que usarán la importación (RF-01 a RF-06), el alta manual, el reintento desde la interfaz (RF-38) y la evaluación. No hay AT existentes que puedan romperse; las pruebas actuales (T1-04, T1-05, T3-01) no dependen de este código.

## Dependencias y contratos

- **Dependencias:** T3-01 (C-04), fusionada en `main` con el PR #10 (`25d5400`). La condición de inicio de DEFINITION_OF_DONE §1 ya se cumple.
- **Contratos que usa:** C-04 (`CategoryCode` de `src/domain/categories.ts`), congelado.
- **Contratos que crea y congela:** **C-06** (IMPLEMENTATION_PLAN §5), consumidores T4-02, T4-04, T4-05, T4-06, T4-07, T4-08, T4-10, T5-01, T5-02 y T5-03.
- **No usa C-03** (configuración, T1-05): el contrato no lee modelo ni razonamiento; eso es de T4-05.
- **Choques con otros carriles** (MVP_SCOPE §6.5): ninguno. Solo crea ficheros nuevos en `src/server/classifier/` y `tests/unit/classifier/`, que son de L2. No toca `package.json`. `docs/TEST_PLAN.md` (para el id de la prueba) lo pueden tocar otros carriles: la línea nueva va al final de §3.2.

## Riesgos

| Riesgo | Aplica | Mitigación |
| --- | --- | --- |
| IR-01 (contratos que cambian con agentes en paralelo) | Sí: C-06 es la base de F4 y F5. | Recoger ahora todo lo que piden las fichas de T4-04 a T5-01 (intentos acumulados, `retry-after`, detener el lote, consumo y latencia), para no reabrir el contrato. |
| IR-12 (cambios de API en AI SDK 7, R-14) | Sí, en positivo. | El contrato no importa AI SDK; los cambios de su API se quedan en T4-05. |
| Nuevo: fuga de la respuesta del modelo por el mensaje de error | Media probabilidad, impacto alto (RN-09, SEC-13) | Mensaje breve fijo por código, sin texto libre en el resultado de error; una prueba lo comprueba. |
| Nuevo: pasar un ticket entero al clasificador | Media | Función de entrada que copia solo asunto y cuerpo, probada con un objeto con remitente, fecha e id. |

## Skills aplicadas

- `dev-flow` y `phases.md`: fases, plantillas y revisión de seguridad obligatoria al tocar el clasificador.
- `ai-classification`: las seis preguntas de §1 (respondidas arriba), la arquitectura de §2 (interfaz con dos implementaciones, sin efectos, `config_error` detiene el lote) y la tabla de reintentos de §4.
- `.claude/rules/classifier.md`: sin `next/*`, `server-only` ni AI SDK en el contrato; solo asunto y cuerpo.
- `supabase-security`: no aplica; no hay base de datos.
