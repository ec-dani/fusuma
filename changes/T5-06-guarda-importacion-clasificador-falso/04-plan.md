# Plan · T5-06 · El script de importación rechaza el clasificador falso fuera de local

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Tras la aprobación se puede ajustar (añadir una tarea, partirla, cambiar sus ficheros) sin reabrir, mientras no cambien los criterios de aceptación; `task start` sincroniza `state.md`. El progreso se registra en `state.md` y `06-tdd-log.md`.

## 1. Estrategia

Dos tareas con TDD y solo pruebas unitarias (sin base de datos ni red): P1 la función pura que decide si una URL es local, con la tabla de casos de CA-2 y CA-4; P2 la llamada única desde el script, con las pruebas de CA-1 a CA-3 sobre `main()` con dependencias inyectadas (el mismo patrón de `import-emails.test.ts`), y el README (CA-5). El orden es el natural: P2 usa lo de P1.

## 2. Tareas

### P1 · Función `isLocalSupabaseUrl`

- **Depende de:** —
- **Ficheros:** `src/server/config/local-target.ts`, `tests/unit/config/local-target.test.ts`
- **Pruebas:** TP-24 (CA-2, CA-4)
- **Comando:** `npm run test:unit -- tests/unit/config/local-target.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.5
- **Hecho cuando:** RED: `localhost`, `127.0.0.1` y `[::1]` (con y sin puerto, `http` y `https`, en mayúsculas) dan `true`; `localhost.evil.example`, `127.0.0.1.evil.example`, `localhost@evil.example`, `evil.example/localhost`, `127.0.0.2`, `0.0.0.0` y una cadena vacía o no interpretable dan `false`; GREEN: el módulo no importa `server-only` ni `next/*`.

### P2 · El script rechaza `fake` fuera de local

- **Depende de:** P1
- **Ficheros:** `scripts/import-emails.ts`, `tests/unit/scripts/import-emails.test.ts`, `README.md`
- **Pruebas:** TP-24 (CA-1, CA-2, CA-3, CA-5)
- **Comando:** `npm run test:unit -- tests/unit/scripts/import-emails.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.5
- **Hecho cuando:** RED: con `fake` y `https://proyecto.supabase.co` el script devuelve 2, no llama a `createDb`, `loadPool`, `run` ni `createClassifier`, y lo que escribe en `stdout` y `stderr` contiene `CLASSIFIER_MODE` y `NEXT_PUBLIC_SUPABASE_URL` pero ni la URL ni la clave; con `fake` en local y con `live` en una base remota se comporta como hasta ahora; GREEN: una sola llamada a `isLocalSupabaseUrl` entre `parseAppConfig` y la línea `Destino:`; el README explica la guarda (CA-5, comprobado con lectura).

## 3. Orden y paralelismo

P1 y después P2; no hay paralelismo (P2 usa P1). El cambio puede ir antes o después de CHG-014: ambos tocan `scripts/import-emails.ts`, pero en líneas distintas.

## 4. Riesgos del plan

- Conflicto de fusión con CHG-014 en `scripts/import-emails.ts` y `tests/unit/scripts/import-emails.test.ts`: se resuelve a mano; el cambio propio es una llamada y un bloque de pruebas nuevo.
- Que `new URL` acepte algo inesperado: la tabla de casos de P1 incluye los habituales y la comparación es de `hostname` exacto.

## 5. Definition of Done aplicable

DEFINITION_OF_DONE §2 (común) y §3.5 (scripts): sin `server-only`, código de salida distinto de 0 si falla y documentado en el README. Sin excepciones de §4.

## 6. Revisión previa

<!-- RELLENAR tras pasar el spec-reviewer. -->
