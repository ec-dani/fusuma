# Registro TDD

> Solo lo escribe el CLI (`tdd red|green|refactor`, `task done`). Nadie edita las filas anteriores.

| # | Fecha (UTC) | Tarea | Paso | Comando | Salida | Pruebas | Commit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 2026-12-23T00:49:33Z | P1 | RED | `npm run test:unit -- tests/unit/config/local-target.test.ts` | exit 1 · 0 fallan, 0 pasan, 1 ficheros con error (vitest) | tests/unit/config/local-target.test.ts | c556e7d+ |
| 2 | 2026-12-23T00:49:41Z | P1 | GREEN | `npm run test:unit -- tests/unit/config/local-target.test.ts` | exit 0 · 0 fallan, 3 pasan (vitest) | isLocalSupabaseUrl TP-24 localhost, 127.0.0.1 y [::1] son locales, con o sin puerto y con http o https; isLocalSupabaseUrl TP-24 los hosts que se parecen a uno… | c556e7d+ |
| 3 | 2026-12-23T00:50:45Z | P1 | CHECK | `npm run test:unit -- tests/unit/config/local-target.test.ts` | exit 0 · 0 fallan, 3 pasan (vitest) | isLocalSupabaseUrl TP-24 localhost, 127.0.0.1 y [::1] son locales, con o sin puerto y con http o https; isLocalSupabaseUrl TP-24 los hosts que se parecen a uno… | c556e7d+ |
