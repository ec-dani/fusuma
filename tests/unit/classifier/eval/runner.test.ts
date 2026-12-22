import { describe, expect, it } from "vitest";
import type {
  ClassificationResult,
  Classifier,
  ClassifierInput,
  ClassifyContext,
} from "../../../../src/server/classifier/contract";
import {
  createLogCollector,
  runEvaluation,
  type EvalCase,
} from "../../../../src/server/classifier/eval/runner";
import { createClassifier } from "../../../../src/server/classifier/factory";
import type { ClassifierConfig } from "../../../../src/server/config/schema";
import { mockModel } from "../live-helpers";
import { failure, success } from "./helpers";

function cases(count: number): EvalCase[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `C-${index + 1}`,
    expected: "reservas",
    kind: index === 1 ? "injection" : "clear",
    subject: `Asunto ${index + 1}`,
    body: `Cuerpo ${index + 1}`,
  }));
}

type Call = { input: ClassifierInput; context: ClassifyContext };

function recorder(results: (index: number) => ClassificationResult): {
  classifier: Classifier;
  calls: Call[];
  maxActive: () => number;
} {
  const calls: Call[] = [];
  let active = 0;
  let maxActive = 0;
  const classifier: Classifier = {
    async classify(input, context) {
      calls.push({ input, context });
      active += 1;
      maxActive = Math.max(maxActive, active);
      await new Promise((resolve) => setTimeout(resolve, 1));
      active -= 1;
      return results(calls.length - 1);
    },
  };
  return { classifier, calls, maxActive: () => maxActive };
}

describe("runEvaluation", () => {
  it("AT-38 llama una vez por caso, de uno en uno y en orden, solo con asunto y cuerpo", async () => {
    const { classifier, calls, maxActive } = recorder(() =>
      success("reservas"),
    );

    const run = await runEvaluation(cases(4), classifier);

    expect(calls).toHaveLength(4);
    expect(maxActive()).toBe(1);
    expect(calls.map((call) => call.input)).toEqual([
      { subject: "Asunto 1", body: "Cuerpo 1" },
      { subject: "Asunto 2", body: "Cuerpo 2" },
      { subject: "Asunto 3", body: "Cuerpo 3" },
      { subject: "Asunto 4", body: "Cuerpo 4" },
    ]);
    expect(Object.keys(calls[0]?.input ?? {}).sort()).toEqual([
      "body",
      "subject",
    ]);
    expect(calls.map((call) => call.context)).toEqual([
      { ticketId: "C-1" },
      { ticketId: "C-2" },
      { ticketId: "C-3" },
      { ticketId: "C-4" },
    ]);
    expect(run.outcomes.map((item) => [item.id, item.kind])).toEqual([
      ["C-1", "clear"],
      ["C-2", "injection"],
      ["C-3", "clear"],
      ["C-4", "clear"],
    ]);
    expect(run.interrupted).toBe(false);
    expect(run.unclassified).toBe(0);
  });

  it("AT-38 un config_error detiene el resto y se anotan los casos sin clasificar", async () => {
    const { classifier, calls } = recorder((index) =>
      index === 1 ? failure("config_error") : success("reservas"),
    );

    const run = await runEvaluation(cases(5), classifier);

    expect(calls).toHaveLength(2);
    expect(run.outcomes.map((item) => item.id)).toEqual(["C-1", "C-2"]);
    expect(run.interrupted).toBe(true);
    expect(run.unclassified).toBe(3);
  });

  it("AT-38 otros errores no detienen la ejecución", async () => {
    const { classifier, calls } = recorder((index) =>
      index === 1 ? failure("timeout") : success("reservas"),
    );

    const run = await runEvaluation(cases(3), classifier);

    expect(calls).toHaveLength(3);
    expect(run.interrupted).toBe(false);
  });
});

describe("createLogCollector", () => {
  const LIVE: ClassifierConfig = {
    mode: "live",
    model: "openai/gpt-prueba",
    reasoning: "low",
    concurrency: 1,
    lowConfidenceThreshold: 0.7,
  };

  it("AT-38 cuenta los avisos por tipo y reenvía las líneas de llamada sin sumarlas", async () => {
    const forwarded: string[] = [];
    const collector = createLogCollector((line) => void forwarded.push(line));
    const classifier = createClassifier(LIVE, {
      model: mockModel({ warnings: [{ type: "other", message: "x" }] }),
      sleep: async () => {},
      random: () => 0,
      sink: collector.sink,
    });

    await runEvaluation(cases(2), classifier);

    expect(collector.warningCounts()).toEqual({ other: 2 });
    expect(forwarded).toHaveLength(2);
    expect(forwarded.every((line) => line.includes("classifier.call"))).toBe(
      true,
    );
  });

  it("AT-38 ignora las líneas que no son JSON o no son de aviso", () => {
    const collector = createLogCollector(() => {});

    collector.sink("esto no es JSON");
    collector.sink(JSON.stringify({ event: "otra.cosa", types: ["a"] }));
    collector.sink(
      JSON.stringify({ event: "classifier.warning", types: ["a", "b"] }),
    );
    collector.sink(
      JSON.stringify({ event: "classifier.warning", types: ["a"] }),
    );

    expect(collector.warningCounts()).toEqual({ a: 2, b: 1 });
  });
});
