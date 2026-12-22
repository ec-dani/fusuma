# Registro TDD

> Solo lo escribe el CLI (`tdd red|green|refactor`, `task done`). Nadie edita las filas anteriores.

| # | Fecha (UTC) | Tarea | Paso | Comando | Salida | Pruebas | Commit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 2026-12-22T02:22:58Z | P1 | RED | `npm run test:unit -- tests/unit/supabase/clients.test.ts` | exit 1 · 6 fallan, 0 pasan (vitest) | cliente de usuario TP-10 usa la URL y la clave publicable de la configuración, nunca la secreta; cliente de usuario TP-10 lee las cookies de la petición y escr… | 0199e3d+ |
| 2 | 2026-12-22T02:23:48Z | P1 | GREEN | `npm run test:unit -- tests/unit/supabase/clients.test.ts` | exit 0 · 0 fallan, 6 pasan (vitest) | cliente de usuario TP-10 usa la URL y la clave publicable de la configuración, nunca la secreta; cliente de usuario TP-10 lee las cookies de la petición y escr… | 0199e3d+ |
| 3 | 2026-12-22T02:25:25Z | P1 | CHECK | `npm run test:unit -- tests/unit/supabase/clients.test.ts` | exit 0 · 0 fallan, 6 pasan (vitest) | cliente de usuario TP-10 usa la URL y la clave publicable de la configuración, nunca la secreta; cliente de usuario TP-10 lee las cookies de la petición y escr… | 0199e3d+ |
| 4 | 2026-12-22T02:27:07Z | P2 | RED | `npm run test:unit -- tests/unit/supabase/guards.test.ts` | exit 1 · 0 fallan, 0 pasan, 1 ficheros con error (vitest) | tests/unit/supabase/guards.test.ts | 4c06fa4+ |
| 5 | 2026-12-22T02:36:48Z | P2 | GREEN | `npm run test:unit -- tests/unit/supabase/guards.test.ts` | exit 0 · 0 fallan, 17 pasan (vitest) | authorizeUser: sin sesión TP-10 sin claims devuelve forbidden y no consulta profiles; authorizeUser: sin sesión TP-10 con error de getClaims devuelve forbidden… | 4c06fa4+ |
| 6 | 2026-12-22T02:37:13Z | P2 | CHECK | `npm run test:unit -- tests/unit/supabase/guards.test.ts` | exit 0 · 0 fallan, 17 pasan (vitest) | authorizeUser: sin sesión TP-10 sin claims devuelve forbidden y no consulta profiles; authorizeUser: sin sesión TP-10 con error de getClaims devuelve forbidden… | 4c06fa4+ |
| 7 | 2026-12-22T02:38:06Z | P3 | RED | `npm run test:unit -- tests/unit/supabase/session.test.ts` | exit 1 · 6 fallan, 0 pasan (vitest) | requireUser y requireAdmin TP-10 requireUser sin sesión devuelve forbidden, con el cliente de usuario; requireUser y requireAdmin TP-10 requireUser devuelve la… | eb33c83+ |
| 8 | 2026-12-22T02:39:15Z | P3 | GREEN | `npm run test:unit -- tests/unit/supabase/session.test.ts` | exit 0 · 0 fallan, 6 pasan (vitest) | requireUser y requireAdmin TP-10 requireUser sin sesión devuelve forbidden, con el cliente de usuario; requireUser y requireAdmin TP-10 requireUser devuelve la… | eb33c83+ |
| 9 | 2026-12-22T02:39:31Z | P3 | CHECK | `npm run test:unit -- tests/unit/supabase/session.test.ts` | exit 0 · 0 fallan, 6 pasan (vitest) | requireUser y requireAdmin TP-10 requireUser sin sesión devuelve forbidden, con el cliente de usuario; requireUser y requireAdmin TP-10 requireUser devuelve la… | eb33c83+ |
| 10 | 2026-12-22T03:49:11Z | P4 | CHECK | `npm run test:db -- tests/db/security/tp-12-admin-guard.test.ts` | exit 0 | — | 3249489+ |
