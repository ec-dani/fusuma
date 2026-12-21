import { describe, expect, it } from "vitest";
import { withRetries } from "../../../src/server/classifier/retry";
import type { Classifier } from "../../../src/server/classifier/contract";
import {
  CONTEXT,
  INPUT,
  failure,
  fakeDeps,
  scripted,
  success,
} from "./retry-helpers";

describe("Política de reintentos: retry-after, acumulación y excepciones", () => {
  it("AT-09 con retry-after de 2000 espera 2000, lo mayor frente a la política", async () => {
    const { attempt } = scripted([
      failure("rate_limited", { retryAfterMs: 2000 }),
      success(),
    ]);
    const { deps, waits } = fakeDeps(0);

    await withRetries(attempt, deps).classify(INPUT, CONTEXT);

    expect(waits).toEqual([2000]);
  });

  it("AT-09 con retry-after menor que la política manda la política", async () => {
    const { attempt } = scripted([
      failure("rate_limited", { retryAfterMs: 200 }),
      success(),
    ]);
    const { deps, waits } = fakeDeps(0);

    await withRetries(attempt, deps).classify(INPUT, CONTEXT);

    expect(waits).toEqual([1000]);
  });

  it("AT-09 retry-after de 3000 se reintenta y de 3001 no, devolviéndolo sin cambios", async () => {
    const fits = scripted([
      failure("rate_limited", { retryAfterMs: 3000 }),
      success(),
    ]);
    const fitsRun = fakeDeps(0);
    await withRetries(fits.attempt, fitsRun.deps).classify(INPUT, CONTEXT);
    expect(fitsRun.waits).toEqual([3000]);

    const over = scripted([failure("rate_limited", { retryAfterMs: 3001 })]);
    const overRun = fakeDeps(0);
    const result = await withRetries(over.attempt, overRun.deps).classify(
      INPUT,
      CONTEXT,
    );
    expect(over.calls).toHaveLength(1);
    expect(overRun.waits).toEqual([]);
    expect(result).toMatchObject({
      ok: false,
      error: "rate_limited",
      attempts: 1,
      retryAfterMs: 3001,
    });
  });

  it("AT-09 retry-after 0 o null equivale a no traerlo", async () => {
    for (const retryAfterMs of [0, null]) {
      const { attempt } = scripted([
        failure("rate_limited", { retryAfterMs }),
        success(),
      ]);
      const { deps, waits } = fakeDeps(0);
      await withRetries(attempt, deps).classify(INPUT, CONTEXT);
      expect(waits).toEqual([1000]);
    }
  });

  it("AT-09 la suma de las esperas de un ticket no supera 7000 ms", async () => {
    const { attempt } = scripted([
      failure("rate_limited", { retryAfterMs: 3000 }),
    ]);
    const { deps, waits } = fakeDeps(0.999);

    await withRetries(attempt, deps).classify(INPUT, CONTEXT);

    expect(waits.reduce((a, b) => a + b, 0)).toBeLessThanOrEqual(7000);
  });

  it("AT-09 acumula intentos, latencia total con esperas y consumo por contador", async () => {
    const { attempt } = scripted([
      failure("timeout", {
        attempts: 2,
        latencyMs: 100,
        usage: { inputTokens: 10, outputTokens: null },
      }),
      success({
        attempts: 1,
        latencyMs: 50,
        usage: { inputTokens: 5, outputTokens: 7 },
      }),
    ]);
    const { deps } = fakeDeps(0);

    const result = await withRetries(attempt, deps).classify(INPUT, CONTEXT);

    expect(result).toMatchObject({
      ok: true,
      attempts: 3,
      usage: { inputTokens: 15, outputTokens: null },
    });
    // El reloj falso solo avanza con la espera de la política (1000).
    expect(result.latencyMs).toBe(1000);
  });

  it("AT-09 una excepción del intento cuenta como provider_error sin copiar su texto", async () => {
    const secret = "TEXTO-SECRETO-DEL-MODELO";
    let calls = 0;
    const throwing: Classifier = {
      async classify() {
        calls += 1;
        throw new Error(secret);
      },
    };
    const { deps } = fakeDeps(0);

    const result = await withRetries(throwing, deps).classify(INPUT, CONTEXT);

    expect(calls).toBe(3);
    expect(result).toMatchObject({
      ok: false,
      error: "provider_error",
      attempts: 3,
      retryAfterMs: null,
    });
    expect(JSON.stringify(result)).not.toContain(secret);
  });
});
