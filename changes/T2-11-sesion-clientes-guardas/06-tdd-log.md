# Registro TDD

> Solo lo escribe el CLI (`tdd red|green|refactor`, `task done`). Nadie edita las filas anteriores.

| # | Fecha (UTC) | Tarea | Paso | Comando | Salida | Pruebas | Commit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 2026-12-22T02:22:58Z | P1 | RED | `npm run test:unit -- tests/unit/supabase/clients.test.ts` | exit 1 · 6 fallan, 0 pasan (vitest) | cliente de usuario TP-10 usa la URL y la clave publicable de la configuración, nunca la secreta; cliente de usuario TP-10 lee las cookies de la petición y escr… | 0199e3d+ |
| 2 | 2026-12-22T02:23:48Z | P1 | GREEN | `npm run test:unit -- tests/unit/supabase/clients.test.ts` | exit 0 · 0 fallan, 6 pasan (vitest) | cliente de usuario TP-10 usa la URL y la clave publicable de la configuración, nunca la secreta; cliente de usuario TP-10 lee las cookies de la petición y escr… | 0199e3d+ |
| 3 | 2026-12-22T02:25:25Z | P1 | CHECK | `npm run test:unit -- tests/unit/supabase/clients.test.ts` | exit 0 · 0 fallan, 6 pasan (vitest) | cliente de usuario TP-10 usa la URL y la clave publicable de la configuración, nunca la secreta; cliente de usuario TP-10 lee las cookies de la petición y escr… | 0199e3d+ |
