# Cierre · T1-03 · Lint, formato y reglas de arquitectura

> Fase 8. Documentación, trazabilidad y estado del proyecto al día.

## 1. Resumen

`npm run lint` falla ahora con `dangerouslySetInnerHTML` (`react/no-danger`, que no estaba activa), `auth.getSession` en todas sus formas, `ai`, `ai/*` y `@ai-sdk/*` fuera de `src/server/classifier/`, y `next`, `next/*` y `server-only` en `src/domain/`, `src/server/tickets/` y `src/server/classifier/`, por `import`, `export … from`, `import()` y `require`, en cualquier extensión de código. `npm run format:check` y `npm run format` existen y el repositorio pasa Prettier: se reformatearon 18 ficheros de código y pruebas de L1 y L2 en un commit mecánico. Cada regla tiene sus muestras en `tests/lint-fixtures/` y su prueba TP-01 (172 casos).

## 2. Documentación actualizada

`README.md`: comandos `format` y `format:check` y descripción del lint. Ningún documento normativo de `docs/` cambia, así que no hay versión nueva.

## 3. Trazabilidad

RNF-01, SEC-06 y SEC-11 → T1-03 → TP-01 (`tests/unit/lint/`). TRACEABILITY_MATRIX ya recogía T1-03 en esas tres filas; sin cambios.

## 4. Estado del proyecto

Ficha T1-03 con `**Estado:** hecha` y criterios marcados. Contribuye al hito H1 de F1 (IMPLEMENTATION_PLAN §3: CI obligatorio en verde y esqueleto desplegado); no lo cumple por sí sola, porque faltan la CI y el despliegue. `changes/INDEX.md` regenerado.

## 5. Desviaciones

Dos, ambas dentro del plan: (1) la ficha pedía «un fichero de muestra por regla»; hay 38 muestras para cubrir cada forma de importar y de leer `getSession`. (2) Se añadieron las tareas P4 (el formateo de Prettier movió las directivas `@ts-expect-error` de `contract-input.test.ts` y rompió `typecheck`) y P5 (hallazgos de las revisiones: ids `TP-01 CA-n` en los títulos, extensiones `.js`, `.cjs`, `.mts` y `.cts`, acceso computado). Ninguna cambió los criterios de aceptación. (3) Tras fusionar T2-04 (PR 18) se integró `main` en la rama y se añadió P6: formato de los 10 ficheros nuevos o cambiados de `tests/db/schema/`, en un commit mecánico.

## 6. Trabajo nuevo propuesto

- **Ejecutar lint y formato en CI.** `.github/workflows/harness.yml` solo corre el harness; `npm run lint`, `format:check`, `typecheck` y las pruebas no corren en CI. Es un cambio `harness` (o la tarea de CI que Dani decida). Sin eso, las reglas de T1-03 solo las ejecuta quien lanza `verify`.
- **Cerrar los límites de SEC-11 en el lint:** `React.createElement` con `dangerouslySetInnerHTML`, el spread de props e `innerHTML` por `ref` no se detectan. Baja probabilidad; propuesta de tarea pequeña con dos selectores y sus muestras.
- **Mostrar `stderr` en la aserción de `format-config.test.ts`** si `prettier --check .` falla sin avisos (una vez falló sin causa clara; ver `07-verification.md` §4).
- **Tres avisos del lint** (`_motivo`, `_categoria` y `_confianza` sin usar en `tests/unit/classifier/schema-reason.test.ts`, de L2): DA-5 acepta los avisos; los arregla L2 cuando toque ese fichero.
- **Aviso para L1 y L2 tras fusionar:** al traer `main` tendrán que pasar Prettier en sus ramas, y `T2-04` (L1) sigue abierta y toca ficheros reformateados; conviene fusionar T1-03 después de T2-04 o que T2-04 pase Prettier al traer `main`.

## 7. Pull request

https://github.com/ec-dani/fusuma/pull/17 · `feat(lint): reglas de arquitectura y formato [T1-03]`
