# Registro TDD

> Solo lo escribe el CLI (`tdd red|green|refactor`, `task done`). Nadie edita las filas anteriores.

| # | Fecha (UTC) | Tarea | Paso | Comando | Salida | Pruebas | Commit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 2026-12-20T12:50:32Z | P1 | RED | `npm run test:unit -- tests/unit/config/supabase-config.test.ts` | exit 1 · 0 fallan, 0 pasan, 1 ficheros con error (vitest) | tests/unit/config/supabase-config.test.ts | 23c299e+ |
| 2 | 2026-12-20T12:51:32Z | P1 | GREEN | `npm run test:unit -- tests/unit/config/supabase-config.test.ts` | exit 0 · 0 fallan, 14 pasan (vitest) | parseSupabaseConfig TP-21 devuelve url, publishableKey y secretKey con un entorno válido; parseSupabaseConfig TP-21 acepta una URL https; parseSupabaseConfig T… | 23c299e+ |
| 3 | 2026-12-20T12:56:08Z | P1 | REFACTOR | `npm run test:unit -- tests/unit/config/supabase-config.test.ts` | exit 0 · 0 fallan, 14 pasan (vitest) · typecheck ok, lint ok | parseSupabaseConfig TP-21 devuelve url, publishableKey y secretKey con un entorno válido; parseSupabaseConfig TP-21 acepta una URL https; parseSupabaseConfig T… | 23c299e+ |
