# Especificación · CHG-005 · Reverificar un cambio en completion tras integrar main

> Fase 3. Qué debe cumplir el cambio, de forma verificable. Cita las especificaciones de `docs/` por id; no las copies. La aprobación queda ligada a los criterios de aceptación (§3).

## 1. Objetivo

Que un cambio en `completion` que integra `main` pueda volver a `verification`, ejecutar `verify` sobre el código integrado y regresar a `completion` sin `reopen` y sin perder la aprobación de Dani, tal como promete HARNESS_SPEC §4.3 ([01-discovery.md](01-discovery.md)). HC-09 no se relaja: los gates se vuelven a ejecutar sobre el `HEAD` integrado.

## 2. Requisitos

| Id | Requisito | Existente, nuevo o modificado | Dónde se define |
| --- | --- | --- | --- |
| HARNESS_SPEC §3.2 | Nueva transición `completion → verification` con `back`, sin comprobaciones y sin tocar la aprobación. | Modificado | HARNESS_SPEC §3.2 |
| HARNESS_SPEC §4.3 | El camino tras integrar `main` en `completion` es `back`, `verify` y `advance`, sin reabrir. | Modificado | HARNESS_SPEC §4.3 |
| HARNESS_SPEC §6 | `back <id>`: un paso atrás desde `verification` o `completion`; falla con HC-01 desde otras fases. | Modificado | HARNESS_SPEC §6 |
| HC-09 | Regla sin cambios; en `completion`, su ayuda propone `back <id>`. | Existente | HARNESS_SPEC §5 |
| HC-01 | El historial con `completion → verification` es válido. | Existente | HARNESS_SPEC §5 |
| HC-06 | La aprobación no cambia con `back`. | Existente | HARNESS_SPEC §4.3 y §5 |
| HR-03, HR-08 | El CLI cambia las fases; las guardas fallan en cerrado. | Existente | HARNESS_SPEC §2 |
| HT-27 | Prueba de la reverificación tras integrar `main`. | Nuevo | HARNESS_SPEC §12 |
| HV-03 | Las instrucciones para agentes dicen lo mismo que §3.2, §4.3 y §6. | Existente | HARNESS_SPEC §12 |

## 3. Criterios de aceptación

CA-1 a CA-4 los prueban casos nuevos de la suite del harness (TP-19, con HT-27 en el título). CA-5 es de revisión (REV-03, que valida HV-03).

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado un cambio aprobado en `completion`, cuando se ejecuta `back <id>`, entonces pasa a `verification` con una fila `completion → verification` en el historial, `05-approval.md` y los hashes de la solicitud de `state.md` no cambian, HC-06 sigue en verde y `08-completion.md` conserva su contenido. | TP-19 (HT-27) | U |
| CA-2 | Dado un cambio en `completion` cuyo commit verificado no existe en el repositorio (caso de un clon fresco tras un rebase, como en CI) o tras el cual hay ficheros fuera de `changes/` traídos de `main` (rebase o merge en local), cuando se ejecuta `check --change <id>`, entonces HC-09 falla y todos sus mensajes de ayuda proponen `back <id>` y después `verify <id>` (en `verification` siguen proponiendo `verify`); y cuando a continuación se ejecutan `back`, `verify` y `advance`, entonces el bloque de gates registra el `HEAD` integrado, el cambio vuelve a `completion`, `check --change <id>` no da HC-09 ni HC-01, y no se ha ejecutado `reopen` ni hecho falta otra aprobación. | TP-19 (HT-27) | U |
| CA-3 | Dado un cambio en `verification`, cuando se ejecuta `back`, entonces pasa a `implementation` como hoy; y dado un cambio en cualquier otra fase distinta de `verification` y `completion` (por ejemplo `implementation`, `awaiting-approval` o `done`), cuando se ejecuta `back`, entonces falla con HC-01 y no cambia nada. | TP-19 (HT-27) | U |
| CA-4 | Dada la suite completa del harness, cuando se ejecuta, entonces pasa entera sin pruebas omitidas, incluidos HT-01 a HT-26 sin cambiar sus expectativas. | TP-19 | U |
| CA-5 | Dadas las instrucciones para agentes y personas, cuando se revisan, entonces la ayuda del CLI, el mensaje de `back`, `NEXT_ACTION` si aplica, las skills `dev-flow` (fases y «Cambios de rumbo») y `verification`, `docs/process/DEV_FLOW.md` §6 y HARNESS_SPEC §3.2, §4.3 y §6 describen el mismo camino (`back`, `verify`, `advance`) y ninguna dice que `back` solo va de `verification` a `implementation` o que integrar `main` en `completion` exige `reopen`. | REV-03 (HV-03) | REV |

## 4. Decisiones de diseño

| Id | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| DD-1 | Ampliar `back` para que desde `completion` vuelva a `verification` (un paso atrás). | Reusa un comando que ya significa «retroceder sin tocar la aprobación»; deja rastro en el historial; al volver a `completion` con `advance` se repiten HC-09, HC-10, HC-17 y la evidencia de criterios, así que los gates y las comprobaciones de salida corren sobre el código integrado. Es el cambio más pequeño: una fila en `TRANSITIONS` y la guarda de `cmdBack`. | (a) Que HC-09 ignore los ficheros que llegan de `main`: no vuelve a ejecutar los gates sobre el código integrado (incumple el objetivo), y distinguir «lo que viene de `main`» tras un rebase es frágil. (b) Permitir `verify` en `completion` sin cambiar de fase: más corto, pero la fase seguiría diciendo «verificado» mientras la evidencia está caducada y `advance` no repetiría las comprobaciones de salida de `verification`. (c) Un comando nuevo `reverify`: más superficie para el mismo efecto. |
| DD-2 | HC-09 no cambia de regla. La ayuda de todos sus mensajes depende de la fase: en `completion` propone `back <id>` y después `verify <id>`; en `verification`, `verify` como hoy. | Hoy la ayuda pide `verify`, imposible en `completion`; el mensaje debe señalar el camino real (HR-08: fallar en cerrado y explicar cómo desbloquear). | Relajar HC-09 en `completion`. |
| DD-3 | Al volver a `verification` no se toca ningún fichero: `07-verification.md` se reescribe solo en su bloque generado al ejecutar `verify`, y `08-completion.md` y los documentos de registro se conservan. | `transition` ya no sobrescribe un artefacto existente; las zonas de escritura de `verification` (HT-24) siguen igual. | Borrar o regenerar `08-completion.md`. |

## 5. Contratos

No usa ni cambia contratos C-01 a C-10.

## 6. Fuera de alcance

- Cerrar T2-01 y T3-01: cada uno aplicará `back`, `verify` y `advance` en su worktree cuando este cambio esté en `main`.
- Integrar `main` desde el CLI (rebase o merge automático).
- Cambiar los gates de §6.2 o el cálculo de la aprobación (§4.3).
- Los cambios `model: sonnet` de `.claude/agents/`.

## 7. Documentos de especificación afectados

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |
| `docs/HARNESS_SPEC.md` | v1.5 | v1.6 | §3.2 (diagrama y tabla), §4.3, §6 (`back`) y HT-27 en §12. |
| `docs/process/DEV_FLOW.md` | v1.4 | v1.5 | §6: caso «un cambio en `completion` integra `main`». |

## 8. Decisiones abiertas

> **DA-1.** Tras integrar `main` y reverificar, ¿hay que repetir la revisión de `code-reviewer`? **Propuesta:** no de forma mecánica; HC-10 sigue pidiendo el último veredicto «aprobado», que se conserva, porque la revisión mira el diff propio del cambio y un rebase limpio no lo altera. La skill `verification` dirá que, si el rebase resolvió conflictos en ficheros del propio cambio, se pide una revisión nueva y se registra en `07-verification.md`. Ojo: esa regla depende solo de la skill y no la comprueba ningún HC; HC-10 lee el último veredicto sin ligarlo a un commit, así que en la práctica conservarlo relaja la revisión tras integrar `main`. Alternativa: exigir siempre un veredicto posterior a la reverificación (más seguro, pero cuesta una revisión completa por cada avance de `main`).

> **DA-2.** ¿Debe `back` desde `completion` exigir `--reason`? **Propuesta:** no; es opcional como hoy y, si falta, la nota del historial es «Vuelta a verificación para reverificar tras integrar main». Alternativa: obligatorio, para que el historial diga siempre el motivo.

> **DA-3.** Una rama ya empujada no se puede rebasar sin `push --force`, que prohíbe HR-23. **Propuesta:** antes del primer push se integra `main` con rebase o merge; después, solo con merge. HC-09 y este mecanismo cubren los dos casos y DEV_FLOW §6 lo dice. Alternativa: pedir una excepción a HR-23 para ramas propias (descartada: abre `--force`).
