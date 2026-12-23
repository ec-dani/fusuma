import {
  AISDKError,
  APICallError,
  LoadAPIKeyError,
  NoSuchModelError,
} from "ai";
import { describe, expect, it } from "vitest";
import type { ClassifierErrorCode } from "../../../src/server/classifier/contract";
import { createLiveClassifier } from "../../../src/server/classifier/live";
import { mockModel, throwingModel } from "./live-helpers";

const INPUT = { subject: "Asunto", body: "Cuerpo" };
const CONTEXT = { ticketId: "t-1" };
const SECRET = "TEXTO-SECRETO-DEL-ERROR";

function classify(model: Parameters<typeof createLiveClassifier>[0]["model"]) {
  let clock = 0;
  return createLiveClassifier(
    { model, reasoning: "low" },
    { now: () => (clock += 10) },
  ).classify(INPUT, CONTEXT);
}

function apiError(
  statusCode: number | undefined,
  responseHeaders?: Record<string, string>,
  message: string = SECRET,
) {
  return new APICallError({
    message,
    url: "https://gateway.example/v1",
    requestBodyValues: {},
    statusCode,
    responseHeaders,
  });
}

function named(name: string, extra: Record<string, unknown> = {}) {
  return Object.assign(new Error(SECRET), { name }, extra);
}

describe("Intento real: la salida inválida o filtrada", () => {
  it("AT-09 texto que no es JSON o no cumple el esquema es invalid_output, con los tokens del error", async () => {
    for (const text of ["no es json " + SECRET, '{"motivo":"x"}']) {
      const result = await classify(
        mockModel({ text, inputTokens: 5, outputTokens: 9 }),
      );
      expect(result).toMatchObject({
        ok: false,
        error: "invalid_output",
        attempts: 1,
        retryAfterMs: null,
        usage: { inputTokens: 5, outputTokens: 9 },
      });
      expect(JSON.stringify(result)).not.toContain(SECRET);
    }
  });

  it("AT-09 finishReason length es invalid_output, también con el texto vacío", async () => {
    expect(
      await classify(mockModel({ text: "", finishReason: "length" })),
    ).toMatchObject({ ok: false, error: "invalid_output" });
    expect(
      await classify(mockModel({ text: "{", finishReason: "length" })),
    ).toMatchObject({ ok: false, error: "invalid_output" });
  });

  it("AT-09 finishReason content-filter es refused con texto vacío, no válido o válido", async () => {
    for (const text of ["", "no json", undefined]) {
      expect(
        await classify(mockModel({ text, finishReason: "content-filter" })),
      ).toMatchObject({ ok: false, error: "refused" });
    }
  });
});

describe("Intento real: errores del SDK y del Gateway", () => {
  const cases: Array<[string, unknown, ClassifierErrorCode]> = [
    ["TimeoutError", named("TimeoutError"), "timeout"],
    ["AbortError", named("AbortError"), "timeout"],
    ["GatewayTimeoutError", named("GatewayTimeoutError"), "timeout"],
    ["408", apiError(408), "timeout"],
    ["429", apiError(429), "rate_limited"],
    ["401", apiError(401), "config_error"],
    ["403", apiError(403), "config_error"],
    ["404", apiError(404), "config_error"],
    ["400", apiError(400), "config_error"],
    [
      "400 con el filtro de contenido del proveedor",
      apiError(400, undefined, `${SECRET} content management policy`),
      "refused",
    ],
    [
      "400 con el filtro en mayúsculas",
      apiError(400, undefined, `${SECRET} Content Management Policy`),
      "refused",
    ],
    [
      "400 con el filtro en el mensaje de la causa",
      named("GatewayError", {
        message: "otro texto",
        cause: apiError(400, undefined, `${SECRET} content management policy`),
      }),
      "refused",
    ],
    [
      "400 con el filtro en el mensaje propio y el estado en la causa",
      Object.assign(new Error(`${SECRET} content management policy`), {
        name: "GatewayError",
        cause: apiError(400),
      }),
      "refused",
    ],
    [
      "422 con el texto del filtro sigue siendo config_error",
      apiError(422, undefined, `${SECRET} content management policy`),
      "config_error",
    ],
    [
      "400 con otro mensaje sigue siendo config_error",
      apiError(400, undefined, `${SECRET} content_filter`),
      "config_error",
    ],
    [
      "400 sin mensaje sigue siendo config_error",
      apiError(400, undefined, ""),
      "config_error",
    ],
    [
      "400 con mensaje que no es texto sigue siendo config_error",
      named("GatewayError", { message: 42, statusCode: 400 }),
      "config_error",
    ],
    ["402", apiError(402), "config_error"],
    ["422", apiError(422), "config_error"],
    ["424", apiError(424), "config_error"],
    [
      "LoadAPIKeyError",
      new LoadAPIKeyError({ message: SECRET }),
      "config_error",
    ],
    [
      "NoSuchModelError",
      new NoSuchModelError({ modelId: "x/y", modelType: "languageModel" }),
      "config_error",
    ],
    [
      "GatewayAuthenticationError sin estado",
      named("GatewayAuthenticationError"),
      "config_error",
    ],
    [
      "GatewayError sin estado",
      new AISDKError({ name: "GatewayError", message: SECRET }),
      "config_error",
    ],
    [
      "estado en la causa",
      named("GatewayError", { cause: apiError(401) }),
      "config_error",
    ],
    [
      "GatewayError con causa 429",
      named("GatewayError", { cause: apiError(429) }),
      "rate_limited",
    ],
    [
      "GatewayError con causa 408",
      named("GatewayError", { cause: apiError(408) }),
      "timeout",
    ],
    [
      "GatewayError con causa 500",
      named("GatewayError", { cause: apiError(500) }),
      "provider_error",
    ],
    ["500", apiError(500), "provider_error"],
    ["503", apiError(503), "provider_error"],
    ["409", apiError(409), "provider_error"],
    ["error de red", apiError(undefined), "provider_error"],
    ["error desconocido", new Error(SECRET), "provider_error"],
    ["valor que no es un error", SECRET, "provider_error"],
  ];

  it.each(cases)(
    "AT-09 %s se traduce al código esperado",
    async (_name, error, code) => {
      const result = await classify(throwingModel(error));

      expect(result).toMatchObject({
        ok: false,
        error: code,
        attempts: 1,
        latencyMs: 10,
        usage: { inputTokens: null, outputTokens: null },
      });
    },
  );

  it("TP-05 ningún resultado copia el mensaje del error ni el texto del modelo", async () => {
    for (const [, error] of cases) {
      const result = await classify(throwingModel(error));
      expect(JSON.stringify(result)).not.toContain(SECRET);
    }
  });

  it("AT-09 la promesa nunca se rechaza", async () => {
    await expect(
      classify(throwingModel(new Error(SECRET))),
    ).resolves.toMatchObject({ ok: false });
  });
});

describe("Intento real: retry-after de un 429", () => {
  const retryAfter = (headers?: Record<string, string>, cause = false) =>
    classify(
      throwingModel(
        cause
          ? named("GatewayRateLimitError", {
              statusCode: 429,
              cause: apiError(429, headers),
            })
          : apiError(429, headers),
      ),
    );

  it("AT-09 lee retry-after-ms y, si falta, retry-after en segundos", async () => {
    expect(await retryAfter({ "retry-after-ms": "1500" })).toMatchObject({
      retryAfterMs: 1500,
    });
    expect(await retryAfter({ "retry-after": "2" })).toMatchObject({
      retryAfterMs: 2000,
    });
    expect(
      await retryAfter({ "retry-after-ms": "700", "retry-after": "9" }),
    ).toMatchObject({ retryAfterMs: 700 });
  });

  it("AT-09 lee las cabeceras de la causa en los errores del Gateway", async () => {
    expect(await retryAfter({ "retry-after": "3" }, true)).toMatchObject({
      error: "rate_limited",
      retryAfterMs: 3000,
    });
  });

  it("AT-09 una cabecera ausente, no numérica, infinita o negativa da null", async () => {
    const variants: Array<Record<string, string> | undefined> = [
      undefined,
      {},
      { "retry-after": "mañana" },
      { "retry-after": "Infinity" },
      { "retry-after": "-4" },
      { "retry-after-ms": "-1" },
    ];
    for (const headers of variants) {
      expect(await retryAfter(headers)).toMatchObject({
        error: "rate_limited",
        retryAfterMs: null,
      });
    }
  });
});
