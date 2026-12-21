import { describe, expect, it } from "vitest";
import {
  MAX_ATTEMPTS,
  withRetries,
} from "../../../src/server/classifier/retry";
import {
  CONTEXT,
  INPUT,
  failure,
  fakeDeps,
  scripted,
  success,
} from "./retry-helpers";

describe("Política de reintentos: llamadas y esperas", () => {
  it("AT-09 un acierto a la primera hace una llamada, sin espera, con la misma entrada", async () => {
    const { attempt, calls } = scripted([success()]);
    const { deps, waits } = fakeDeps();

    const result = await withRetries(attempt, deps).classify(INPUT, CONTEXT);

    expect(result).toMatchObject({ ok: true, attempts: 1 });
    expect(calls).toEqual([[INPUT, CONTEXT]]);
    expect(waits).toEqual([]);
  });

  it("AT-09 un 429 y luego acierto da 2 intentos con una espera de 1 s más la variación", async () => {
    const { attempt, calls } = scripted([failure("rate_limited"), success()]);
    const { deps, waits } = fakeDeps(0.999);

    const result = await withRetries(attempt, deps).classify(INPUT, CONTEXT);

    expect(result).toMatchObject({ ok: true, attempts: 2 });
    expect(calls).toHaveLength(2);
    expect(calls[1]).toEqual([INPUT, CONTEXT]);
    expect(waits).toEqual([1499]);
  });

  it.each([
    "invalid_output",
    "timeout",
    "rate_limited",
    "provider_error",
  ] as const)(
    "AT-08 AT-09 tres %s seguidos dan 3 llamadas, 2 esperas y el error con 3 intentos",
    async (code) => {
      const { attempt, calls } = scripted([
        failure(code, { retryAfterMs: code === "rate_limited" ? 500 : null }),
      ]);
      const { deps, waits } = fakeDeps(0);

      const result = await withRetries(attempt, deps).classify(INPUT, CONTEXT);

      expect(MAX_ATTEMPTS).toBe(3);
      expect(calls).toHaveLength(3);
      expect(waits).toEqual([1000, 3000]);
      expect(result).toMatchObject({
        ok: false,
        error: code,
        attempts: 3,
        retryAfterMs: code === "rate_limited" ? 500 : null,
      });
    },
  );

  it("AT-09 la variación mayor deja las esperas en 1499 y 3499", async () => {
    const { attempt } = scripted([failure("timeout")]);
    const { deps, waits } = fakeDeps(0.999);

    await withRetries(attempt, deps).classify(INPUT, CONTEXT);

    expect(waits).toEqual([1499, 3499]);
  });

  it.each(["refused", "config_error"] as const)(
    "AT-09 %s no se reintenta: una llamada y ninguna espera",
    async (code) => {
      const { attempt, calls } = scripted([failure(code)]);
      const { deps, waits } = fakeDeps();

      const result = await withRetries(attempt, deps).classify(INPUT, CONTEXT);

      expect(calls).toHaveLength(1);
      expect(waits).toEqual([]);
      expect(result).toMatchObject({ ok: false, error: code, attempts: 1 });
    },
  );
});
