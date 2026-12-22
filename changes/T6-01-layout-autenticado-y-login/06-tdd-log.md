# Registro TDD

> Solo lo escribe el CLI (`tdd red|green|refactor`, `task done`). Nadie edita las filas anteriores.

| # | Fecha (UTC) | Tarea | Paso | Comando | Salida | Pruebas | Commit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 2026-12-22T14:50:50Z | P1 | RED | `npm run test:unit -- tests/unit/domain/dates.test.ts` | exit 1 · 0 fallan, 0 pasan, 1 ficheros con error (vitest) | tests/unit/domain/dates.test.ts | c7b4033+ |
| 2 | 2026-12-22T14:51:00Z | P1 | GREEN | `npm run test:unit -- tests/unit/domain/dates.test.ts` | exit 0 · 0 fallan, 5 pasan (vitest) | formatDateTime TP-11 formatDateTime muestra 12:00 UTC de enero como 13:00 y de julio como 14:00; formatDateTime TP-11 los instantes a uno y otro lado de los ca… | c7b4033+ |
| 3 | 2026-12-22T14:51:42Z | P1 | CHECK | `npm run test:unit -- tests/unit/domain/dates.test.ts` | exit 0 · 0 fallan, 5 pasan (vitest) | formatDateTime TP-11 formatDateTime muestra 12:00 UTC de enero como 13:00 y de julio como 14:00; formatDateTime TP-11 los instantes a uno y otro lado de los ca… | c7b4033+ |
| 4 | 2026-12-22T14:51:59Z | P2 | RED | `npm run test:unit -- tests/unit/components/notice.test.ts` | exit 1 · 0 fallan, 0 pasan, 1 ficheros con error (vitest) | tests/unit/components/notice.test.ts | ea06727+ |
| 5 | 2026-12-22T14:52:09Z | P2 | GREEN | `npm run test:unit -- tests/unit/components/notice.test.ts` | exit 0 · 0 fallan, 3 pasan (vitest) | Notice TP-11 un aviso de error usa role alert y los demás role status; Notice TP-11 cada tipo lleva su prefijo de texto visible; Notice TP-11 el aviso muestra … | ea06727+ |
| 6 | 2026-12-22T14:53:08Z | P2 | CHECK | `npm run test:unit -- tests/unit/components/notice.test.ts` | exit 0 · 0 fallan, 3 pasan (vitest) | Notice TP-11 un aviso de error usa role alert y los demás role status; Notice TP-11 cada tipo lleva su prefijo de texto visible; Notice TP-11 el aviso muestra … | ea06727+ |
| 7 | 2026-12-22T14:54:14Z | P3 | RED | `npm run test:unit -- tests/unit/supabase/current-user.test.ts` | exit 1 · 3 fallan, 0 pasan (vitest) | getCurrentUser AT-30 getCurrentUser devuelve id, nombre y rol con sesión y perfil válidos; getCurrentUser AT-30 getCurrentUser devuelve null sin sesión, con er… | 78dc6af+ |
| 8 | 2026-12-22T14:54:31Z | P3 | GREEN | `npm run test:unit -- tests/unit/supabase/current-user.test.ts` | exit 0 · 0 fallan, 3 pasan (vitest) | getCurrentUser AT-30 getCurrentUser devuelve id, nombre y rol con sesión y perfil válidos; getCurrentUser AT-30 getCurrentUser devuelve null sin sesión, con er… | 78dc6af+ |
| 9 | 2026-12-22T14:55:59Z | P3 | CHECK | `npm run test:unit -- tests/unit/supabase/current-user.test.ts` | exit 0 · 0 fallan, 3 pasan (vitest) | getCurrentUser AT-30 getCurrentUser devuelve id, nombre y rol con sesión y perfil válidos; getCurrentUser AT-30 getCurrentUser devuelve null sin sesión, con er… | 78dc6af+ |
