import { MockLanguageModelV4 } from "ai/test";

export const VALID_OUTPUT = {
  motivo: "El cliente pide cambiar las fechas de una reserva.",
  categoria: "reservas",
  confianza: 0.9,
};

type MockOptions = {
  text?: string;
  finishReason?: "stop" | "length" | "content-filter" | "error" | "other";
  modelId?: string;
  inputTokens?: number;
  outputTokens?: number;
  warnings?: Array<{ type: string; feature?: string; message?: string }>;
};

/** Modelo simulado que devuelve una respuesta de texto con la forma de AI SDK. */
export function mockModel(options: MockOptions = {}) {
  const text = options.text ?? JSON.stringify(VALID_OUTPUT);
  return new MockLanguageModelV4({
    modelId: options.modelId ?? "fake/mock",
    doGenerate: async () => ({
      content: text === "" ? [] : [{ type: "text" as const, text }],
      finishReason: {
        unified: options.finishReason ?? "stop",
        raw: undefined,
      },
      usage: {
        inputTokens: {
          total: options.inputTokens ?? 11,
          noCache: options.inputTokens ?? 11,
          cacheRead: undefined,
          cacheWrite: undefined,
        },
        outputTokens: {
          total: options.outputTokens ?? 22,
          text: options.outputTokens ?? 22,
          reasoning: undefined,
        },
      },
      warnings: options.warnings ?? [],
    }),
  });
}

/** Modelo simulado cuya llamada falla con el error dado. */
export function throwingModel(error: unknown, modelId = "fake/mock") {
  return new MockLanguageModelV4({
    modelId,
    doGenerate: async () => {
      throw error;
    },
  });
}
