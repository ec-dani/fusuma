import { beforeEach, describe, expect, it, vi } from "vitest";

const getConfig = vi.hoisted(() => vi.fn());
vi.mock("../../../src/server/config", () => ({ getConfig }));

import {
  getClassifier,
  resetClassifierForTests,
} from "../../../src/server/classifier";
import { FAKE_MODEL_ID } from "../../../src/server/classifier/fake";
import { CONTEXT, INPUT } from "./retry-helpers";

const TUNING = {
  reasoning: "low",
  concurrency: 2,
  lowConfidenceThreshold: 0.6,
} as const;

describe("getClassifier", () => {
  beforeEach(() => {
    resetClassifierForTests();
    getConfig.mockReset();
    getConfig.mockReturnValue({
      classifier: { mode: "fake", model: null, ...TUNING },
    });
  });

  it("AT-43 devuelve siempre la misma instancia y lee la configuración una vez", async () => {
    const first = getClassifier();
    const second = getClassifier();

    expect(second).toBe(first);
    expect(getConfig).toHaveBeenCalledTimes(1);
    expect(await first.classify(INPUT, CONTEXT)).toMatchObject({
      ok: true,
      modelId: FAKE_MODEL_ID,
    });
  });

  it("AT-43 elige el clasificador real en modo live", () => {
    getConfig.mockReturnValue({
      classifier: { mode: "live", model: "openai/gpt-prueba", ...TUNING },
    });

    expect(getClassifier()).toBeDefined();
    expect(getConfig).toHaveBeenCalledTimes(1);
  });

  it("AT-43 resetClassifierForTests hace que la siguiente llamada construya otra", () => {
    const first = getClassifier();

    resetClassifierForTests();

    expect(getClassifier()).not.toBe(first);
    expect(getConfig).toHaveBeenCalledTimes(2);
  });
});
