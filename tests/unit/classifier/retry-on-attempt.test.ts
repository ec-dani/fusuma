import { describe, expect, it } from "vitest";
import type { Classifier } from "../../../src/server/classifier/contract";
import { withRetries } from "../../../src/server/classifier/retry";
import {
  CONTEXT,
  INPUT,
  failure,
  fakeDeps,
  scripted,
  success,
} from "./retry-helpers";

describe("Reintentos: gancho onAttempt", () => {
  it("AT-08 se llama una vez por intento con su número, el contexto y su resultado", async () => {
    const first = failure("timeout", { latencyMs: 31 });
    const second = success({ latencyMs: 47 });
    const { attempt } = scripted([first, second]);
    const seen: unknown[] = [];
    const { deps } = fakeDeps(0);

    await withRetries(attempt, {
      ...deps,
      onAttempt: (info) => seen.push(info),
    }).classify(INPUT, CONTEXT);

    expect(seen).toEqual([
      { attempt: 1, context: CONTEXT, result: first },
      { attempt: 2, context: CONTEXT, result: second },
    ]);
  });

  it("AT-08 un intento que lanza se informa como provider_error sin su texto", async () => {
    const throwing: Classifier = {
      async classify() {
        throw new Error("TEXTO-SECRETO");
      },
    };
    const seen: Array<{ attempt: number; result: unknown }> = [];
    const { deps } = fakeDeps(0);

    await withRetries(throwing, {
      ...deps,
      onAttempt: ({ attempt, result }) => seen.push({ attempt, result }),
    }).classify(INPUT, CONTEXT);

    expect(seen.map((item) => item.attempt)).toEqual([1, 2, 3]);
    for (const item of seen) {
      expect(item.result).toMatchObject({ ok: false, error: "provider_error" });
      expect(JSON.stringify(item.result)).not.toContain("TEXTO-SECRETO");
    }
  });

  it("AT-08 si onAttempt lanza, la clasificación no se pierde", async () => {
    const { attempt } = scripted([success()]);
    const { deps } = fakeDeps(0);

    const result = await withRetries(attempt, {
      ...deps,
      onAttempt: () => {
        throw new Error("fallo del log");
      },
    }).classify(INPUT, CONTEXT);

    expect(result).toMatchObject({ ok: true, attempts: 1 });
  });
});
