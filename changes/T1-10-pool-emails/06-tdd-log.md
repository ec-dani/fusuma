# Registro TDD

> Solo lo escribe el CLI (`tdd red|green|refactor`, `task done`). Nadie edita las filas anteriores.

| # | Fecha (UTC) | Tarea | Paso | Comando | Salida | Pruebas | Commit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 2026-12-21T09:07:15Z | P1 | RED | `npm run test:unit -- tests/unit/email-pool/email-pool-schema.test.ts` | exit 1 · 0 fallan, 0 pasan, 1 ficheros con error (vitest) | tests/unit/email-pool/email-pool-schema.test.ts | de06ce7+ |
| 2 | 2026-12-21T09:07:38Z | P1 | GREEN | `npm run test:unit -- tests/unit/email-pool/email-pool-schema.test.ts` | exit 0 · 0 fallan, 48 pasan (vitest) | parseEmailPool · forma válida TP-07 acepta un correo con los seis campos y lo devuelve igual; parseEmailPool · forma válida TP-07 acepta varios correos con ids… | de06ce7+ |
| 3 | 2026-12-21T09:07:59Z | P1 | REFACTOR | `npm run test:unit -- tests/unit/email-pool/email-pool-schema.test.ts` | exit 0 · 0 fallan, 48 pasan (vitest) · typecheck ok, lint ok | parseEmailPool · forma válida TP-07 acepta un correo con los seis campos y lo devuelve igual; parseEmailPool · forma válida TP-07 acepta varios correos con ids… | de06ce7+ |
