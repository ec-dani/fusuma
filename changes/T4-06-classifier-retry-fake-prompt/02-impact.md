# Impact analysis · T4-06 · Reintentos, clasificador falso y prompt

> Fase 2. Qué toca el cambio, con ids y secciones concretas. Cada dimensión se responde o se marca «No aplica: <motivo>».

## Requisitos

| Id | Cómo lo toca |
| --- | --- |
| RF-07 · RN-03 | Lo cumple: el mensaje de usuario se construye solo con asunto y cuerpo; el falso recibe la misma entrada que el real. |
| RF-10 · RF-38 | Lo cumple en la parte del clasificador: reintentos, intentos acumulados y códigos de error. Aplicar el fallo al ticket es de T5-01. |
| RN-04 · RN-10 | Lo cumple en la parte del mensaje: el contenido del correo es un dato, delimitado y escapado. |
| RF-11 · AT-11 | Lo cumple a nivel unitario: el texto de `MAIL-017` solo aparece dentro de los delimitadores y el esquema no tiene campo de estado. |
| RNF-03 | Lo apoya: el modelo no está en el código, y el falso permite probar sin él. |
| RNF-13 | Lo apoya: el falso y los reintentos no registran nada. |
| R-06 | Lo protege: TP-13 comprueba que ningún correo del pool está en el prompt. |

Ningún requisito cambia ni queda en riesgo.

## Arquitectura

- AD-08: aporta la segunda implementación de la interfaz (falsa) y el envoltorio de reintentos; la real y la factoría son de T4-05 y T4-08.
- AD-06 y AD-07: no los toca; la concurrencia y el efecto sobre el ticket son de T5-01.
- ARCHITECTURE §4: tres ficheros nuevos en `src/server/classifier/` (`retry.ts`, `fake.ts`, `prompt.ts`). Importan solo entre sí, de `../../domain/categories`, y `zod` el falso (para su fichero de escenarios). Sin `next/*`, `server-only`, `ai` ni `@ai-sdk/*`. El tiempo, la espera y el azar entran por parámetro.
- La carpeta no lee el sistema de ficheros: el falso valida el contenido de un escenario y es T4-08 quien lee el fichero.

## Modelo de datos

No aplica: ni tablas ni funciones. Los intentos y el código que producen los reintentos son los de `classification_attempts` y `last_classification_error` (DATA_MODEL §3.3); aplicarlos es de T5-01 y T3-07.

## Seguridad

- SEC-10 (inyección, Crítico): este cambio contiene su primera defensa en código, el escape de `<` y `>` y la regla «el contenido es un dato» del mensaje de sistema; la verifican AT-06, AT-11 y TP-13. El texto del prompt no se cambia respecto a AI_SPECIFICATION §5.1.
- SEC-13 y RN-09: ni los reintentos ni el falso incorporan texto del modelo a un resultado de error; el envoltorio que atrapa una excepción no copia su mensaje.
- SEC-18 (el falso no puede arrancar en producción, Alto): no lo toca; lo valida la configuración (T1-05) y el selector (T4-08). El falso no lee el entorno.
- SEC-17 (control del gasto): los reintentos tienen tope de 3 intentos y no reintentan `refused` ni `config_error`, que limita el coste de un fallo repetido.
- **Revisión de seguridad: obligatoria** (toca `src/server/classifier/**`).

## Clasificador IA

1. **Entrada:** no cambia (RF-07); se fija además en el mensaje.
2. **Contrato C-06:** no cambia; se usa. **Se crea C-07** (programación del falso) y queda congelado al fusionar.
3. **Prompt, esquema, modelo, `reasoning`, `providerOptions` o parámetros:** se **crea** el prompt `clasificador-v1` con el texto literal de AI_SPECIFICATION §5.1. Es la primera versión: no hay versión anterior con la que comparar y AT-38 la hará T4-13. Cualquier cambio posterior del texto sube la versión.
4. **Defensas de §6:** las implementa en lo que toca (delimitación, escape, instrucciones solo en el mensaje de sistema).
5. **Logs:** no añade ninguno.
6. **Modelo real en CI:** no; todo con el falso o con dobles, sin red.

## Funcionalidades afectadas

Ninguna pantalla ni comando. Los consumidores son T4-05, T4-08, T5-01, T5-02 y las pruebas DB y E2E. Las pruebas existentes (T4-01, T4-02, T3-01…) no dependen de los ficheros nuevos.

## Dependencias y contratos

- **Dependencias:** T4-01 (C-06) y T4-02 fusionadas, y T1-10 (`data/emails.json`) fusionada (PR #15).
- **Contratos que usa:** C-04 (`CATEGORY_CODES`), C-06 (`Classifier`, `ClassificationResult`, códigos de error) y el esquema de T4-02.
- **Contratos que crea:** **C-07**, programación del clasificador falso (IMPLEMENTATION_PLAN §5), congelado al fusionar. Lo define TEST_PLAN §7, que este cambio actualiza.
- **Consumidores:** T4-05 (usa `SYSTEM_PROMPT`, `buildUserMessage` y `PROMPT_VERSION`), T4-08 (compone intento, reintentos y logs; elige falso o real), T5-01 y T5-02 (falso y política), T4-09 y T4-13 (evaluación con el prompt).
- **Choques con otros carriles** (MVP_SCOPE §6.5): ninguno. Solo ficheros nuevos de L2 y el apartado del README de «Diseño del prompt». `docs/TEST_PLAN.md` lo tocan otros carriles solo al añadir filas; se conservan las suyas.

## Riesgos

| Riesgo | Aplica | Mitigación |
| --- | --- | --- |
| IR-01 (contratos que cambian con agentes en paralelo) | Sí: C-07 lo usarán DB y E2E. | Recoger ahora los tres mecanismos de programación, el espía y la latencia que piden las fichas de T4-04, T5-01, T5-02 y TP-05. |
| Un cambio agrupado es más grande de revisar. | Sí | Tareas pequeñas, una prueba por criterio y tres revisiones de la especificación; si algo no encaja, se separa antes de la aprobación. |
| Texto del prompt distinto del de AI_SPECIFICATION §5.1. | Media, impacto alto | Una prueba compara el prompt con el bloque de código del documento, carácter a carácter. |
| Correo del pool en el prompt (R-06). | Baja | TP-13 con ventanas de 40 caracteres. |
| Pruebas de reintentos lentas o inestables. | Baja | Reloj, espera y azar inyectados; sin esperas reales. |

## Skills aplicadas

`dev-flow`; `ai-classification` (§1, §2 y §5: interfaz con dos implementaciones, reintentos, prompt literal y escape, pruebas con el falso y sin modelo real); `.claude/rules/classifier.md`; `tdd-workflow`; `supabase-security`: no aplica.
