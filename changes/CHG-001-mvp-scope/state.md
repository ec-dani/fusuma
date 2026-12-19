---
id: CHG-001
title: "Alcance del MVP y ajustes del backlog"
type: docs
source: ad-hoc
phase: planning
blocked: false
blocked_reason: ""
branch: chg-001-mvp-scope
security_review: required
current_task: ""
request_spec_sha256: ""
request_plan_sha256: ""
request_docs_sha256: ""
requested_at: ""
created_at: 2026-12-19T22:31:23Z
updated_at: 2026-12-19T22:57:27Z
---
# Estado del cambio

> Fichero del CLI del harness (`docs/HARNESS_SPEC.md` §3.3.1). No se edita a mano.

## Tareas

| Tarea | Título | Estado | Último registro TDD |
| --- | --- | --- | --- |

## Historial

| Fecha (UTC) | De | A | Actor | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-19T22:31:23Z | — | discovery | Claude | Cambio creado |
| 2026-12-19T22:37:57Z | discovery | impact | Claude | Criterios de salida comprobados |
| 2026-12-19T22:39:30Z | impact | specification | Claude | Criterios de salida comprobados |
| 2026-12-19T22:55:33Z | specification | planning | Claude | Criterios de salida comprobados |

## Bitácora

Decisiones tomadas durante el trabajo, siguiente paso y bloqueos, una línea con fecha por entrada (`note`).

- 2026-12-19T22:57:26Z · Corrección de 02-impact (riesgo de worktrees): tsc no recorre .worktrees/ porque el ** de TypeScript no entra en carpetas que empiezan por punto (typescript.js, doubleAsteriskRegexFragment); ESLint sí (solo ignora node_modules/ y .git/). La tarea de configuración toca .gitignore y eslint.config.mjs, no tsconfig.json (DD-5).
- 2026-12-19T22:57:26Z · Un worktree anidado en .worktrees/ sin node_modules propio resuelve los paquetes desde D:/Code/FUSUMA/node_modules (comprobado: npm run typecheck y npm run lint pasan en este worktree sin instalar nada). DEV_FLOW §8 y MVP_SCOPE §6.1 piden npm ci en cada worktree.
- 2026-12-19T22:57:27Z · security_review quedó en required al pasar de impact a specification porque el impacto cita SEC críticos (SEC-06 por T3-12). En verificación hace falta security-reviewer: alcance, que ningún control pierda tarea y prueba del MVP (TRACEABILITY_MATRIX §1.8).
