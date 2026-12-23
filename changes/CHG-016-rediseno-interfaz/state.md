---
id: CHG-016
title: "Rediseño de la interfaz y arrastre en el tablero"
type: feature
level: light
source: ad-hoc
phase: done
blocked: false
blocked_reason: ""
branch: chg-016-rediseno-interfaz
security_review: not-required
current_task: ""
request_spec_sha256: a1388c57c8cacf78ce15c1e8e09bdcb8b1406ce3b71ac5928c4942fd6e9623e5
request_plan_sha256: ""
request_docs_sha256: ""
requested_at: 2026-12-23T09:52:29Z
created_at: 2026-12-23T09:50:19Z
updated_at: 2026-12-23T12:29:49Z
---
# Estado del cambio

> Fichero del CLI del harness (`docs/HARNESS_SPEC.md` §3.3.1). No se edita a mano.

## Tareas

| Tarea | Título | Estado | Último registro TDD |
| --- | --- | --- | --- |
| P1 | Tokens de diseño, tipografía de sistema y layout raíz | done | #4 CHECK |
| P2 | Cabecera, shell y avisos | done | #8 CHECK |
| P3 | Tablero responsive, tarjeta y menú «Mover a…» en popover | done | #12 CHECK |
| P4 | Arrastrar y soltar con `@dnd-kit/core` | done | #16 CHECK |
| P5 | Administración: cabecera, KPI, resumen, filtros y lista en tarjetas | done | #20 CHECK |
| P6 | Detalle del ticket, historial, clasificación y acciones | done | #24 CHECK |
| P7 | Login, alta manual, error y 404 | done | #28 CHECK |
| P8 | Revisión responsive y de contraste | done | #29 CHECK |
| P9 | Marca Nomadia Travel | done | #32 CHECK |

## Historial

| Fecha (UTC) | De | A | Actor | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-23T09:50:19Z | — | specification | Claude | Cambio creado |
| 2026-12-23T09:52:29Z | specification | awaiting-approval | Claude | Solicitud de aprobación (criterios de aceptación a1388c57) |
| 2026-12-23T09:58:02Z | awaiting-approval | implementation | J.Daniel (cli) | Especificación y plan aprobados |
| 2026-12-23T11:45:39Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-23T11:58:39Z | verification | completion | Claude | Criterios de salida comprobados |
| 2026-12-23T12:03:15Z | completion | done | Claude | Criterios de salida comprobados |
| 2026-12-23T12:18:18Z | done | verification | Claude | Vuelta a verificación desde done para reverificar tras integrar main (PR sin fusionar) |
| 2026-12-23T12:18:20Z | verification | implementation | Claude | Vuelta a implementación tras la verificación |
| 2026-12-23T12:20:48Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-23T12:29:38Z | verification | completion | Claude | Criterios de salida comprobados |
| 2026-12-23T12:29:49Z | completion | done | Claude | Criterios de salida comprobados |

## Bitácora

Decisiones tomadas durante el trabajo, siguiente paso y bloqueos, una línea con fecha por entrada (`note`).

- 2026-12-23T10:14:13Z · P2: el mock de next/navigation de authenticated-shell.test.ts añade usePathname porque la cabecera ahora incluye la navegación con enlace activo; no cambia ninguna aserción. nav-links.test.ts y los ficheros nuevos brand/nav-links entran en P2.
- 2026-12-23T10:22:18Z · P3: board-view.test e interactive-board.test leen el texto del título sin etiquetas porque el recuento va en una pastilla; los valores esperados («Nuevo (2)») no cambian.
- 2026-12-23T10:43:53Z · P5: la prueba nueva de SummaryTable decodifica &amp; en el atributo class (error de la propia prueba). La casilla de filtro no lleva estilo has-[:checked] porque la prueba AT-24 exige que no aparezca «checked» sin filtros.
- 2026-12-23T11:01:00Z · P7: el estilo de campo inválido usa aria-[invalid=true]: porque AT-26 exige que el texto aria-invalid no aparezca sin errores; la prueba TP-26 nueva se ajusta a esa clase.
- 2026-12-23T11:05:47Z · P8: dos selectores E2E (tests/e2e-db) se acotan porque la estructura cambia a propósito: admin.spec mira «Confianza 069» dentro de la tabla (la lista móvil oculta repite los asuntos) y manual-ticket.spec pulsa «Nuevo ticket» dentro de main (la cabecera del administrador también lo enlaza). Sin cambiar aserciones.
- 2026-12-23T11:18:32Z · P8 en pausa: format:check, lint (3 avisos previos en tests/unit/classifier), typecheck, test:unit (1099/1099) y build en verde a mano. Falta la medición REV-11 y test:e2e:db, que necesitan la base local; el candado .worktrees/.db-lock lo tiene otra sesión (T7-04 verify). Dani pidió aviso antes de verify.
- 2026-12-23T11:26:24Z · P8: test:e2e:db dio 2 fallos (board AT-22 y move-card AT-20): Chromium nombraba las columnas «Nuevo ( 2 )» por los paréntesis sr-only. Arreglo: aria-label exacto en el h2 de cada columna, con prueba TP-26 en board-view.test.
- 2026-12-23T11:58:36Z · Revisión I1: los dos arreglos de board-view.tsx hechos en P8 (aria-label exacto del h2, 0edb2cb; columnas relative, 62938e4) se escribieron prueba primero y su RED se vio a mano (npm run test:unit -- board-view.test.ts: «1 failed | 14 passed» y «1 failed | 15 passed» antes de cada arreglo), pero P8 es TDD no aplica y el registro no los recoge. No se reescribe 06-tdd-log.md.
