# Discovery · CHG-010 · Verificación local: solo las pruebas de base de datos de la tarea, la suite completa en la CI

> Fase 1. Qué se quiere cambiar, por qué y qué problema resuelve. Todavía sin solución.

## Qué se quiere cambiar

Que `verify` en local ejecute solo las pruebas de base de datos relacionadas con el cambio, y que la suite completa de `tests/db/**` sea responsabilidad del job `db` de la CI (T2-09), que ya es obligatorio en el ruleset de `main`.

## Por qué

Todos los carriles comparten una única base de datos local (Supabase en Docker) y la protegen con el candado `.worktrees/.db-lock`. Cada `verify` y cada tarea con pruebas DB espera ese candado y luego recrea la base (`supabase db reset`) y ejecuta toda la suite. Con cuatro carriles, el candado evita los fallos al azar, pero no las esperas. Además, cuando la pila de Supabase se reinicia durante un `db reset` de otro carril, el gate `db` falla sin que el cambio tenga nada que ver.

CHG-009 ya mueve la suite completa del harness a la CI. Este cambio hace lo mismo con la suite completa de base de datos. Referencias: HARNESS_SPEC §6.2 (gate `db`), §10 (CI), DEFINITION_OF_DONE §2.5, TEST_PLAN §2 (nivel DB).

## Problema que resuelve

Observado el 22/12/2026:

- `verify CHG-011`, un cambio que solo toca un workflow de CI, un fichero de prueba del harness y HARNESS_SPEC, falló tres veces en el gate `db` por una pila de Supabase que se estaba reiniciando, y esperó más de dos horas por el candado.
- La condición de aplicabilidad del gate `db` (`supabase/**`, `src/server/**`, `scripts/**`, `tests/db/**`) incluye `scripts/**` entero, así que los cambios que solo tocan `scripts/harness/**` también lanzan la suite de base de datos sin poder afectarla.
- Los carriles de T3, T5 y T6 irán añadiendo pruebas DB y E2E; el coste de esperar el candado crecerá con el número de carriles y con el de pruebas.

## Origen

Petición de Dani del 22/12/2026 («prepara la opción 1») sobre la propuesta del coordinador: dejar la suite completa de base de datos para la CI y ejecutar en local solo las pruebas de la tarea. Dani pidió que CHG-009 se complete primero; este cambio depende de él.

## Fuera de alcance

- Una base de datos por carril (opción 2 del coordinador): queda en reserva si las E2E se atascan.
- Las pruebas E2E y su gate.
- Relajar HC-09 cuando solo entra código ya presente en `main`, y generar `changes/INDEX.md` solo en `main`: se estudian como decisiones abiertas de la especificación y se proponen como cambios aparte.
- Hacer obligatorios `harness-consistency` y `harness-ready` en el ruleset (lo decide Dani).
- El candado `.worktrees/.db-lock` y sus reglas: se mantienen mientras exista una base local compartida.

## Preguntas abiertas

| # | Pregunta | Dónde se buscó | Qué pasa con ella |
| --- | --- | --- | --- |
| 1 | ¿Cómo sabe `verify` cuáles son las pruebas de base de datos de la tarea? | `scripts/harness/lib/verify.ts` (`gateSpecs`), `vitest.config.ts`, `tests/db/**` | Se propone en la especificación: ficheros de prueba cambiados más los que los importan, con la suite completa si se toca el arnés, `supabase/**` o la configuración de Vitest (DA-1). |
| 2 | ¿Es `db` obligatorio en `main`? | `gh api repos/ec-dani/fusuma/rulesets/29996193` | Sí: `quality` y `db` figuran como checks obligatorios. `harness-consistency` y `harness-ready` no. |
| 3 | ¿Qué riesgo abren HC-09 relajado e `INDEX.md` solo en `main`? | `scripts/harness/lib/checks.ts` (HC-09), `changes/INDEX.md` | Se analizan como DA-4 y DA-5 en la especificación, con la recomendación de separarlos. |
