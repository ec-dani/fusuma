# Especificación · CHG-006 · Reverificar un cambio en done con el PR sin fusionar

> Fase 3. Qué debe cumplir el cambio, de forma verificable. Cita las especificaciones de `docs/` por id; no las copies. La aprobación queda ligada a los criterios de aceptación (§3).

## 1. Objetivo

Que un cambio en `done` cuyo PR sigue sin fusionar pueda volver a `verification`, ejecutar `verify` sobre el código integrado con `main` y avanzar otra vez a `completion` y `done` sin `reopen` y sin perder la aprobación ([01-discovery.md](01-discovery.md)). HC-09 no se relaja y un cambio ya fusionado sigue cerrado.

## 2. Requisitos

| Id | Requisito | Existente, nuevo o modificado | Dónde se define |
| --- | --- | --- | --- |
| HARNESS_SPEC §3.2 | Nueva transición `done → verification` con `back`, solo si el PR no está fusionado (DD-2); sin tocar la aprobación ni `07`/`08`. | Modificado | HARNESS_SPEC §3.2 |
| HARNESS_SPEC §4.3 | El camino tras integrar `main` en `done` es `back`, `verify`, `advance` y `advance`. | Modificado | HARNESS_SPEC §4.3 |
| HARNESS_SPEC §6 | `back <id>`: también desde `done` sin fusionar, directo a `verification`. | Modificado | HARNESS_SPEC §6 |
| HC-09 | Regla sin cambios; en `done`, su ayuda propone `back <id>` como en `completion`. | Existente | HARNESS_SPEC §5 |
| HC-01, HC-06, HC-11, HC-20 | Sin cambios: historial válido, aprobación intacta, enlace del PR comprobado al volver a `done`, `done` para fusionar. | Existente | HARNESS_SPEC §5 |
| HT-27 | Su caso «`back` falla desde `done`» pasa a ser «falla desde un `done` ya fusionado». | Modificado | HARNESS_SPEC §12 |
| HT-28 | Prueba de la reverificación desde `done`. | Nuevo | HARNESS_SPEC §12 |
| HV-03 | Las instrucciones para agentes dicen lo mismo que §3.2, §4.3 y §6. | Existente | HARNESS_SPEC §12 |

## 3. Criterios de aceptación

CA-1 a CA-4 los prueban casos nuevos de la suite del harness (TP-19, con HT-28 en el título). CA-5 es de revisión (REV-03, que valida HV-03).

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado un cambio aprobado en `done` cuyo `state.md` en la rama base (`origin/main` si existe; si no, `main`) no existe o no está en `done`, cuando se ejecuta `back <id>`, entonces pasa a `verification` con una fila `done → verification` en el historial, `05-approval.md`, los hashes de la solicitud, `07-verification.md` fuera del bloque de gates y `08-completion.md` no cambian, y HC-06 y HC-01 siguen en verde. | TP-19 (HT-28) | U |
| CA-2 | Dado un cambio en `done` tras cuyo commit verificado hay ficheros fuera de `changes/` traídos de `main` con un merge, o cuyo commit verificado no existe, cuando se ejecuta `check --change <id>`, entonces HC-09 falla y todos sus mensajes que llevan ayuda (bloque vacío, árbol sucio, gate no ok, commit inexistente, ficheros cambiados) proponen `back <id>` y después `verify <id>`; y cuando a continuación se ejecutan `back`, `verify`, `advance` y `advance`, entonces el bloque de gates registra el `HEAD` integrado, el cambio vuelve a `done`, `check --change <id> --ready` no da HC-09, HC-01, HC-11 ni HC-20, y no se ha ejecutado `reopen` ni hecho falta otra aprobación. | TP-19 (HT-28) | U |
| CA-3 | Dado un cambio en `done` cuyo `state.md` en la rama base ya está en `done` (PR fusionado), o sin rama base `origin/main` ni `main`, cuando se ejecuta `back <id>`, entonces falla con HC-01, el mensaje dice que el cambio ya está fusionado (o que no se pudo comprobar) y recuerda `git fetch`, y no cambia nada; cuando `back` desde `done` tiene éxito, su mensaje propone `verify`, `advance` y `advance` y recuerda que la guarda se basa en la rama base local (`git fetch` antes); y `back` desde `verification`, `completion` y el resto de fases se comporta como hoy. | TP-19 (HT-27, HT-28) | U |
| CA-4 | Dada la suite completa del harness, cuando se ejecuta, entonces pasa entera sin pruebas omitidas; HT-01 a HT-27 conservan sus expectativas sin cambios; el caso de un `done` ya fusionado es nuevo y forma parte de HT-28. | TP-19 | U |
| CA-5 | Dadas las instrucciones para agentes y personas, cuando se revisan, entonces la ayuda del CLI, el mensaje de `back`, las skills `dev-flow` (paso 6 y «Cambios de rumbo») y `verification`, `docs/process/DEV_FLOW.md` §6 y HARNESS_SPEC §3.2, §4.3 y §6 describen el mismo camino desde `done` y dicen que `done` significa «PR abierto y listo para fusionar», no «fusionado». | REV-03 (HV-03) | REV |

## 4. Decisiones de diseño

| Id | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| DD-1 | `done` sigue siendo «PR abierto, listo para fusionar» (DA-1). | HC-20 exige `done` en la rama para que CI deje fusionar, y tras una fusión squash no se puede escribir el estado en `main` (HR-25, protección de rama). Un `done` que exigiera la fusión no se podría alcanzar nunca. | Quedarse en `completion` hasta la fusión: obliga a cambiar HC-20 y el job `harness-ready`, y el estado `done` dejaría de llegar a `main`. |
| DD-2 | `back` desde `done` va directo a `verification` (DA-2) y solo si el PR no está fusionado, comprobado sin red: el `state.md` del cambio en la rama base no está en `done` (DA-3). | La única razón para salir de `done` es reverificar; un paso a `completion` dejaría HC-09 fallando y obligaría a un segundo `back`. Leer la rama base con `git show` funciona en local y en CI y no depende de `gh`. | Un paso a `completion`; consultar el PR con `gh pr view` (necesita red y credenciales); no comprobar nada (permitiría reabrir un cambio fusionado desde un worktree antiguo). |
| DD-3 | HC-09 no cambia de regla; su ayuda en `done` es la de `completion` (`back`, `verify`, `advance`). | HR-08: explicar el desbloqueo real. | Relajar HC-09 en `done`. |
| DD-4 | Al volver no se toca ningún fichero; `advance` de `completion` a `done` repite HC-11 sobre el `08-completion.md` conservado, con el mismo enlace del PR. | `transition` no sobrescribe artefactos. | Regenerar `08-completion.md`. |

## 5. Contratos

No usa ni cambia contratos C-01 a C-10.

## 6. Fuera de alcance

- Desatascar T2-01: lo hará en su worktree tras integrar `main` con este cambio.
- Integrar `main` desde el CLI y consultar GitHub.
- Cambiar los gates de §6.2, HC-20, `harness-ready` o el cálculo de la aprobación (§4.3).
- Los cambios `model: sonnet` de `.claude/agents/`.

## 7. Documentos de especificación afectados

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |
| `docs/HARNESS_SPEC.md` | v1.6 | v1.7 | §3.2 (diagrama, tabla y significado de `done`), §4.3, §6 (`back`), HT-27 y HT-28 en §12. |
| `docs/process/DEV_FLOW.md` | v1.5 | v1.6 | Diagrama y §6: caso «un cambio en `done` integra `main`». |

## 8. Decisiones abiertas

> **DA-1.** ¿`done` debe exigir el PR fusionado, o quedarse en `completion` hasta la fusión? **Propuesta:** no; `done` sigue siendo «PR abierto y listo para fusionar» (DD-1), porque HC-20 necesita `done` en la rama antes de fusionar y después de la fusión no se puede escribir en `main`. Se documenta el significado en §3.2. Alternativa: mover HC-20 a `completion` y tratar `done` como implícito tras la fusión (cambia CI y deja `changes/` en `main` sin estado final).

> **DA-2.** ¿`back` desde `done` va a `verification` directamente o a `completion`? **Propuesta:** directo a `verification` (DD-2); la nota por defecto del historial es «Vuelta a verificación desde done para reverificar tras integrar main (PR sin fusionar)». Alternativa: un paso a `completion`, más uniforme pero con dos `back` seguidos.

> **DA-3.** ¿Cómo se comprueba «PR sin fusionar»? **Propuesta:** sin red, leyendo `changes/<carpeta>/state.md` en `origin/main` (o `main` si no hay remoto): si existe y está en `done`, el cambio está fusionado y `back` falla con HC-01; si no hay rama base, falla en cerrado (HR-08) y pide `git fetch`. Riesgo aceptado: con `origin/main` desactualizado la guarda deja pasar un cambio fusionado, pero no puede llegar a `main` sin PR. Alternativa: `gh pr view --json state` (red y credenciales).

> **DA-4.** ¿Hay que repetir `code-reviewer` tras reverificar desde `done`? **Propuesta:** la misma regla que CHG-005 DA-1: solo si la integración resolvió conflictos en ficheros del propio cambio.
