# Discovery · T2-07 · Script de seed

> Fase 1. Qué se quiere cambiar, por qué y qué problema resuelve. Todavía sin solución.

## Qué se quiere cambiar

Que cualquier prueba de base de datos arranque desde un estado conocido y reproducible (esquema, usuarios demo y categorías) y disponga de clientes de cada rol y de tickets en cualquier estado, para que las pruebas de seguridad del esquema se escriban sobre ese arnés. El cambio agrupa T2-07 (seed), T2-08 (arnés DB) y T2-10 (pruebas de seguridad del esquema), con T2-07 como id del cambio (DM-10, opción B).

## Por qué

- RF-26, RF-13 y RN-02: los cinco usuarios demo y las cuatro categorías con su responsable (DATA_MODEL §7).
- RNF-02: migraciones y seed reproducibles (AT-41).
- C-02 (IMPLEMENTATION_PLAN §5): la factoría y los clientes de pruebas DB se congelan en T2-08; sin ellos, ninguna prueba DB posterior (T3-xx, T5-xx) puede empezar.
- SEC-01 a SEC-04 y SEC-05: T2-10 las comprueba con clientes reales de cada rol; hoy solo las cubren las pruebas `node --test` de `tests/db/schema/`, que quedaron fuera del gate `test:db` hasta migrarlas (petición de Dani, 20/12/2026).
- Consecuencias anotadas por T2-04: AT-31 para `anon` recibe `42501` (DA-5), TP-04 se lee como «`SECURITY DEFINER` solo si hace falta» (DA-7), limpieza de datos sin `TRUNCATE` sobre `ticket_events` (DA-4).

## Problema que resuelve

Sin seed no hay usuarios con los que iniciar sesión (AT-30, T2-11, T6-xx) ni responsables a los que asignar tickets. Sin arnés, cada prueba DB tendría que montar sus propias conexiones y datos. Y mientras las pruebas del esquema vivan en `node --test`, `npm run test:db` y la CI no las ejecutan: las garantías de seguridad de T2-04 no están protegidas contra regresiones. Quedan bloqueadas T2-09, T2-11 y toda la fase F3.

## Origen

Fichas T2-07, T2-08 y T2-10 de TASK_BREAKDOWN, y el aviso del coordinador del 21/12/2026: Dani pide agrupar en cada carril libre las tareas que se puedan. Se agrupan las tres porque son consecutivas, del mismo carril y de nivel completo. T2-09 (job de CI) queda fuera: es de tipo `harness` y solo toca `.github/workflows/`, que exige su propio cambio (DM-06).

## Fuera de alcance

- T2-09, job de CI con base de datos: cambio `harness` aparte.
- Cualquier función de Postgres o tabla nueva (F3); este cambio no añade migraciones.
- Alinear `docs/` y `.claude/rules/database.md` con DA-3 y DA-7: cambio `docs` derivado de T2-04.
- Pruebas AT-34 nuevas: la de T2-01 solo se migra a Vitest, no se amplía.
- Verificación en producción tras `db push` (T8-01).

## Preguntas abiertas

| # | Pregunta | Dónde se buscó | Qué pasa con ella |
| --- | --- | --- | --- |
| 1 | Cómo obtienen las claves locales el seed y las pruebas sin leer `.env*` | CLAUDE.md, ARCHITECTURE §7.1, `supabase status` | Se decide en la especificación (DA) con propuesta: variables de entorno del proceso, rellenadas desde `supabase status -o env` por el propio arnés. |
| 2 | Si se mantiene `node --test` o todo pasa a Vitest | TASK_BREAKDOWN T2-10, petición de Dani del 20/12/2026 | Pasa a Vitest (proyecto `db`), según la ficha; los `.sql` se conservan como casos. |
| 3 | Cómo ejecutar `npm run seed` sin `server-only` | T2-07, `src/server/config/schema.ts` | Se usa `parseSeedConfig` y `parseSupabaseConfig` (módulo puro) con un cliente propio. |
