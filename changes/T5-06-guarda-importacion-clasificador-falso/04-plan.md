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
- **Hecho cuando:** RED (el módulo no existe): `localhost`, `127.0.0.1` y `[::1]` (con y sin puerto, `http` y `https`, `HTTP://LOCALHOST`, `http://[::1]:54321`) dan `true`; `localhost.evil.example`, `127.0.0.1.evil.example`, `localhost@evil.example`, `evil.example/localhost` (sin esquema), `localhost.` (punto final, decisión conservadora), `127.0.0.2`, `0.0.0.0` y una cadena vacía o no interpretable dan `false`; GREEN: el módulo no importa `server-only` ni `next/*`.

### P2 · El script rechaza `fake` fuera de local

- **Depende de:** P1
- **Ficheros:** `scripts/import-emails.ts`, `tests/unit/scripts/import-emails.test.ts`, `README.md`
- **Pruebas:** TP-24, AT-04 (CA-1, CA-2, CA-3, CA-5, CA-6)
- **Comando:** `npm run test:unit -- tests/unit/scripts/import-emails.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.5
- **Hecho cuando:** RED (solo CA-1; las pruebas de CA-2 y CA-3 son regresión y pasan antes del código, y la prueba existente de CA-6 pasa a rojo con la guarda, así que se corrige en el mismo GREEN y se anota con `note`): con `fake` y `https://proyecto.supabase.co` el script devuelve 2, no llama a `createDb`, `loadPool`, `run` ni `createClassifier`, `stdout` no contiene `Destino:`, y `stdout` y `stderr` contienen `CLASSIFIER_MODE` y `NEXT_PUBLIC_SUPABASE_URL` como nombres pero ni `fake`, ni la URL, ni el host, ni la clave; con `fake` en local y con `live` en una base remota se comporta como hasta ahora; los bloques nuevos van en un `describe` aparte al final del fichero; GREEN: una sola llamada a `isLocalSupabaseUrl` entre `parseAppConfig` y la línea `Destino:`; el README explica la guarda y el código 2 y sustituye la frase «no lo hagas», y la cabecera del script lo recoge (CA-5, con una prueba TP-24 que lee el README y la cabecera del script).

## 3. Orden y paralelismo

P1 y después P2; no hay paralelismo (P2 usa P1). El cambio puede ir antes o después de CHG-014: ambos tocan `scripts/import-emails.ts`, pero en líneas distintas.

## 4. Riesgos del plan

- Conflicto de fusión con CHG-014 en `scripts/import-emails.ts` y `tests/unit/scripts/import-emails.test.ts`: se resuelve a mano; el cambio propio es una llamada y un bloque de pruebas nuevo.
- Si CHG-014 se fusiona antes: el `env` de las pruebas puede ganar `CLASSIFIER_RATE_PER_MINUTE`; basta integrar `main` con merge.
- Que `new URL` acepte algo inesperado: la tabla de casos de P1 incluye los habituales y la comparación es de `hostname` exacto.

## 5. Definition of Done aplicable

DEFINITION_OF_DONE §2 (común) y §3.5 (scripts): sin `server-only`, código de salida distinto de 0 si falla y documentado en el README. Sin excepciones de §4.

## 6. Revisión previa

Veredicto del `spec-reviewer` (primera pasada): cambios necesarios. R1 (la prueba existente «AT-04 CLI: el destino se imprime…» usa `fake` con una URL remota y fallaría con la guarda): se añade CA-6 (pasa a `live`, con `CLASSIFIER_MODEL` y `AI_GATEWAY_API_KEY` de prueba, conservando sus aserciones), se anota en `02-impact.md` y en P2. O1 (RED parcial): P2 lo declara. O2 (CA-5 sin id): la prueba de CA-5 es una TP-24 que lee el README y la cabecera. O3 (mensaje ambiguo): CA-1 fija que son nombres sin `=` y que no aparecen `fake`, URL, host ni clave ni `Destino:`. O4 (casos): CA-4 y P1 añaden punto final, `HTTP://LOCALHOST`, `[::1]` con puerto y `evil.example/localhost`. O5: CA-5 incluye la sustitución de la frase del README y la cabecera del script. O6: riesgo de CHG-014 ampliado. Preguntas para Dani: `security_review` queda `not-required` (propuesta) y DA-1 sin repetir el origen. Segunda pasada no ejecutada.
