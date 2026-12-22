# Registro TDD

> Solo lo escribe el CLI (`tdd red|green|refactor`, `task done`). Nadie edita las filas anteriores.

| # | Fecha (UTC) | Tarea | Paso | Comando | Salida | Pruebas | Commit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 2026-12-22T12:18:22Z | P1 | RED | `node --test --test-name-pattern="HT-36" scripts/harness/test/units.test.ts` | exit 1 · sin informe (unknown) | ejecutor no reconocido: RED por código de salida | 874eb44+ |
| 2 | 2026-12-22T12:21:01Z | P1 | GREEN | `node --test --test-name-pattern="HT-36" scripts/harness/test/units.test.ts` | exit 0 · sin informe (unknown) | ejecutor no reconocido: verde por código de salida | 874eb44+ |
| 3 | 2026-12-22T12:21:59Z | P1 | CHECK | `node --test --test-name-pattern="HT-36" scripts/harness/test/units.test.ts` | exit 0 · sin informe (unknown) | ejecutor no reconocido: verde por código de salida | 874eb44+ |
| 4 | 2026-12-22T12:25:47Z | P2 | RED | `node --test --test-name-pattern="HT-37" scripts/harness/test/flow.test.ts` | exit 4294967295 · sin informe (unknown) | ejecutor no reconocido: RED por código de salida | dad0529+ |
| 5 | 2026-12-22T13:39:59Z | P2 | GREEN | `node --test --test-name-pattern="HT-37" scripts/harness/test/flow.test.ts` | exit 0 · sin informe (unknown) | ejecutor no reconocido: verde por código de salida | dad0529+ |
| 6 | 2026-12-22T13:43:13Z | P2 | CHECK | `node --test --test-name-pattern="HT-37" scripts/harness/test/flow.test.ts` | exit 0 · sin informe (unknown) | ejecutor no reconocido: verde por código de salida | dad0529+ |
| 7 | 2026-12-22T13:58:38Z | P3 | CHECK | `node --test --test-name-pattern="HT-37" scripts/harness/test/flow.test.ts` | exit 0 | — | 8c1585a+ |
| 8 | 2026-12-22T14:02:05Z | P4 | CHECK | `node scripts/harness/cli.ts check --change CHG-010` | exit 0 | — | 6b1521e+ |
| 9 | 2026-12-22T14:31:25Z | P5 | RED | `node --test --test-name-pattern="HT-3[67] (un import de directorio|verify resuelve)" scripts/harness/test/units.test.ts scripts/harness/test/flow.test.ts` | exit 1 · sin informe (unknown) | ejecutor no reconocido: RED por código de salida | 4b30b18+ |
| 10 | 2026-12-22T14:31:37Z | P5 | GREEN | `node --test --test-name-pattern="HT-3[67] (un import de directorio|verify resuelve)" scripts/harness/test/units.test.ts scripts/harness/test/flow.test.ts` | exit 0 · sin informe (unknown) | ejecutor no reconocido: verde por código de salida | 4b30b18+ |
| 11 | 2026-12-22T14:31:56Z | P5 | CHECK | `node --test --test-name-pattern="HT-3[67] (un import de directorio|verify resuelve)" scripts/harness/test/units.test.ts scripts/harness/test/flow.test.ts` | exit 0 · sin informe (unknown) | ejecutor no reconocido: verde por código de salida | 4b30b18+ |
