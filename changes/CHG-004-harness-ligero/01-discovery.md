# Discovery · CHG-004 · Harness ligero: dos niveles de tarea y una sola aprobación

> Fase 1. Qué se quiere cambiar, por qué y qué problema resuelve. Todavía sin solución.

## Qué se quiere cambiar

Que el harness cueste menos por tarea sin perder lo esencial: que una tarea de bajo riesgo recorra un flujo corto, que Dani apruebe una sola vez por tarea y que ni un rebase, ni un cambio de versión de `docs/`, ni un ajuste del plan, ni la corrección de un hallazgo del revisor obliguen a reabrir y reaprobar.

## Por qué

Dani considera el harness demasiado severo: cada tarea tarda demasiado y buena parte del tiempo se va en ceremonia, no en trabajo. Hoy el harness (HARNESS_SPEC v1.4) aplica a todas las tareas las ocho fases, cuatro artefactos de definición, el subagente `spec-reviewer` y tres hashes que invalidan la aprobación (HR-05, §4.3, HC-06, HC-16, HC-19). Se mantiene lo que protege: TDD con evidencia RED/GREEN (HR-06, HC-08), gates de `verify` en CI (HR-07), `code-reviewer`, `security-reviewer` solo cuando hay BD, RLS, auth o IA, y ningún push sin permiso de Dani (HR-25).

## Problema que resuelve

Cuatro fricciones, todas observadas en los cambios ya hechos y en los carriles en marcha (T1-05, T2-01, T3-01):

1. **Un solo nivel de ceremonia.** Una tarea de configuración o de documentación pasa por discovery, impact, specification y planning con cuatro ficheros y `spec-reviewer`, igual que una migración con RLS.
2. **Reaprobaciones por causas ajenas al contenido aprobado.** `docs_sha256` cubre el documento normativo completo (§3.3.8): un rebase que trae líneas de otro cambio, o la subida de versión de un documento compartido, invalida la aprobación. Los tres carriles chocan además en la línea `Estado` de los mismos documentos (la causa que motivó CHG-003).
3. **Ajustes del plan que obligan a `reopen`.** `04-plan.md` y `03-spec.md` no se editan tras la solicitud, y HC-19 exige que las tareas de `state.md` sean idénticas a las del plan; un hallazgo de `code-reviewer` que pide una tarea más o un fichero más obliga a reabrir y reaprobar.
4. **Hash que cubre más que lo que importa.** Lo que Dani decide al aprobar son los criterios de aceptación; hoy un cambio de redacción en la estrategia del plan también invalida la aprobación.

## Origen

Petición del coordinador (20/12/2026) a partir de la valoración de Dani: «el harness es demasiado severo y cada tarea tarda demasiado». Acordado con Dani: dos niveles de tarea; una sola aprobación por tarea, que solo se repite si cambian los criterios de aceptación; corregir hallazgos del revisor sin reabrir (quitar o relajar HC-19); quitar el hash sobre `docs/` y, si hace falta hash, solo sobre la especificación y el plan del cambio; los carriles no suben la versión de los documentos compartidos. CHG-003 (versionado de `docs/` por carriles, rama `chg-003-docs-version-lanes`) queda parado y se abandona; se reutilizan ideas de su especificación, no su endurecimiento del hash.

## Fuera de alcance

- Quitar TDD, los gates de CI, `code-reviewer` o `security-reviewer`, o relajar HR-25 (push y PR con puerta). Se mantienen.
- Tocar los worktrees de los carriles en marcha ni los cambios ya creados: deben seguir siendo válidos tras fusionar este (se garantiza con una transición, no editándolos).
- Reescribir TASK_BREAKDOWN o clasificar las tareas del backlog una a una: el nivel se decide por una regla (DA-1 de la especificación), no por una columna nueva.
- Consolidar las versiones pendientes de `docs/` de los carriles: lo hará un cambio `docs` posterior.
- Firma de la aprobación (HD-05) o cualquier endurecimiento nuevo del hash.

## Preguntas abiertas

| # | Pregunta | Dónde se buscó | Qué pasa con ella |
| --- | --- | --- | --- |
| 1 | ¿Cómo se decide el nivel ligero o completo de una tarea? | HARNESS_SPEC §3.3.1 (`security_review` ya se deduce de rutas), TASK_BREAKDOWN | Decisión abierta DA-1 de la especificación, con propuesta |
| 2 | ¿Qué hash sobrevive a la aprobación única? | HARNESS_SPEC §3.3.8, §4.3; `scripts/harness/lib/approval.ts` | DA-2, con propuesta: solo la sección de criterios de aceptación |
| 3 | ¿Cómo siguen válidos los cambios ya creados con los hashes antiguos? | `state.md` de los carriles (campos `request_*_sha256`) | DA-3: transición de lectura; los hashes antiguos dejan de comprobarse |
| 4 | ¿Se quita HC-19 entero o solo la igualdad de tareas entre plan y estado? | HARNESS_SPEC §5, `checks.ts` HC-19 | DA-4, con propuesta: se relaja, no se quita |
