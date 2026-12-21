import { describe, expect, it } from "vitest";
import { withRetries } from "../../../src/server/classifier/retry";
import {
  CONTEXT,
  INPUT,
  failure,
  fakeDeps,
  scripted,
  success,
} from "./retry-helpers";

describe("Reintentos: el retry-after solo cuenta con rate_limited y si es válido", () => {
  it("AT-09 un timeout con retryAfterMs de 5000 se reintenta con la espera de la política", async () => {
    const { attempt, calls } = scripted([
      failure("timeout", { retryAfterMs: 5000 }),
      success(),
    ]);
    const { deps, waits } = fakeDeps(0);

    const result = await withRetries(attempt, deps).classify(INPUT, CONTEXT);

    expect(calls).toHaveLength(2);
    expect(waits).toEqual([1000]);
    expect(result).toMatchObject({ ok: true, attempts: 2 });
  });

  it.each([Number.NaN, Number.POSITIVE_INFINITY, -5])(
    "AT-09 un rate_limited con retryAfterMs %s se trata como sin retry-after y se conserva",
    async (retryAfterMs) => {
      const { attempt } = scripted([failure("rate_limited", { retryAfterMs })]);
      const { deps, waits } = fakeDeps(0);

      const result = await withRetries(attempt, deps).classify(INPUT, CONTEXT);

      expect(waits).toEqual([1000, 3000]);
      expect(result).toMatchObject({
        ok: false,
        error: "rate_limited",
        attempts: 3,
      });
      if (result.ok) throw new Error("se esperaba un fallo");
      expect(Object.is(result.retryAfterMs, retryAfterMs)).toBe(true);
    },
  );
});
