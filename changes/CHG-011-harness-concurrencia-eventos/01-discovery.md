# Discovery · CHG-011 · CI: la concurrencia del workflow harness distingue push y pull request

> Fase 1. Qué se quiere cambiar, por qué y qué problema resuelve. Todavía sin solución.

## Qué se quiere cambiar

Que los runs de push y de pull request del workflow `harness` dejen de cancelarse entre sí, para que los checks `harness-consistency` y `harness-ready` se puedan exigir en el ruleset de `main` sin bloquear PR por un fallo de configuración.

## Por qué

`.github/workflows/harness.yml` agrupa su concurrencia solo por rama (`harness-${{ github.head_ref || github.ref_name }}`) con `cancel-in-progress: true`. Los workflows `quality.yml` y `db.yml` ya incluyen `github.event_name` en el grupo (CHG-008, T2-09). Referencias: HARNESS_SPEC §10 (`harness-consistency` y `harness-ready` son «check obligatorio en `main`»), DEFINITION_OF_DONE §2.5.

## Problema que resuelve

Medido el 22/12/2026 con `gh run list --workflow harness`: de los 17 últimos runs de push, 14 salieron cancelados. Al abrir un PR, el run de `pull_request` y el de `push` de la misma rama comparten grupo y se cancelan. Un check cancelado cuenta como no verde: si Dani añade `harness-consistency` y `harness-ready` al ruleset de `main` antes de este arreglo, PR sanos podrían quedar bloqueados. Además, CHG-009 deja la suite completa del harness a la CI, así que esos checks tienen que poder bloquear la fusión.

## Origen

Petición del coordinador del 22/12/2026, a partir de lo que observó en los PR 22 y 24, y decisión de Dani de que CHG-009 libere a CHG-010 y de que este cambio mínimo vaya antes que CHG-009.

## Fuera de alcance

- Marcar los checks como obligatorios en el ruleset de `main`: lo hace Dani después de fusionar este cambio (DP-16, VER-09).
- Cambiar los jobs, los disparadores o las acciones de `harness.yml`, `quality.yml` y `db.yml`.
- La suite completa del harness en local (CHG-009) y las pruebas de base de datos de la tarea (CHG-010).

## Preguntas abiertas

| # | Pregunta | Dónde se buscó | Qué pasa con ella |
| --- | --- | --- | --- |
| 1 | ¿Es la concurrencia la única causa de los rojos de `harness-consistency` en los PR 22 y 24? | Runs de `gh run list`, `harness.yml`, `quality.yml` | Solo se ha confirmado la cancelación por concurrencia. Se comprueba con un PR real (validación manual de la especificación); si hay otro fallo, se anota como trabajo nuevo. |
