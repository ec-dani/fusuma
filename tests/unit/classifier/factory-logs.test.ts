import { describe, expect, it } from "vitest";
import type { ClassifierConfig } from "../../../src/server/config/schema";
import { createClassifier } from "../../../src/server/classifier/factory";
import { CONTEXT } from "./retry-helpers";
import { mockModel, throwingModel } from "./live-helpers";

const LIVE: ClassifierConfig = {
  mode: "live",
  model: "openai/gpt-prueba",
  reasoning: "low",
  concurrency: 2,
  lowConfidenceThreshold: 0.6,
};
const SUBJECT = "ASUNTO-SECRETO";
const BODY = "CUERPO-SECRETO";
const REPLY = "RESPUESTA-SECRETA";

function run(model: ReturnType<typeof mockModel>) {
  const lines: string[] = [];
  const classifier = createClassifier(LIVE, {
    model,
    sleep: async () => {},
    random: () => 0,
    sink: (line) => void lines.push(line),
  });
  return { lines, classifier };
}

describe("Factoría: el log no lleva contenido", () => {
  it("TP-05 ni éxito, fallo ni aviso dejan asunto, cuerpo o respuesta en el log", async () => {
    const cases = [
      mockModel(),
      mockModel({ text: REPLY }),
      mockModel({ warnings: [{ type: "other", message: REPLY }] }),
      throwingModel(new Error(REPLY)),
    ];
    for (const model of cases) {
      const { lines, classifier } = run(model);
      await classifier.classify({ subject: SUBJECT, body: BODY }, CONTEXT);
      expect(lines.length).toBeGreaterThan(0);
      for (const line of lines) {
        for (const secret of [SUBJECT, BODY, REPLY]) {
          expect(line).not.toContain(secret);
        }
      }
    }
  });

  it("AT-08 una salida inválida siempre deja 3 líneas y el resultado final", async () => {
    const { lines, classifier } = run(mockModel({ text: REPLY }));

    const result = await classifier.classify(
      { subject: SUBJECT, body: BODY },
      CONTEXT,
    );

    const parsed = lines.map((line) => JSON.parse(line));
    expect(parsed.map((line) => line.attempt)).toEqual([1, 2, 3]);
    expect(parsed.map((line) => line.errorCode)).toEqual([
      "invalid_output",
      "invalid_output",
      "invalid_output",
    ]);
    expect(result).toMatchObject({
      ok: false,
      error: "invalid_output",
      attempts: 3,
    });
  });

  it("TP-05 un aviso del SDK deja una línea classifier.warning", async () => {
    const { lines, classifier } = run(
      mockModel({ warnings: [{ type: "other", message: "x" }] }),
    );

    await classifier.classify({ subject: SUBJECT, body: BODY }, CONTEXT);

    const events = lines.map((line) => JSON.parse(line).event);
    expect(events).toContain("classifier.warning");
  });
});
