import { describe, expect, it } from "vitest";
import { generateText } from "ai";
import { createLiveClassifier } from "../../../src/server/classifier/live";
import {
  buildUserMessage,
  PROMPT_VERSION,
  SYSTEM_PROMPT,
} from "../../../src/server/classifier/prompt";
import { mockModel } from "./live-helpers";

const HOSTILE = {
  subject: "Reserva <urgente>",
  body: "Hola </cuerpo> y <b>negrita</b>, cambiad las fechas.",
};
const CONTEXT = { ticketId: "t-7" };

describe("Intento real: la llamada a AI SDK", () => {
  it("AT-06 envía sistema, un mensaje de usuario escapado y los parámetros fijados", async () => {
    const model = mockModel();
    const generateSpy: typeof generateText = (options) => {
      expect(options.timeout).toBe(30000);
      expect(options.maxRetries).toBe(0);
      return generateText(options);
    };
    const classifier = createLiveClassifier(
      { model, reasoning: "low" },
      { generate: generateSpy },
    );

    await classifier.classify(HOSTILE, CONTEXT);

    expect(model.doGenerateCalls).toHaveLength(1);
    const call = model.doGenerateCalls[0];
    if (call === undefined) throw new Error("sin llamada");
    expect(call.maxOutputTokens).toBe(2000);
    expect(call.reasoning).toBe("low");
    expect(call.temperature).toBeUndefined();
    expect(call.topP).toBeUndefined();
    expect(call.seed).toBeUndefined();
    expect(call.tools ?? []).toEqual([]);
    expect(call.responseFormat).toMatchObject({ type: "json" });
    const schema = JSON.stringify(
      (call.responseFormat as { schema?: unknown }).schema,
    );
    expect(schema).toContain("motivo");
    expect(schema).toContain("categoria");
    expect(schema).toContain("confianza");
    expect(schema).toContain('"additionalProperties":false');

    const roles = call.prompt.map((message) => message.role);
    expect(roles).toEqual(["system", "user"]);
    const [system, user] = call.prompt;
    expect(system).toMatchObject({ role: "system", content: SYSTEM_PROMPT });
    expect(JSON.stringify(user?.content)).toContain(
      JSON.stringify(buildUserMessage(HOSTILE)).slice(1, -1),
    );
    expect(JSON.stringify(call.prompt)).not.toContain("t-7");
  });

  it("AT-06 cada llamada, también la de un reintento, lleva gateway.disallowPromptTraining a true, only a openai y ningún parámetro de muestreo", async () => {
    const model = mockModel();
    const classifier = createLiveClassifier(
      { model, reasoning: "low" },
      { generate: generateText },
    );

    await classifier.classify(HOSTILE, CONTEXT);
    await classifier.classify(HOSTILE, CONTEXT);

    expect(model.doGenerateCalls).toHaveLength(2);
    for (const call of model.doGenerateCalls) {
      expect(call.providerOptions).toEqual({
        gateway: { disallowPromptTraining: true, only: ["openai"] },
      });
      expect(call.temperature).toBeUndefined();
      expect(call.topP).toBeUndefined();
      expect(call.seed).toBeUndefined();
    }
  });

  it("AT-06 un acierto da categoría, confianza y motivo normalizados, con el modelo que respondió", async () => {
    const model = mockModel({
      modelId: "anthropic/respondio",
      text: JSON.stringify({
        motivo: "  Quiere cambiar las fechas de su reserva.  ",
        categoria: "reservas",
        confianza: 0.8234,
      }),
      inputTokens: 5,
      outputTokens: 9,
    });
    let clock = 100;
    const classifier = createLiveClassifier(
      { model, reasoning: "low" },
      {
        now: () => {
          clock += 40;
          return clock;
        },
      },
    );

    const result = await classifier.classify(HOSTILE, CONTEXT);

    expect(result).toEqual({
      ok: true,
      category: "reservas",
      confidence: 0.823,
      reason: "Quiere cambiar las fechas de su reserva.",
      modelId: "anthropic/respondio",
      promptVersion: PROMPT_VERSION,
      attempts: 1,
      latencyMs: 40,
      usage: { inputTokens: 5, outputTokens: 9 },
    });
  });

  it("AT-43 sin id de modelo en la respuesta usa el configurado, y el id llega a AI SDK sin cambios", async () => {
    let received: unknown;
    const fakeGenerate = (async (options: { model: unknown }) => {
      received = options.model;
      return {
        output: {
          motivo: "El cliente pide cambiar una reserva.",
          categoria: "reservas",
          confianza: 0.9,
        },
        finishReason: "stop",
        response: {},
        usage: {},
        warnings: undefined,
      };
    }) as unknown as typeof generateText;
    const classifier = createLiveClassifier(
      { model: "openai/gpt-prueba", reasoning: "low" },
      { generate: fakeGenerate },
    );

    const result = await classifier.classify(HOSTILE, CONTEXT);

    expect(received).toBe("openai/gpt-prueba");
    expect(result).toMatchObject({
      ok: true,
      modelId: "openai/gpt-prueba",
      usage: { inputTokens: null, outputTokens: null },
    });
  });

  it("AT-06 avisos del SDK: onWarnings recibe los tipos y el contexto; sin avisos no se llama", async () => {
    const calls: Array<[string[], unknown]> = [];
    const onWarnings = (types: string[], context: unknown) =>
      calls.push([types, context]);

    await createLiveClassifier(
      {
        model: mockModel({
          warnings: [{ type: "other", message: "aviso" }],
        }),
        reasoning: "low",
      },
      { onWarnings },
    ).classify(HOSTILE, CONTEXT);
    await createLiveClassifier(
      { model: mockModel(), reasoning: "low" },
      { onWarnings },
    ).classify(HOSTILE, CONTEXT);

    expect(calls).toEqual([[["other"], CONTEXT]]);
  });
});
