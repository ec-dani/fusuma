# Cierre · T1-10 · Fichero del pool y su esquema

> Fase 8. Documentación, trazabilidad y estado del proyecto al día.

## 1. Resumen

El pool de 50 correos (`data/emails.json`) queda protegido por una prueba con su SHA-256 y validado con un esquema Zod estricto (`src/server/tickets/email-pool-schema.ts`). `loadEmailPool()` (`src/server/tickets/email-pool.ts`) lo importa de forma estática y lo valida entero, todo o nada. Un fichero con un campo de más, de menos o inválido falla con `EmailPoolError`, que nombra posición, campo y motivo y nunca el contenido de los correos. El fichero no se ha tocado: ya estaba en `main` desde T1-02.

## 2. Documentación actualizada

Ninguno: ARCHITECTURE §4 y §5, DATA_MODEL §3.3 y TEST_PLAN (TP-07) ya describían el comportamiento. README sin cambios.

## 3. Trazabilidad

RF-01 y RF-04 → T1-10 → TP-07 (52 casos en `tests/unit/email-pool/`). TRACEABILITY_MATRIX ya recogía esas filas; sin cambios.

## 4. Estado del proyecto

Ficha T1-10 de TASK_BREAKDOWN con `**Estado:** hecha` y criterios marcados (la edición no sube la versión del documento: es un cambio `feature`). Contribuye al hito de F1; la tarea no lo cierra por sí sola. `changes/INDEX.md` regenerado.

## 5. Desviaciones

Ninguna. Los cinco menores del code-reviewer (M1 a M5, ver `07-verification.md` §4) quedan sin aplicar a propósito.

## 6. Trabajo nuevo propuesto

- **Derivar `PoolEmail` con `z.infer`** del esquema en lugar de escribirlo a mano (M1) y afinar aserciones de motivo y posición (M2, M3). Mejora menor para quien toque el módulo en T5-02.
- **Longitud en caracteres frente a unidades UTF-16 (M4):** Zod cuenta unidades UTF-16 y Postgres caracteres; un texto con emojis podría rechazarse con menos caracteres reales. Falla por el lado seguro y los 50 correos pasan. Si importa, que T5-02 o T2-02 lo decida.

## 7. Pull request

Pendiente de abrir (Dani confirma el push y el PR). Título: `feat(pool): fichero del pool y su esquema [T1-10]`.
