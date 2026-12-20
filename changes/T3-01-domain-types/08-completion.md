# Cierre · T3-01 · Tipos y reglas puras del dominio

> Fase 8. Documentación, trazabilidad y estado del proyecto al día.

## 1. Resumen

`src/domain/` tiene ya el contrato **C-04**: las siete tuplas de DATA_MODEL §2 con sus tipos, los cuatro códigos de categoría (fuente del esquema del LLM) y sus nombres, las etiquetas en español, el orden de columnas de RF-17, `isLowConfidence` según INV-10 y el catálogo de mensajes genéricos para los errores de DATA_MODEL §5.1. Es código puro, sin Next ni E/S, cubierto por 36 pruebas TP-11 de nivel U. C-04 queda congelado al fusionar.

## 2. Documentación actualizada

| Documento | Versión | Cambio |
| --- | --- | --- |
| `docs/TASK_BREAKDOWN.md` (registro) | Sin subir (la sube la consolidación) | Ficha de T3-01: estado «hecha» y casillas marcadas. |

Ningún documento normativo cambia (`03-spec.md` §7). Los textos nuevos de C-04 que no están en `docs/` (mensajes de error y etiquetas de eventos) quedan fijados en `03-spec.md` (DA-1, DA-2, DA-5). README: no cambia.

## 3. Trazabilidad

| Requisito | Tarea | Prueba |
| --- | --- | --- |
| RF-17 (orden de columnas) | T3-01 | TP-11 · `tests/unit/domain/board.test.ts` |
| RF-31 · INV-10 (predicado) | T3-01 | TP-11 · `tests/unit/domain/low-confidence.test.ts` |
| RNF-12 (etiquetas) | T3-01 | TP-11 · `tests/unit/domain/labels.test.ts` |
| RN-01 (categorías cerradas) | T3-01 | TP-11 · `tests/unit/domain/categories.test.ts` |
| SEC-14 (errores genéricos) | T3-01 | TP-11 · `tests/unit/domain/errors.test.ts` |
| ARCHITECTURE §4 (dominio puro) | T3-01 | TP-11 · `tests/unit/domain/purity.test.ts` |

TRACEABILITY_MATRIX ya recoge T3-01 y TP-11 en RF-17, RF-31 y RNF-12; no hay ids nuevos y no se modifica.

## 4. Estado del proyecto

- Ficha T3-01 de TASK_BREAKDOWN marcada como hecha; el número del PR se completa al abrirlo.
- Contribuye al hito **H3** de IMPLEMENTATION_PLAN §3 (F3), que no queda cumplido: faltan las funciones de Postgres (T3-02 en adelante, tras T2-10).
- Desbloquea T4-01 (siguiente del carril L2), T3-09, T3-10 y T6-01 en cuanto se fusione.
- `changes/INDEX.md` regenerado con `index`.

## 5. Desviaciones

Ninguna respecto a lo aprobado. Tras la revisión de código hubo una vuelta `verification → implementation → verification` sin cambios de código: se intentó corregir I1 en P6, el harness no permite reabrir una tarea hecha y el cambio se deshizo antes de confirmarlo (bitácora de `state.md`).

## 6. Trabajo nuevo propuesto

| Propuesta | Motivo | Referencias | Quién |
| --- | --- | --- | --- |
| Regla de lint `no-restricted-imports` (o equivalente) sobre `src/domain/**` que prohíba todo lo que no sea del propio dominio, incluidas rutas que salen de la carpeta, subcarpetas y `.tsx`/`.mts` | La guarda de CA-8 no recorre subcarpetas, ignora `.tsx`/`.mts` y acepta `./../…` | I1 de la revisión · CA-8 · ARCHITECTURE §4 | T1-03 (L3) |
| Que T2-07 importe `CATEGORY_CODES` y `CATEGORY_NAMES` de `src/domain/categories.ts` y use el orden de la tupla como `sort_order` | Una sola fuente de códigos, nombres y orden | DA-3 | T2-07 (L3) |
| Que `correct_ticket_category` (y `assign_ticket_category`, fuera del MVP) devuelvan `invalid_input` para una categoría inexistente | No añadir códigos fuera de C-04; uno nuevo se vería como mensaje genérico sin aviso | DA-6 | T3-03 (y T3-04) |
| Prueba DB que compare `CATEGORY_CODES` con `categories.code` | Correspondencia que pide AI_SPECIFICATION §4; necesita base de datos | AI_SPECIFICATION §4 | T2-10 o una tarea de F4 |
| Usar extensión `.ts` en las importaciones internas del dominio si alguna pasa a importar un valor | Los scripts que se ejecutan con `node` y eliminación de tipos no resuelven rutas sin extensión; hoy todas son `import type` | M4 de la revisión | T2-07 y T5-02, al importar el dominio desde `scripts/` |
| `BOARD_COLUMNS` con `as const satisfies readonly TicketStatus[]`; pasar Prettier a `src/domain/` y `tests/unit/domain/` | Coherencia con DD-1 y ancho de línea cuando exista el gate `format` | M1 y M2 de la revisión | T1-03 o el primer cambio que toque esos ficheros |
| Avisos para consumidores de C-04: `isLowConfidence` recibe camelCase con `reviewedAt: string \| null` (T3-09 convierte); `CLASSIFICATION_STATUS_LABELS.classified` es `null` (T6-01); el esquema Zod del modelo vive en `src/server/classifier/` porque CA-8 prohíbe `zod` en el dominio (T4-02); los códigos del clasificador no van en `DOMAIN_ERROR_CODES` (T4-01) | Riesgos señalados por la revisión | Revisión de código · C-04 | T3-09, T6-01, T4-01, T4-02 |
| Reabrir una tarea `done` después de `back` | Impidió corregir I1 aquí; ya lo propusieron T1-09 y T1-04 | HC-19 | Cambio `harness` (CHG) |

## 7. Pull request

Pendiente de abrir con el permiso de Dani. Título: `feat(domain): tipos y reglas puras del dominio [T3-01]`.
