# Registro TDD

> Solo lo escribe el CLI (`tdd red|green|refactor`, `task done`). Nadie edita las filas anteriores.

| # | Fecha (UTC) | Tarea | Paso | Comando | Salida | Pruebas | Commit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 2026-12-20T12:50:32Z | P1 | RED | `npm run test:unit -- tests/unit/config/supabase-config.test.ts` | exit 1 · 0 fallan, 0 pasan, 1 ficheros con error (vitest) | tests/unit/config/supabase-config.test.ts | 23c299e+ |
| 2 | 2026-12-20T12:51:32Z | P1 | GREEN | `npm run test:unit -- tests/unit/config/supabase-config.test.ts` | exit 0 · 0 fallan, 14 pasan (vitest) | parseSupabaseConfig TP-21 devuelve url, publishableKey y secretKey con un entorno válido; parseSupabaseConfig TP-21 acepta una URL https; parseSupabaseConfig T… | 23c299e+ |
| 3 | 2026-12-20T12:56:08Z | P1 | REFACTOR | `npm run test:unit -- tests/unit/config/supabase-config.test.ts` | exit 0 · 0 fallan, 14 pasan (vitest) · typecheck ok, lint ok | parseSupabaseConfig TP-21 devuelve url, publishableKey y secretKey con un entorno válido; parseSupabaseConfig TP-21 acepta una URL https; parseSupabaseConfig T… | 23c299e+ |
| 4 | 2026-12-20T12:58:25Z | P1 | CHECK | `npm run test:unit -- tests/unit/config/supabase-config.test.ts` | exit 0 · 0 fallan, 14 pasan (vitest) | parseSupabaseConfig TP-21 devuelve url, publishableKey y secretKey con un entorno válido; parseSupabaseConfig TP-21 acepta una URL https; parseSupabaseConfig T… | 7298682 |
| 5 | 2026-12-20T12:59:13Z | P2 | RED | `npm run test:unit -- tests/unit/config/classifier-config.test.ts` | exit 1 · 42 fallan, 0 pasan (vitest) | parseClassifierConfig · modelo (AT-43) AT-43 en live sin CLASSIFIER_MODEL no arranca y nombra la variable; parseClassifierConfig · modelo (AT-43) AT-43 rechaza… | 7298682+ |
| 6 | 2026-12-20T12:59:58Z | P2 | GREEN | `npm run test:unit -- tests/unit/config/classifier-config.test.ts` | exit 0 · 0 fallan, 42 pasan (vitest) | parseClassifierConfig · modelo (AT-43) AT-43 en live sin CLASSIFIER_MODEL no arranca y nombra la variable; parseClassifierConfig · modelo (AT-43) AT-43 rechaza… | 7298682+ |
| 7 | 2026-12-20T13:00:28Z | P2 | REFACTOR | `npm run test:unit -- tests/unit/config/classifier-config.test.ts` | exit 0 · 0 fallan, 42 pasan (vitest) · typecheck ok, lint ok | parseClassifierConfig · modelo (AT-43) AT-43 en live sin CLASSIFIER_MODEL no arranca y nombra la variable; parseClassifierConfig · modelo (AT-43) AT-43 rechaza… | 7298682+ |
