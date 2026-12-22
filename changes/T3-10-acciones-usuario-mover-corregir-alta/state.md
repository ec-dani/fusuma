---
id: T3-10
title: "Server Actions de mover y marcar como visto"
type: feature
level: full
source: backlog
phase: done
blocked: false
blocked_reason: ""
branch: t3-10-acciones-usuario-mover-corregir-alta
security_review: required
current_task: ""
request_spec_sha256: e13b1899a4452b01b443b92cfd553b7b26d4d4a8d001c53485534504f43908a0
request_plan_sha256: ""
request_docs_sha256: ""
requested_at: 2026-12-22T10:48:30Z
created_at: 2026-12-22T10:38:15Z
updated_at: 2026-12-22T12:22:31Z
---
# Estado del cambio

> Fichero del CLI del harness (`docs/HARNESS_SPEC.md` §3.3.1). No se edita a mano.

## Tareas

| Tarea | Título | Estado | Último registro TDD |
| --- | --- | --- | --- |
| P1 | `ActionResult` y traducción de errores | done | #3 CHECK |
| P2 | `moveTicket`: llamada, errores y revalidación | done | #6 CHECK |
| P3 | `moveTicket`: sesión y entrada | done | #9 CHECK |
| P4 | `markTicketSeen` | done | #12 CHECK |
| P5 | `correctTicketCategory`: llamada y errores | done | #15 CHECK |
| P6 | `correctTicketCategory`: rol y entrada | done | #18 CHECK |
| P7 | `createManualTicket`: creación y error de la función | done | #21 CHECK |
| P8 | `createManualTicket`: rol y validación | done | #24 CHECK |
| P9 | `createManualTicket`: clasificación, fallo y log sin contenido | done | #27 CHECK |
| P10 | Contrato de los ficheros de acciones | done | #28 CHECK |
| P11 | Endurecimiento por la revisión: id devuelto por la función y contrato de exportaciones | done | #31 CHECK |

## Historial

| Fecha (UTC) | De | A | Actor | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-22T10:38:15Z | — | discovery | Claude | Cambio creado |
| 2026-12-22T10:39:23Z | discovery | impact | Claude | Criterios de salida comprobados |
| 2026-12-22T10:40:02Z | impact | specification | Claude | Criterios de salida comprobados |
| 2026-12-22T10:42:31Z | specification | planning | Claude | Criterios de salida comprobados |
| 2026-12-22T10:46:40Z | planning | awaiting-approval | Claude | Solicitud de aprobación (criterios de aceptación a6291b03) |
| 2026-12-22T10:47:53Z | awaiting-approval | specification | Claude | Reapertura: Alinear la forma del fallo con las acciones de ingesta de T5-02 (error, message, internal_error) antes de la aprobación |
| 2026-12-22T10:48:24Z | specification | planning | Claude | Criterios de salida comprobados |
| 2026-12-22T10:48:30Z | planning | awaiting-approval | Claude | Solicitud de aprobación (criterios de aceptación e13b1899) |
| 2026-12-22T10:53:26Z | awaiting-approval | implementation | J.Daniel (cli) | Especificación y plan aprobados |
| 2026-12-22T11:17:14Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-22T11:18:59Z | verification | implementation | Claude | Vuelta a implementación tras la verificación |
| 2026-12-22T11:20:44Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-22T12:06:42Z | verification | completion | Claude | Criterios de salida comprobados |
| 2026-12-22T12:22:31Z | completion | done | Claude | Criterios de salida comprobados |

## Bitácora

Decisiones tomadas durante el trabajo, siguiente paso y bloqueos, una línea con fecha por entrada (`note`).

- 2026-12-22T11:10:28Z · P7: la prueba de que no se crea el cliente de sistema en un error de la función pasó ya en el RED mínimo (el código aún no clasifica); queda como regresión para P9.
- 2026-12-22T11:10:52Z · Corrección de la nota de P7: el RED de P7 falló en las tres pruebas (módulo inexistente), ninguna pasó de entrada. La comprobación de que no se crea el cliente de sistema se reforzará en P9, cuando exista la clasificación.
- 2026-12-22T11:12:11Z · P8: la prueba de que un campo category y los $ACTION_ se ignoran pasó ya en el RED (el código mínimo leía solo los cuatro campos); queda como regresión de RF-12.
- 2026-12-22T11:15:09Z · P9: en el RED solo falló la prueba de classified; las de unclassified y la del log sin contenido pasaron de entrada (el código mínimo ya devolvía unclassified y no registraba contenido) y quedan como regresión de CA-13 y CA-15. La acción usa getClassifier() de @/server/classifier (que equivale a createClassifier(getConfig().classifier) con caché), no createClassifier directamente (DD-8).
- 2026-12-22T11:16:15Z · P10: el contrato de los ficheros de acciones (solo el alta importa el cliente de sistema; use server y solo funciones asíncronas) pasa de entrada porque P2 a P9 ya lo cumplen; no hay RED natural, queda como regresión de CA-16 leyendo el código fuente.
- 2026-12-22T11:17:08Z · CA-6 dice «una de las cinco» categorías pero CATEGORY_CODES tiene cuatro (reservas, facturacion, incidencias, acceso). Cambiar el texto del criterio invalida la aprobación (HC-06), así que se deja y la prueba y el código usan las cuatro reales; corregir en la consolidación.
- 2026-12-22T11:20:21Z · P11: la parte del contrato de exportaciones (S3 de seguridad) pasó de entrada porque los ficheros ya cumplen; la prueba sintética demuestra que la regla detecta export con llaves, por defecto y reexportaciones. Revisión de seguridad: S1 (alta sin límite de frecuencia ni idempotencia) se acepta en el MVP y se propone deshabilitar el botón en T6-12; S2 (ticketId en el log del clasificador) se descarta porque SEC-13 prohíbe contenido de correos y respuestas del modelo, no ids; S4 (revalidar con false) y S5 (VER del Origin en POST) se anotan.
