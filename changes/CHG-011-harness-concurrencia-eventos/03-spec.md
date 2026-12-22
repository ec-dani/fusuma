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

HT-31 vive en `scripts/harness/test/ci-quality.test.ts` y lee el texto de los workflows sin dependencias nuevas (DP-15), con una función `checkHarnessConcurrency(texto)` que devuelve los fallos. CA-4 lo comprueba la misma prueba leyendo HARNESS_SPEC §10.

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado `harness.yml`, cuando se lee, entonces `concurrency.group` es `harness-${{ github.event_name }}-${{ github.head_ref \|\| github.ref_name }}` y `cancel-in-progress` es `true`. | TP-19, HT-31 | U |
| CA-2 | Dado un texto de ejemplo con el grupo solo por rama o sin `cancel-in-progress`, cuando se evalúa, entonces `checkHarnessConcurrency` devuelve un fallo por cada defecto. | TP-19, HT-31 | U |
| CA-3 | Dado `harness.yml`, cuando termina este cambio, entonces conserva los jobs `harness-consistency` y `harness-ready` y el comando `node --test "scripts/harness/test/*.test.ts"`; y `quality.yml` y `db.yml` conservan el evento en su grupo. | TP-19, HT-31 | U |
| CA-4 | Dado HARNESS_SPEC §10, cuando termina este cambio, entonces contiene la cadena del grupo `harness-${{ github.event_name }}-${{ github.head_ref \|\| github.ref_name }}` y remite a HT-31. | TP-19, HT-31 | U |
| CA-5 | Dado el PR de este cambio, cuando se empuja la rama y se abre el PR, entonces ningún run de `push` ni de `pull_request` de `harness` queda con conclusión `cancelled` y `harness-consistency` termina en verde (`harness-ready` puede estar en rojo hasta `done`, §10). | REV-03, HV-07 | REV |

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

> **DA-1.** ¿Dónde evidenciar CA-5, si necesita el push y el PR? CLAUDE.md me prohíbe escribir en GitHub salvo crear el PR. **Propuesta:** yo pego la salida de `gh run list` en un mensaje del hilo y Dani, si quiere dejarla en el PR, la comenta él; `08-completion.md` solo apunta al PR. Alternativa: guardarla en `08-completion.md` con un push extra (otro permiso y otra CI).

> **DA-2.** ¿Cuándo marca Dani los checks del harness como obligatorios? **Propuesta:** tras fusionar este cambio y comprobar HV-07; primero `harness-consistency` y, si no quiere bloquear PR en borrador, dejar `harness-ready` fuera hasta que decida (§10 admite rojo hasta `done`). Alternativa: ambos a la vez.

> **DA-3.** ¿Se reparan en este cambio otros fallos de `harness-consistency` si HV-07 los descubre? **Propuesta:** no; se anotan como trabajo nuevo y no se hacen obligatorios los checks hasta resolverlos.

> **DA-4.** ¿Qué cambio se fusiona primero y quién renumera HT-31, HV-07 y la versión v1.12 de HARNESS_SPEC? CHG-009 también usa HT-31 y v1.11 en su rama. **Propuesta:** CHG-011 se fusiona antes (decisión de Dani del 22/12/2026, para que los checks del harness ya sean obligatorios cuando entre CHG-009); CHG-009 renumera sus ids y su versión al integrar `main`, sin reabrir (§ «Cambios de rumbo» de dev-flow).
