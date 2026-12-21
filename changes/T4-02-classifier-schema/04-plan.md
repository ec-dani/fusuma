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

## 3. Orden y paralelismo

P1 → P2 → P3 → P4, en serie: las cuatro tocan `schema.ts`. Ninguna toca ficheros de otro carril. Los gates completos los ejecuta `verify` en la fase 7.

## 4. Riesgos del plan

| Riesgo | Qué se hará |
| --- | --- |
| La conversión a JSON Schema de Zod 4 cambia entre versiones. | CA-1 fija el resultado con `z.toJSONSchema`; la versión de `zod` está fijada. |
| Un `safeParse` que devuelve el error de Zod filtraría la respuesta. | CA-7 comprueba el resultado exacto `{ ok: false }` con un centinela. |
| Redondeo de coma flotante en el límite de 3 decimales. | Los casos de CA-3 evitan los empates exactos; la regla es `Math.round(x * 1000) / 1000`. |

## 5. Definition of Done aplicable

- §2 completa. §2.1: no cambia ningún contrato; AI_SPECIFICATION §4 se actualiza con versión «pendiente» (regla de versionado por carriles).
- §3.3: sin `next/*` ni `server-only` (CA-8); respuesta inválida fuera de resultados y logs (CA-7). No hay prompt, esquema evaluado ni modelo nuevos: no hace falta AT-38.
- Revisión de seguridad obligatoria: toca `src/server/classifier/**`.

## 6. Revisión previa

<!-- Pendiente del subagente spec-reviewer. -->
