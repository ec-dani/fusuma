---
id: T8-08
title: "README final y entrega"
type: docs
level: light
source: backlog
phase: done
blocked: false
blocked_reason: ""
branch: t8-08-readme-final
security_review: not-required
current_task: ""
request_spec_sha256: 2e8d8d96c47aee6dc93f43b9dc7cc4082ba262564bafe3f7bca7fb05905b4e19
request_plan_sha256: ""
request_docs_sha256: ""
requested_at: 2026-12-23T00:55:17Z
created_at: 2026-12-23T00:51:33Z
updated_at: 2026-12-23T14:33:16Z
---
# Estado del cambio

> Fichero del CLI del harness (`docs/HARNESS_SPEC.md` §3.3.1). No se edita a mano.

## Tareas

| Tarea | Título | Estado | Último registro TDD |
| --- | --- | --- | --- |
| P1 | Secciones estables del README | done | #1 CHECK |
| P2 | Datos de entrega | done | #2 CHECK |
| P3 | Cierre de la entrega | done | #3 CHECK |

## Historial

| Fecha (UTC) | De | A | Actor | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-23T00:51:33Z | — | specification | Claude | Cambio creado |
| 2026-12-23T00:55:17Z | specification | awaiting-approval | Claude | Solicitud de aprobación (criterios de aceptación 2e8d8d96) |
| 2026-12-23T13:24:54Z | awaiting-approval | implementation | J.Daniel (cli) | Especificación y plan aprobados |
| 2026-12-23T13:32:56Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-23T14:22:05Z | verification | completion | Claude | Criterios de salida comprobados |
| 2026-12-23T14:23:35Z | completion | verification | Claude | Vuelta a verificación para reverificar tras integrar main |
| 2026-12-23T14:30:36Z | verification | completion | Claude | Criterios de salida comprobados |
| 2026-12-23T14:33:16Z | completion | done | Claude | Criterios de salida comprobados |

## Bitácora

Decisiones tomadas durante el trabajo, siguiente paso y bloqueos, una línea con fecha por entrada (`note`).

- 2026-12-23T10:02:54Z · Datos recibidos (coordinación, 23/12 10:02Z), para P1/P2 tras la aprobación: (1) cifras de AT-38/AT-39 solo de las evidencias de T4-13 (PR 52) y T7-04, no del mensaje; (2) discrepancia confirmada leyendo src/server/tickets/system-tickets.ts:15-21: la importación solo recoge tickets en «pending»; los «failed» se recuperan con «Reintentar». El README lo dice mal en la sección del script de importación (línea ~127: «se reintentan al volver a importar»): corregir solo el texto, sin ampliar el alcance ni tocar docs/ (esa sección puede solaparse con T5-06/CHG-014: coordinar); (3) explicar en el README que la importación web del administrador no lleva ritmo y con el plan gratis puede chocar con el límite por minuto; reimportar los 50 ya clasificados no duplica ni llama al modelo (comprobarlo con el código antes de afirmarlo). Nada de esto cambia el plan: cabe en P1 y P2.
- 2026-12-23T13:24:05Z · Datos de producción de L1 (23/12 13:23Z) para P2, de sus evidencias en t8-05-registro-produccion, no de este mensaje: importación de los 50 correos en 12 min 18 s a 4 llamadas/min, RNF-10 (<2 min) NO se cumple y debe constar como limitación; 52 tickets (50 de correo y 2 manuales de prueba); AT-40 hecha a mano, sin prueba automática. Anotarlo tal cual, sin maquillarlo. Rama rebasada sobre main (PR 49-55) sin tocar la especificación.
- 2026-12-23T13:27:32Z · P1: el harness no deja escribir README.md en implementation (MVP_SCOPE §6.5). Las secciones se redactan en changes/T8-08-readme-final/borrador-readme.md y completion las copia al README; tarea P1 ajustada, criterios sin cambios. P2 y P3 igual: sus datos y la cabecera se escriben en completion. Una primera edición de README.md con un script Python se coló antes de ver la denegación; la revertí con git checkout sin confirmarla.
