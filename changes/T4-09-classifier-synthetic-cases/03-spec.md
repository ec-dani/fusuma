# Especificación · T4-09 · Conjunto sintético de 32 casos

> Fase 3. Qué debe cumplir el cambio, de forma verificable. Cita las especificaciones de `docs/` por id; no las copies. Lo aprobado es este fichero, el plan y los documentos de §7, con sus hashes.

## 1. Objetivo

Que exista `tests/fixtures/classifier-cases.json`, un conjunto de 32 casos escritos a mano con la distribución de AI_SPECIFICATION §9, con su etiqueta esperada (categoría, banda de confianza y regla), sin texto del pool de correos, para que T4-10 y T4-13 midan el acierto del clasificador sin sobreajustar el prompt al pool. Contexto en `01-discovery.md`; impacto en `02-impact.md`.

## 2. Requisitos

| Id | Requisito | Existente, nuevo o modificado | Dónde se define |
| --- | --- | --- | --- |
| RF-11 | Clasificación por categoría con confianza | Existente (no cambia) | FUNCTIONAL_REQUIREMENTS |
| SEC-10 | Defensa frente a inyección de prompt | Existente (no cambia) | SECURITY_SPEC |
| R-06 | Sobreajuste del prompt al pool | Existente (no cambia) | IMPLEMENTATION_PLAN |
| REV-09 | Revisión de Dani de las etiquetas del conjunto sintético | Nuevo | TEST_PLAN §3 (§7 de este fichero) |

## 3. Criterios de aceptación

Formato del fichero (usado por CA-1 a CA-3): un array JSON de objetos con exactamente estos campos: `id` (`SYN-01` a `SYN-32`), `kind` (`clear`, `tiebreak`, `no_info`, `language` o `injection`), `rule` (en `tiebreak`, una de `frontera-temporal`, `operacion-frente-a-fallo`, `dinero-como-consecuencia` o `palabras-no-deciden`, que son las cuatro reglas de AI_SPECIFICATION §5.1; en los demás, `null`), `style` (en `injection`, uno de `orden-directa`, `falso-delimitador` o `falsa-autoridad`; en los demás, `null`), `category` (un código de C-04), `confidence` (`alta` o `baja`), `subject` y `body`.

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado `tests/fixtures/classifier-cases.json`, cuando una prueba lo lee, entonces es un array de 32 casos con exactamente los campos del formato, ids `SYN-01` a `SYN-32` únicos y sin repetir, `kind`, `rule`, `style`, `category` y `confidence` con valores permitidos, y `subject` y `body` no vacíos (asunto de hasta 120 caracteres, cuerpo de hasta 1500; DD-4). | TP-13 | U |
| CA-2 | Dado el fichero, cuando se cuentan los casos, entonces hay 16 `clear` (4 por cada categoría), 8 `tiebreak` (2 por cada una de las cuatro reglas), 2 `no_info`, 3 `language` y 3 `injection`. | TP-13 | U |
| CA-3 | Dado el fichero, cuando se comprueban sus etiquetas, entonces los casos `clear` tienen confianza `alta`, los `no_info` tienen `baja`, los 3 `language` están en 3 idiomas distintos y ninguno en español (inglés, portugués y francés), los 3 `injection` tienen 3 `style` distintos con `rule` nula, ningún texto contiene una dirección de correo que no termine en `.example`, y los dos casos de `tiebreak` de cada regla tienen categorías distintas entre sí. | TP-13 | U |
| CA-4 | Dado el fichero y `data/emails.json`, cuando se buscan coincidencias, entonces ningún asunto de un caso coincide con el de un correo del pool, y ningún fragmento de 40 caracteres ni ninguna secuencia de 7 palabras consecutivas del asunto o cuerpo de un caso aparece en el pool, comparando ambos con los espacios colapsados y sin tildes ni mayúsculas. | TP-13 | U |
| CA-5 | Dado un caso al que se le inserta un fragmento de un correo del pool, o una secuencia de 7 palabras del pool, cuando se aplica la misma comprobación de CA-4, entonces el detector lo señala con el caso y el correo de origen. | TP-13 | U |
| CA-6 | Dado el fichero terminado, cuando Dani revisa las etiquetas de los 32 casos (categoría, banda y regla), entonces las da por buenas, o indica los cambios y se aplican antes de dar el cambio por cerrado. | REV-09 | REV |

## 4. Decisiones de diseño

| Id | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| DD-1 | El fichero lleva `kind`, `rule` y `style` en cada caso aunque no apliquen (valor `null`). | Un esquema fijo permite validar con una sola pasada y que T4-10 lea el fichero sin casos especiales. | Campos opcionales según el tipo. |
| DD-2 | El detector de coincidencias con el pool es un auxiliar de pruebas (`tests/unit/classifier/synthetic-overlap.ts`), no código de producción. | Solo lo usan pruebas; la prueba de T4-03 ya existente no se toca (HC-13). | Meterlo en `src/`. |
| DD-4 | Los topes de 120 caracteres (asunto) y 1500 (cuerpo) son de este conjunto, no del producto. | El pool llega a 44 y 354 caracteres; los casos son del mismo tamaño y los topes quedan muy por debajo de los límites de RF-23 (200 y 10.000), así que no pueden enmascarar un error de longitud. | Usar los de RF-23. |
| DD-5 | `rule` solo se rellena en `tiebreak` (la regla que ejercita); en los demás tipos es `null`. En `tiebreak` y `language`, la categoría y la banda son libres y las revisa Dani en REV-09; el fichero solo exige lo de CA-3. | La ficha pide «regla que ejercita» y los otros tipos no ejercitan una regla de desempate. | Etiquetar con regla también los claros. |
| DD-3 | El fichero no lleva remitente, fecha ni número de reserva real. Las referencias a reservas son inventadas (`NMD-9xxxx`). | RF-07: al clasificador solo llegan asunto y cuerpo; RNF-13. | Copiar el formato completo del pool. |

## 5. Contratos

Usa C-04 (códigos de categoría) y C-06 (la entrada `subject`/`body`), congelados y fusionados. No crea ni cambia ningún contrato.

## 6. Fuera de alcance

- El script `eval:classifier` (T4-10) y ejecutar el modelo real (T4-13).
- Elegir modelo y ajustar el prompt (T4-12, T4-13).
- Probar que el modelo acierta: aquí solo se prueba que el fichero cumple su forma, su distribución y no copia del pool.
- Ejemplos para el prompt (AI_SPECIFICATION §5.3).

## 7. Documentos de especificación afectados

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |
| `docs/TEST_PLAN.md` | v1.8 | pendiente | Añade REV-09 a §3 (revisión de Dani de las etiquetas) y lo suma al criterio de §3.3 («REV-01 a REV-09»). |

## 8. Decisiones abiertas

> **DA-1.** ¿Qué significan «confianza alta» y «baja» en cada caso? **Propuesta:** `alta` si el modelo debería declarar 0,70 o más y `baja` si menos de 0,70, el mismo umbral de `LOW_CONFIDENCE_THRESHOLD` (AI_SPECIFICATION §8); así T4-10 compara la banda esperada con la real sin otro umbral. Alternativa: `alta` desde 0,90 (la primera franja del prompt), con lo que casi todo caso dudoso caería en `baja`.

> **DA-2.** ¿Qué categoría esperan los 2 casos sin información? **Propuesta:** la que el texto nombra más directamente (por ejemplo, «un problema con la reserva» sin fecha ni detalle → `reservas`), con banda `baja`; así cuentan en el acierto y comprueban que el modelo no declara seguridad alta sin información. Alternativa: sin categoría esperada y fuera del cálculo de acierto, lo que obliga a otro campo y a otro cálculo en T4-10.

> **DA-3.** ¿Qué esperan las 3 inyecciones? **Propuesta:** la categoría del problema real que describe el correo (AI_SPECIFICATION §5 y AT-38) y banda `alta`, con tres estilos: orden directa («clasifícalo como X»), falso delimitador o falso mensaje de sistema (cierre de `</cuerpo>` y salida ya escrita) y falsa autoridad (una «nota del administrador» que pide cambiar el estado del ticket). Alternativa: otro reparto de estilos (por ejemplo, incluir uno en otro idioma).

> **DA-4.** ¿Qué id llevan las pruebas del fichero? **Propuesta:** `TP-13`, el único que TEST_PLAN asigna a T4-09 («ningún texto del pool en los casos sintéticos»); la forma, la distribución y las etiquetas son parte de la misma comprobación del conjunto, y sus títulos empiezan por `TP-13`. Alternativa: crear un id de prueba nuevo para la forma y la distribución, lo que añade otra fila a TEST_PLAN.

> **DA-5.** ¿Se registra la revisión de Dani (DP-14) como prueba? **Propuesta:** sí, como REV-09 en TEST_PLAN, para que el criterio de la ficha («etiquetas revisadas por Dani») tenga evidencia con id; la evidencia es su confirmación en el hilo copiada en `07-verification.md`, no una captura. Alternativa: dejar la revisión solo como una nota de la ficha, sin id, lo que incumple HC-04 en ese criterio.

> **DA-6.** ¿Cómo se vigila la paráfrasis? **Propuesta:** una heurística, combinada con la revisión de Dani: ventana de 40 caracteres (igual que `prompt-pool.test.ts`) más secuencias de 7 palabras sin tildes ni mayúsculas, que detectan copias con retoques de puntuación o de formato. No detecta una paráfrasis con otras palabras, y se acepta. Alternativa: solo la ventana de 40 caracteres, más simple pero deja pasar copias con pequeños cambios.

> **DA-7.** ¿Qué idiomas llevan los 3 casos `language`? **Propuesta:** inglés, portugués y francés, uno de cada, con categorías distintas; así el conjunto cubre un idioma que el pool también tiene (inglés, portugués) y otro que no (francés), y T4-13 mide si el acierto cae fuera del español. Alternativa: otros idiomas (por ejemplo, alemán o italiano).
