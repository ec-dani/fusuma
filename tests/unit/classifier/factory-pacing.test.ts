import { describe, expect, it } from "vitest";
import { createClassifier } from "../../../src/server/classifier/factory";
import type { ClassifierConfig } from "../../../src/server/config/schema";
import { CONTEXT, INPUT } from "./retry-helpers";
import { mockModel } from "./live-helpers";

const TUNING = {
  reasoning: "low",
  concurrency: 2,
  lowConfidenceThreshold: 0.6,
} as const;
const FAKE: ClassifierConfig = { mode: "fake", model: null, ...TUNING };
const LIVE: ClassifierConfig = {
  mode: "live",
  model: "openai/gpt-prueba",
  ...TUNING,
};

/** `generate` que usa un modelo simulado distinto por llamada. */
function scriptedGenerate(models: ReturnType<typeof mockModel>[]) {
  let call = 0;
  return ((options: { model: unknown }) => {
    const model = models[Math.min(call, models.length - 1)];
    call += 1;
    return import("ai").then(({ generateText }) =>
      generateText({ ...(options as object), model } as never),
    );
  }) as never;
}

describe("Factoría del clasificador: ritmo opcional", () => {
  it("AT-06 sin perMinute no hay más espera que la de los reintentos", async () => {
    const waits: number[] = [];

    await createClassifier(LIVE, {
      generate: scriptedGenerate([mockModel()]),
      sleep: async (ms) => void waits.push(ms),
      now: () => 0,
      random: () => 0,
    }).classify(INPUT, CONTEXT);
    await createClassifier(LIVE, {
      generate: scriptedGenerate([mockModel()]),
      sleep: async (ms) => void waits.push(ms),
      now: () => 0,
      random: () => 0,
    }).classify(INPUT, CONTEXT);

    expect(waits).toEqual([]);
  });

  it("AT-06 con perMinute cada intento, también el reintento, queda espaciado", async () => {
    const waits: number[] = [];
    let clock = 0;
    const invalid = mockModel({ text: "no es json" });

    const result = await createClassifier(LIVE, {
      generate: scriptedGenerate([invalid, mockModel()]),
      perMinute: 4,
      sleep: async (ms) => {
        waits.push(ms);
        clock += ms;
      },
      now: () => clock,
      random: () => 0,
    }).classify(INPUT, CONTEXT);

    expect(result).toMatchObject({ ok: true, attempts: 2 });
    // 1.º intento sin espera; espera de reintento 1000; el 2.º intento espera lo que falte hasta 15 000.
    expect(waits).toEqual([1000, 14000]);
  });

  it("AT-06 con CLASSIFIER_MODE=fake el ritmo se ignora", async () => {
    const waits: number[] = [];

    await createClassifier(FAKE, {
      perMinute: 4,
      sleep: async (ms) => void waits.push(ms),
      now: () => 0,
    }).classify(INPUT, CONTEXT);
    await createClassifier(FAKE, {
      perMinute: 4,
      sleep: async (ms) => void waits.push(ms),
      now: () => 0,
    }).classify(INPUT, CONTEXT);

    expect(waits).toEqual([]);
  });

  it("AT-06 createClassifier lanza un error si perMinute no es un entero de 1 a 60", () => {
    for (const perMinute of [0, 61, 4.5, Number.NaN]) {
      expect(() => createClassifier(LIVE, { perMinute })).toThrow();
    }
  });
});
