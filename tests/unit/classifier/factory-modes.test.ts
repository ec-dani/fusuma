import { describe, expect, it, vi } from "vitest";
import type { ClassifierConfig } from "../../../src/server/config/schema";
import { createClassifier } from "../../../src/server/classifier/factory";
import { FAKE_MODEL_ID } from "../../../src/server/classifier/fake";
import { INPUT, CONTEXT } from "./retry-helpers";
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

describe("Factoría del clasificador", () => {
  it("AT-43 en modo fake responde el falso, sin esperas ni reintentos", async () => {
    const sleep = vi.fn(async () => {});

    const result = await createClassifier(FAKE, { sleep }).classify(
      { subject: "[fake:error=timeout] Hola", body: "x" },
      CONTEXT,
    );

    expect(result).toMatchObject({ ok: false, error: "timeout", attempts: 1 });
    expect(sleep).not.toHaveBeenCalled();
    const ok = await createClassifier(FAKE).classify(INPUT, CONTEXT);
    expect(ok).toMatchObject({ ok: true, modelId: FAKE_MODEL_ID });
  });

  it("AT-43 en modo live compone intento real, reintentos y log", async () => {
    const lines: string[] = [];
    const invalid = { text: "no es json" };
    const responses = [
      mockModel(invalid),
      mockModel(invalid),
      mockModel({ modelId: "resp/ok" }),
    ];
    let call = 0;
    const generate = ((options: { model: unknown }) => {
      const model = responses[call++] ?? responses[2];
      return import("ai").then(({ generateText }) =>
        generateText({ ...(options as object), model } as never),
      );
    }) as never;

    const result = await createClassifier(LIVE, {
      generate,
      sleep: async () => {},
      random: () => 0,
      sink: (line) => void lines.push(line),
    }).classify(INPUT, CONTEXT);

    expect(result).toMatchObject({ ok: true, attempts: 3, modelId: "resp/ok" });
    expect(lines.map((line) => JSON.parse(line).attempt)).toEqual([1, 2, 3]);
  });
});
