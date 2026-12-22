# Especificación · CHG-011 · CI: la concurrencia del workflow harness distingue push y pull request

> Fase 3.

## 1. Objetivo

Que el run de `push` y el de `pull_request` del workflow `harness` de una misma rama no se cancelen entre sí, agrupando la concurrencia por evento y rama como `quality.yml` y `db.yml`. Ver [01-discovery.md](01-discovery.md).

## 2. Requisitos

| Id | Requisito | Existente, nuevo o modificado | Dónde se define |
| --- | --- | --- | --- |
| HT-31 | La concurrencia de `harness.yml` incluye el evento | Nuevo | HARNESS_SPEC §12 |
| HV-07 | Un PR real muestra los runs de push y de pull request sin cancelar | Nuevo | HARNESS_SPEC §12 |
| RNF-07 | Proceso legible y protegido en `main` | Existente | FUNCTIONAL_REQUIREMENTS |

## 3. Criterios de aceptación

HT-31 vive en `scripts/harness/test/ci-quality.test.ts` y lee el texto de los workflows sin dependencias nuevas (DP-15), con una función `checkHarnessConcurrency(texto)` que devuelve los fallos.

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado `harness.yml`, cuando se lee, entonces `concurrency.group` es `harness-${{ github.event_name }}-${{ github.head_ref \|\| github.ref_name }}` y `cancel-in-progress` es `true`. | TP-19, HT-31 | U |
| CA-2 | Dado un texto de ejemplo con el grupo solo por rama o sin `cancel-in-progress`, cuando se evalúa, entonces `checkHarnessConcurrency` devuelve un fallo por cada defecto. | TP-19, HT-31 | U |
| CA-3 | Dado `harness.yml`, cuando termina este cambio, entonces conserva los jobs `harness-consistency` y `harness-ready` y el comando `node --test "scripts/harness/test/*.test.ts"`; y `quality.yml` y `db.yml` conservan el evento en su grupo. | TP-19, HT-31 | U |
| CA-4 | Dado HARNESS_SPEC §10, cuando termina este cambio, entonces describe la concurrencia por evento y rama y remite a HT-31. | REV-07, HV-07 | REV |
| CA-5 | Dado el PR de este cambio, cuando se empuja la rama y se abre el PR, entonces los runs de `push` y de `pull_request` de `harness` quedan sin cancelar y en verde. | REV-07, HV-07 | REV |

## 4. Decisiones de diseño

| Id | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| DD-1 | Grupo `harness-${{ github.event_name }}-${{ github.head_ref \|\| github.ref_name }}`. | Mismo patrón que `quality.yml` y `db.yml`. | Quitar `cancel-in-progress`: gastaría minutos con pushes sucesivos. |
| DD-2 | La prueba va en `ci-quality.test.ts`, al lado de las de `quality.yml` y `db.yml`. | Es ligera (no lanza el CLI) y ya lee los workflows. | Fichero nuevo: más ficheros sin necesidad. |

## 5. Contratos

Ninguno.

## 6. Fuera de alcance

Marcar `harness-consistency` y `harness-ready` como obligatorios en el ruleset de `main` (lo hace Dani después de fusionar, DP-16); cualquier otro cambio de `harness.yml`; CHG-009 y CHG-010.

## 7. Documentos de especificación afectados

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |
| `docs/HARNESS_SPEC.md` | Borrador v1.11 | Borrador v1.12 | §10: concurrencia por evento y rama; §12: HT-31 y HV-07. |

## 8. Decisiones abiertas

> **DA-1.** ¿Dónde evidenciar CA-5, si necesita el push y el PR? **Propuesta:** salida de `gh run list` en un comentario del PR, que Dani confirma en la puerta; `08-completion.md` solo apunta al PR. Alternativa: guardarla en `08-completion.md` con un push extra (otro permiso y otra CI).

> **DA-2.** ¿Cuándo marca Dani los checks del harness como obligatorios? **Propuesta:** tras fusionar este cambio y comprobar HV-07; primero `harness-consistency` y, si no quiere bloquear PR en borrador, dejar `harness-ready` fuera hasta que decida (§10 admite rojo hasta `done`). Alternativa: ambos a la vez.

> **DA-3.** ¿Se reparan en este cambio otros fallos de `harness-consistency` si HV-07 los descubre? **Propuesta:** no; se anotan como trabajo nuevo y no se hacen obligatorios los checks hasta resolverlos.
