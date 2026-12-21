# Impact analysis · T4-02 · Esquema de salida y normalización

> Fase 2. Qué toca el cambio, con ids y secciones concretas. Cada dimensión se responde o se marca «No aplica: <motivo>».

## Requisitos

| Id | Cómo lo toca |
| --- | --- |
| RF-08 | Lo cumple en la parte de esquema: categoría de entre las cuatro, confianza y motivo, y una respuesta que no cumple se rechaza. Que no llegue a la base de datos es de T5-01 con T3-07. |
| RF-30 | Lo cumple en el esquema de salida (confianza en [0, 1]); la otra mitad es el `CHECK` de la base de datos (T2-04). |
| RN-01 | Lo usa: el enumerado sale de `CATEGORY_CODES` (C-04), no de una copia. |
| RN-09 · SEC-13 | Lo protege: la validación no devuelve el valor recibido ni un error de Zod con él. |
| INV-10 | Lo apoya: la confianza normalizada es la que compara `isLowConfidence`. |

Ningún requisito cambia ni queda en riesgo.

## Arquitectura

- AD-08: aporta la pieza de validación de la implementación real; el contrato C-06 no cambia.
- ARCHITECTURE §4: fichero nuevo `src/server/classifier/schema.ts`. Importa `zod` y `../../domain/categories`; no importa `next/*`, `server-only`, `ai` ni `@ai-sdk/*`. T4-05 es quien conecta el esquema con AI SDK.
- CA-8 de T3-01 (sin Zod en `src/domain/`): se respeta, el esquema vive en el clasificador.

## Modelo de datos

No aplica: ni tablas ni funciones. La normalización a 3 decimales y los límites 10 a 300 caben en las columnas de DATA_MODEL §3.3 (`model_confidence numeric(4,3)`, `model_reason` de 1 a 500) y las duplican a propósito (defensa en profundidad, §4).

## Seguridad

- SEC-13 y RN-09: el resultado de validar no lleva el valor recibido. Es el único riesgo del cambio, y se prueba con un valor centinela.
- SEC-10 (inyección): el esquema cerrado, con enumerado y sin propiedades extra, es la segunda barrera: una orden incrustada no puede producir un campo ni una categoría nuevos.
- Sin secretos, entradas externas persistentes ni superficie nueva.
- **Revisión de seguridad: obligatoria.** Toca `src/server/classifier/**`; `state.md` la marca `required`.

## Clasificador IA

1. **Entrada:** no cambia (RF-07).
2. **Contrato C-06:** no cambia; lo usa (`ClassificationSuccess`). Los nombres de campo en inglés del contrato los produce la normalización.
3. **Prompt, esquema, modelo, `reasoning`, `providerOptions` o parámetros:** el esquema se crea aquí, antes de que exista ningún prompt ni modelo evaluado. Su forma es la de AI_SPECIFICATION §4, sin cambios. No se repite AT-38 porque aún no hay evaluación; T4-13 la hará con esta versión del esquema.
4. **Defensas de §6:** refuerza la de «salida cerrada»; no cambia ninguna.
5. **Logs:** no añade ninguno.
6. **Modelo real en CI:** no; son pruebas unitarias con valores literales.

## Funcionalidades afectadas

Ninguna pantalla ni comando. Las pruebas actuales (T1-04, T1-05, T3-01, T4-01) no dependen del fichero nuevo.

## Dependencias y contratos

- **Dependencias:** T4-01 fusionada (PR #13). `zod` 4.6.7 ya está en `package.json`.
- **Contratos que usa:** C-04 (`CATEGORY_CODES`) y C-06 (`ClassificationSuccess`, solo el tipo de `category`), ambos congelados.
- **Contratos que crea o cambia:** ninguno de IMPLEMENTATION_PLAN §5.
- **Consumidores:** T4-05 (`Output.object` y validación), T4-11 (enumerado frente a `categories`) y las pruebas del clasificador falso.
- **Choques con otros carriles** (MVP_SCOPE §6.5): ninguno; solo ficheros nuevos en `src/server/classifier/` y `tests/unit/classifier/`. `docs/TEST_PLAN.md` no hace falta tocarlo: AT-07 y AT-08 ya existen.

## Riesgos

| Riesgo | Aplica | Mitigación |
| --- | --- | --- |
| IR-12 (cambios de API en AI SDK 7 / Zod 4) | Sí, bajo | Comprobado en el instalado: `z.strictObject`, `.trim()`, `.overwrite()` y `z.toJSONSchema` conservan el orden de campos y `additionalProperties: false`. Una prueba fija la conversión a JSON Schema. |
| Filtrar la respuesta por el error de validación | Media, impacto alto | La función pública no devuelve `ZodError` ni el valor; prueba con centinela. |
| Redondeo de coma flotante | Baja | `Math.round(x * 1000) / 1000`; casos 0,8234 y 0,8236 en las pruebas, y el rango se valida antes de redondear. |

## Skills aplicadas

`dev-flow`; `ai-classification` (§1 y §3: esquema con `motivo` primero, enumerado cerrado, sin propiedades extra, Zod al recibir); `.claude/rules/classifier.md`; `supabase-security`: no aplica.
