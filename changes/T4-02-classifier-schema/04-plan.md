# Plan · T4-02 · Esquema de salida y normalización

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Este fichero no cambia tras la aprobación: el progreso se registra en `state.md` y `06-tdd-log.md`.

## 1. Estrategia

Todo vive en `src/server/classifier/schema.ts`, sin E/S: pruebas unitarias en `tests/unit/classifier/`, con valores literales y sin modelo. P1 crea el fichero con la forma mínima del esquema (los tres campos en orden, sin propiedades extra, enumerado de `CATEGORY_CODES`), y por eso su RED es real: el módulo aún no existe. La comprobación de pureza (CA-8) va en P1 por la misma razón y reutiliza `forbiddenImports` de `tests/unit/domain/forbidden-imports.ts`. P2 y P3 añaden el redondeo y el recorte con sus límites, cada una con un RED que falla por la aserción que falta. P4 añade `parseClassifierOutput`, cuyo RED es que la función no existe. La parte de tipos de CA-6 se comprueba con `expectTypeOf` y `npm run typecheck`.

## 2. Tareas

### P1 · Esquema estricto, orden, enumerado y pureza

- **Depende de:** —
- **Ficheros:** `src/server/classifier/schema.ts`, `tests/unit/classifier/schema-shape.test.ts`, `tests/unit/classifier/schema-purity.test.ts`
- **Pruebas:** AT-08
- **Comando:** `npm run test:unit -- tests/unit/classifier/schema-shape.test.ts tests/unit/classifier/schema-purity.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** CA-1, CA-2 y CA-8 en verde. RED: `schema.ts` no existe.

### P2 · Confianza: rango y redondeo a 3 decimales

- **Depende de:** P1
- **Ficheros:** `src/server/classifier/schema.ts`, `tests/unit/classifier/schema-confidence.test.ts`
- **Pruebas:** AT-07, AT-08
- **Comando:** `npm run test:unit -- tests/unit/classifier/schema-confidence.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** CA-3 en verde. RED: `0,8234` sale sin redondear.

### P3 · Motivo recortado de 10 a 300 caracteres y estructura

- **Depende de:** P2
- **Ficheros:** `src/server/classifier/schema.ts`, `tests/unit/classifier/schema-reason.test.ts`
- **Pruebas:** AT-07, AT-08
- **Comando:** `npm run test:unit -- tests/unit/classifier/schema-reason.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** CA-4 y CA-5 en verde. RED: un motivo con espacios no se recorta y uno de 9 caracteres se acepta.

### P4 · `parseClassifierOutput` sin filtrar la respuesta

- **Depende de:** P3
- **Ficheros:** `src/server/classifier/schema.ts`, `tests/unit/classifier/schema-parse.test.ts`
- **Pruebas:** AT-07, AT-08
- **Comando:** `npm run test:unit -- tests/unit/classifier/schema-parse.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** CA-6 y CA-7 en verde, con `npm run typecheck` en el REFACTOR. RED: `parseClassifierOutput` no existe.

### P5 · Corregir el tipado de la prueba de forma del esquema

- **Depende de:** P4
- **Ficheros:** `tests/unit/classifier/schema-shape.test.ts`
- **Pruebas:** AT-08
- **Comando:** `npm run typecheck`
- **TDD:** no aplica: corrige un error de tipos de una prueba que ya pasa (conversión del JSON Schema sin pasar por `unknown`), y la comprobación es el propio `typecheck`. Surgió en la verificación (`verify` falló en `typecheck` y `build`).
- **DoD:** §2
- **Hecho cuando:** `npm run typecheck` y `npm run test:unit -- tests/unit/classifier/schema-shape.test.ts` en verde.

### P6 · `parseClassifierOutput` no lanza ni con un objeto hostil

- **Depende de:** P5
- **Ficheros:** `src/server/classifier/schema.ts`, `tests/unit/classifier/schema-parse.test.ts`
- **Pruebas:** AT-08
- **Comando:** `npm run test:unit -- tests/unit/classifier/schema-parse.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** un objeto con un getter que lanza un texto centinela y un `Proxy` que lanza dan exactamente `{ ok: false }` y la serialización no contiene el centinela (hallazgo S1 de la revisión de seguridad, que cumple CA-7 de forma más estricta). RED: la excepción se propaga.

## 3. Orden y paralelismo

P1 → P2 → P3 → P4 → P5 → P6, en serie: P1 a P4 y P6 tocan `schema.ts`. Ninguna toca ficheros de otro carril. Los gates completos los ejecuta `verify` en la fase 7.

## 4. Riesgos del plan

| Riesgo | Qué se hará |
| --- | --- |
| La conversión a JSON Schema de Zod 4 cambia entre versiones. | CA-1 fija el resultado con `z.toJSONSchema`; la versión de `zod` está fijada. |
| Un `safeParse` que devuelve el error de Zod filtraría la respuesta. | CA-7 comprueba el resultado exacto `{ ok: false }` con un centinela. |
| Redondeo de coma flotante en el límite de 3 decimales. | Los casos de CA-3 evitan los empates exactos; la regla es `Math.round(x * 1000) / 1000` y el rango se comprueba antes de redondear. |

## 5. Definition of Done aplicable

- §2 completa. §2.1: no cambia ningún contrato; AI_SPECIFICATION §4 se actualiza con versión «pendiente» (regla de versionado por carriles).
- §3.3: sin `next/*` ni `server-only` (CA-8); respuesta inválida fuera de resultados y logs (CA-7).
- §3.6 (prompt, esquema o modelo): no aplica porque T4-02 crea el esquema inicial, sin prompt ni modelo evaluados todavía; AT-38 la hará T4-13 con este esquema.
- Revisión de seguridad obligatoria: toca `src/server/classifier/**`.

## 6. Revisión previa

`spec-reviewer` (21/12/2026): «listo para aprobación», sin bloqueantes y 7 observaciones, atendidas así:

- O1: CA-3 y DD-2 fijan que el rango se valida antes de redondear (`1.0004` y `-0.0004` se rechazan, `0,9996` pasa a `1`).
- O2: CA-7 se acota a entradas realistas, incluido `BigInt`.
- O3: nueva DA-3 para el id de la prueba de pureza.
- O4: §5 deja escrito por qué no aplica DEFINITION_OF_DONE §3.6.
- O5: 02-impact alineado con CA-3.
- O6: DD-2 cita DA-2.
- O7: P1 mezcla forma y pureza; se acepta (tamaño S).

El revisor comprobó con el Zod instalado que el recorte va antes de contar, que `overwrite` y `trim` no rompen la conversión a JSON Schema y que el orden de campos y `additionalProperties: false` se conservan.
