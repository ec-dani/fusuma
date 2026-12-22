# Registro TDD

> Solo lo escribe el CLI (`tdd red|green|refactor`, `task done`). Nadie edita las filas anteriores.

| # | Fecha (UTC) | Tarea | Paso | Comando | Salida | Pruebas | Commit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 2026-12-22T19:19:09Z | P1 | RED | `npm run test:unit -- tests/unit/domain/format.test.ts` | exit 1 · 0 fallan, 0 pasan, 1 ficheros con error (vitest) | tests/unit/domain/format.test.ts | b221639+ |
| 2 | 2026-12-22T19:19:32Z | P1 | GREEN | `npm run test:unit -- tests/unit/domain/format.test.ts` | exit 0 · 0 fallan, 3 pasan (vitest) | formatConfidence AT-22 formatConfidence muestra dos decimales con coma; formatConfidence AT-22 formatConfidence redondea 0,823 a 0,82 y 0,695 a 0,70 (límite de… | b221639+ |
| 3 | 2026-12-22T19:24:30Z | P1 | CHECK | `npm run test:unit -- tests/unit/domain/format.test.ts` | exit 0 · 0 fallan, 3 pasan (vitest) | formatConfidence AT-22 formatConfidence muestra dos decimales con coma; formatConfidence AT-22 formatConfidence redondea 0,823 a 0,82 y 0,695 a 0,70 (límite de… | b221639+ |
| 4 | 2026-12-22T19:25:29Z | P2 | RED | `npm run test:unit -- tests/unit/components/ticket-history.test.ts` | exit 1 · 0 fallan, 0 pasan, 1 ficheros con error (vitest) | tests/unit/components/ticket-history.test.ts | 2f3b017+ |
| 5 | 2026-12-22T19:26:15Z | P2 | GREEN | `npm run test:unit -- tests/unit/components/ticket-history.test.ts` | exit 0 · 0 fallan, 5 pasan (vitest) | TicketHistory AT-22 el historial respeta el orden recibido y muestra tipo, actor y fecha en Europe/Madrid; TicketHistory AT-22 un actor nulo se muestra como Si… | 2f3b017+ |
| 6 | 2026-12-22T19:29:17Z | P2 | CHECK | `npm run test:unit -- tests/unit/components/ticket-history.test.ts` | exit 0 · 0 fallan, 5 pasan (vitest) | TicketHistory AT-22 el historial respeta el orden recibido y muestra tipo, actor y fecha en Europe/Madrid; TicketHistory AT-22 un actor nulo se muestra como Si… | 2f3b017+ |
| 7 | 2026-12-22T19:30:35Z | P3 | RED | `npm run test:unit -- tests/unit/components/category-correction-view.test.ts` | exit 1 · 0 fallan, 0 pasan, 1 ficheros con error (vitest) | tests/unit/components/category-correction-view.test.ts | c3f164d+ |
| 8 | 2026-12-22T19:33:26Z | P3 | GREEN | `npm run test:unit -- tests/unit/components/category-correction-view.test.ts` | exit 0 · 0 fallan, 10 pasan (vitest) | CategoryCorrectionView AT-15 el selector lista las cuatro categorías con la vigente preseleccionada y el botón deshabilitado mientras no cambie; CategoryCorrec… | c3f164d+ |
| 9 | 2026-12-22T19:34:44Z | P3 | CHECK | `npm run test:unit -- tests/unit/components/category-correction-view.test.ts` | exit 0 · 0 fallan, 10 pasan (vitest) | CategoryCorrectionView AT-15 el selector lista las cuatro categorías con la vigente preseleccionada y el botón deshabilitado mientras no cambie; CategoryCorrec… | c3f164d+ |
