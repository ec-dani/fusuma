# Discovery · CHG-008 · CI: lint, format:check y typecheck en cada push y PR

> Fase 1. Qué se quiere cambiar, por qué y qué problema resuelve. Todavía sin solución.

## Qué se quiere cambiar

Que la CI de GitHub ejecute en cada push y PR `npm run lint`, `npm run format:check` y `npm run typecheck`, además de los checks actuales del harness, para que las reglas de lint de arquitectura y seguridad protejan `main`.

## Por qué

T1-03 (PR abierto, rama `t1-03-lint-arquitectura`) añade las reglas de ESLint de arquitectura y seguridad y el script `format:check`. Hoy el único workflow, `.github/workflows/harness.yml`, comprueba el proceso y no el código (HARNESS_SPEC §10), así que esas reglas solo se ejecutan si alguien las lanza a mano. Motivan el cambio: RNF-01 (TypeScript estricto, TP-02), SEC-16 y DEFINITION_OF_DONE §2.5 (la CI es lo que integra ramas paralelas con garantías).

## Problema que resuelve

Un PR que rompe una regla de importación o de formato no se detecta hasta que Dani o un revisor lo ve. En L2 y L3 hay varias ramas en paralelo, así que el riesgo es real. Sin el check, la protección de `main` no puede exigir lint ni formato.

## Origen

Petición de Dani de 21/12/2026 («Abre ese cambio pequeño de harness»), a partir del encargo del coordinador: que la CI ejecute también lint, `format:check` y, si encaja sin mucho coste, typecheck. Se solapa en parte con la ficha **T1-06 · Pipeline de CI** (primer criterio: `npm ci`, typecheck, lint, `test:unit`, build y `npm audit`); ver DA-1 de la especificación.

## Fuera de alcance

- `test:unit`, `npm run build` y `npm audit --audit-level=high`: son de T1-06 (TP-14).
- Marcar el check como obligatorio en la protección de `main`: es un ajuste de GitHub que hace Dani (DP-16, VER-09).
- Añadir o corregir reglas de lint o de formato: son de T1-03.
- `test:db` y `test:e2e` (necesitan Supabase local): T2-09.

## Preguntas abiertas

| # | Pregunta | Dónde se buscó | Qué pasa con ella |
| --- | --- | --- | --- |
| 1 | ¿Este cambio y T1-06 son lo mismo o conviven? | TASK_BREAKDOWN T1-06, MVP_SCOPE DM-06, HARNESS_SPEC §10 | DA-1 de la especificación. |
| 2 | ¿Pasa `format:check` sobre todo el repositorio una vez fusionado T1-03? | Rama `t1-03-lint-arquitectura` | Se comprueba en verificación con T1-03 integrado; DA-3. |
