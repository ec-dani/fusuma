import { describe, expect, it } from "vitest";
import type { Classifier } from "../../../src/server/classifier/contract";
import { withPacing } from "../../../src/server/classifier/pacing";
import { CONTEXT, INPUT, success } from "./retry-helpers";

/** Reloj simulado: `sleep` lo adelanta y registra la espera pedida. */
function clock() {
  const state = { now: 0, waits: [] as number[] };
  return {
    state,
    deps: {
      now: () => state.now,
      sleep: async (ms: number) => {
        state.waits.push(ms);
        state.now += ms;
      },
    },
  };
}

function counting(starts: number[], now: () => number): Classifier {
  return {
    async classify() {
      starts.push(now());
      return success();
    },
  };
}

describe("Ritmo de llamadas (withPacing)", () => {
  it("AT-06 con 4 por minuto la primera llamada sale sin espera y cada siguiente a 15 000 ms de la anterior", async () => {
    const { state, deps } = clock();
    const starts: number[] = [];
    const paced = withPacing(counting(starts, deps.now), {
      ...deps,
      perMinute: 4,
    });

    for (let i = 0; i < 3; i += 1) await paced.classify(INPUT, CONTEXT);

    expect(starts).toEqual([0, 15000, 30000]);
    expect(state.waits).toEqual([15000, 15000]);
  });

  it("AT-06 tres llamadas simultáneas reservan sus huecos sin pisarse", async () => {
    const waits: number[] = [];
    const paced = withPacing(
      { classify: async () => success() },
      {
        perMinute: 4,
        now: () => 0,
        sleep: async (ms) => void waits.push(ms),
      },
    );

    await Promise.all([1, 2, 3].map(() => paced.classify(INPUT, CONTEXT)));

    expect([...waits].sort((a, b) => a - b)).toEqual([15000, 30000]);
  });

  it("AT-06 tras un tiempo ocioso mayor que el intervalo la llamada sale sin espera", async () => {
    const { state, deps } = clock();
    const starts: number[] = [];
    const paced = withPacing(counting(starts, deps.now), {
      ...deps,
      perMinute: 4,
    });

    await paced.classify(INPUT, CONTEXT);
    state.now += 100000;
    await paced.classify(INPUT, CONTEXT);
    await paced.classify(INPUT, CONTEXT);

    expect(starts).toEqual([0, 100000, 115000]);
    expect(state.waits).toEqual([15000]);
  });

  it("AT-06 perMinute que no es un entero de 1 a 60 lanza un error", () => {
    const { deps } = clock();
    const inner: Classifier = { classify: async () => success() };

    for (const perMinute of [0, -1, 61, 4.5, Number.NaN, Infinity]) {
      expect(() => withPacing(inner, { ...deps, perMinute })).toThrow();
    }
    expect(() => withPacing(inner, { ...deps, perMinute: 1 })).not.toThrow();
    expect(() => withPacing(inner, { ...deps, perMinute: 60 })).not.toThrow();
  });
});
