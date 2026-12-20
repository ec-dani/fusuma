# Plan · T3-01 · Tipos y reglas puras del dominio

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Este fichero no cambia tras la aprobación: el progreso se registra en `state.md` y `06-tdd-log.md`.

## 1. Estrategia

Todo es código puro de `src/domain/`, así que todas las pruebas son unitarias (nivel U, proyecto `unit` de Vitest), sin base de datos ni red. Cada tarea crea un fichero de `src/domain/` (DD-2 de la especificación) con su fichero de prueba en `tests/unit/domain/`, empezando por los enumerados, de los que dependen las etiquetas, el orden de columnas y el predicado. La comprobación de pureza (CA-8) va al final, cuando ya existen todos los ficheros que revisa. Las pruebas importan con el alias `@/domain/…` (activado en T1-04).

Cada tarea sigue RED → GREEN → REFACTOR: la prueba se escribe primero y falla porque el módulo no existe o no exporta lo esperado.

## 2. Tareas

### P1 · Enumerados y categorías

- **Depende de:** —
- **Ficheros:** `src/domain/enums.ts`, `src/domain/categories.ts`, `tests/unit/domain/enums.test.ts`, `tests/unit/domain/categories.test.ts`
- **Pruebas:** TP-11
- **Comando:** `npm run test:unit -- tests/unit/domain/enums.test.ts tests/unit/domain/categories.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** CA-1 y CA-3 en verde: las siete tuplas de DATA_MODEL §2 con sus tipos derivados, y los cuatro códigos de categoría con sus nombres (DA-3), aceptados por `z.enum` y con `otros` rechazado.

### P2 · Etiquetas en español

- **Depende de:** P1
- **Ficheros:** `src/domain/labels.ts`, `tests/unit/domain/labels.test.ts`
- **Pruebas:** TP-11
- **Comando:** `npm run test:unit -- tests/unit/domain/labels.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** CA-2 en verde: cada valor de cada enumerado tiene la etiqueta de DATA_MODEL §2, DA-4 y DA-5, y la prueba recorre las tuplas de P1 para comprobar que ninguno queda sin etiqueta.

### P3 · Orden de columnas del tablero

- **Depende de:** P1
- **Ficheros:** `src/domain/board.ts`, `tests/unit/domain/board.test.ts`
- **Pruebas:** TP-11
- **Comando:** `npm run test:unit -- tests/unit/domain/board.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** CA-4 en verde.

### P4 · Predicado de baja confianza

- **Depende de:** P1
- **Ficheros:** `src/domain/low-confidence.ts`, `tests/unit/domain/low-confidence.test.ts`
- **Pruebas:** TP-11
- **Comando:** `npm run test:unit -- tests/unit/domain/low-confidence.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** CA-5 en verde, con todos sus casos (límites 0,69, 0,699 y 0,70, revisado, `manual_assignment`, sin origen, confianza nula y umbral 0,80).

### P5 · Catálogo de errores

- **Depende de:** —
- **Ficheros:** `src/domain/errors.ts`, `tests/unit/domain/errors.test.ts`
- **Pruebas:** TP-11
- **Comando:** `npm run test:unit -- tests/unit/domain/errors.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** CA-6 y CA-7 en verde: los ocho códigos de DATA_MODEL §5.1 con los mensajes de DA-1, el mensaje genérico de DA-2 para `XX000`, la cadena vacía y `__proto__`, y la guarda de tipo.

### P6 · Pureza de `src/domain/`

- **Depende de:** P1, P2, P3, P4, P5
- **Ficheros:** `tests/unit/domain/forbidden-imports.ts`, `tests/unit/domain/purity.test.ts`
- **Pruebas:** TP-11
- **Comando:** `npm run test:unit -- tests/unit/domain/purity.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** CA-8 en verde. RED: la prueba usa una utilidad de pruebas que todavía no existe (`forbidden-imports.ts`, que extrae de un texto fuente las importaciones que no empiezan por `./`) con ejemplos en línea (`import 'server-only'` y `from 'next/headers'` prohibidas, `from './enums'` permitida). GREEN: la utilidad existe y la misma prueba recorre cada `.ts` de `src/domain/` y comprueba que no tiene importaciones prohibidas. Todo vive en `tests/`; no se crea nada temporal en `src/`.

## 3. Orden y paralelismo

P1 → P2 → P3 → P4 → P5 → P6. `npm run typecheck`, `npm run lint` y el resto de gates los ejecuta `verify` en la verificación (fase 7), que además demuestra la parte de tipos de CA-1 y CA-2. P2, P3 y P4 solo dependen de P1, y P5 de nada, pero dentro de un cambio va una tarea en curso cada vez (CLAUDE.md), así que se hacen en serie y en este orden. Ninguna toca ficheros de otro carril.

## 4. Riesgos del plan

| Riesgo | Qué se hará |
| --- | --- |
| La parte de tipos de CA-1 y CA-2 (`expectTypeOf`, `Record` exhaustivo) no la comprueba `vitest run`. | Se ejecuta `npm run typecheck` en cada REFACTOR y lo exige `verify`; un fallo de tipos vuelve la tarea a GREEN. |
| El lint actual (`eslint-config-next`) no tiene aún las reglas de arquitectura de T1-03. | CA-8 cubre la pureza de `src/domain/` mientras tanto. |
| Otro carril fusiona en `main` algo que toca `tests/unit/` o `vitest.config.ts`. | Rebase antes de verificar; si cambia algo en lo que se apoya el plan, `reopen`. |

## 5. Definition of Done aplicable

- §2 completa. §2.1, último punto: el cambio **crea** C-04 y no modifica las fuentes que lo definen (DOMAIN_MODEL §1, §2 y DATA_MODEL §2, §5.1); los textos nuevos que no están en ellas (mensajes de error y etiquetas de eventos) quedan fijados en la especificación (DA-1, DA-5).
- §3.3, primer punto (sin imports de `next/*` ni `server-only` en `src/domain/`), verificado por CA-8. Los otros dos puntos de §3.3 no aplican: no hay servicios con dependencias ni clasificador.
- Ninguna excepción de §4.

## 6. Revisión previa

Subagente `spec-reviewer`, 20/12/2026. Veredicto inicial: cambios necesarios, con dos bloqueantes, ambos resueltos:

- **R1** (P7 sin ruta en «Ficheros», falla HC-05): P7 eliminada; typecheck y lint quedan para `verify` en la verificación.
- **R2** (RED de P6 imposible: fichero temporal en `src/` bloqueado por HR-06 y árbol sucio): la lógica pasa a una utilidad de pruebas en `tests/unit/domain/`, con RED real sobre ejemplos en línea.

Observaciones aplicadas: O1 (cómo se comprueba la parte de tipos de CA-1 y CA-2), O2 (SEC-14 en CA-6 y CA-7), O3 (nueva DA-6 sobre la categoría inexistente), O5 (CA-8 explica por qué es más estricto que ARCHITECTURE §4), O6 (riesgo de `z.enum` retirado: Zod 4.6.7 acepta la tupla `readonly`, comprobado por el revisor), O7 (riesgo del lint corregido), O8 (todo confirmado antes de `advance`) y O9 (`sort_order` del seed en DA-3). O4 (cita de ARCHITECTURE §8 en `01-discovery.md`, que debía ser §10) no se corrige en un artefacto de una fase cerrada; la corrección consta en `02-impact.md` § Arquitectura.

Pregunta del revisor para Dani, recogida en DA-1: los textos de DA-1 y DA-5 forman parte de C-04 y quedan en este cambio, no en un documento normativo.
