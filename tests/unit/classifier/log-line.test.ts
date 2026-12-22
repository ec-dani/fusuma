import { describe, expect, it, vi } from "vitest";
import {
  createAttemptLogger,
  createWarningLogger,
} from "../../../src/server/classifier/log";
import { CONTEXT, failure, success } from "./retry-helpers";

const CONFIG = { modelId: "cfg/modelo", promptVersion: "clasificador-v1" };

function collect() {
  const lines: string[] = [];
  return { lines, sink: (line: string) => void lines.push(line) };
}

describe("Log de cada intento", () => {
  it("TP-05 un éxito es una línea JSON con exactamente las claves previstas", () => {
    const { lines, sink } = collect();

    createAttemptLogger(
      CONFIG,
      sink,
    )({
      attempt: 1,
      context: CONTEXT,
      result: success({ modelId: "resp/modelo", latencyMs: 42 }),
    });

    expect(lines).toHaveLength(1);
    const line = JSON.parse(lines[0] ?? "");
    expect(Object.keys(line).sort()).toEqual(
      [
        "attempt",
        "errorCode",
        "event",
        "inputTokens",
        "latencyMs",
        "modelId",
        "outputTokens",
        "promptVersion",
        "result",
        "ticketId",
      ].sort(),
    );
    expect(line).toEqual({
      event: "classifier.call",
      ticketId: "t-1",
      modelId: "resp/modelo",
      promptVersion: "clasificador-v1",
      attempt: 1,
      latencyMs: 42,
      inputTokens: 1,
      outputTokens: 1,
      result: "ok",
      errorCode: null,
    });
  });

  it("TP-05 un fallo lleva el código y el modelo configurado", () => {
    const { lines, sink } = collect();

    createAttemptLogger(
      CONFIG,
      sink,
    )({
      attempt: 2,
      context: CONTEXT,
      result: failure("rate_limited", { latencyMs: 7 }),
    });

    expect(JSON.parse(lines[0] ?? "")).toMatchObject({
      modelId: "cfg/modelo",
      attempt: 2,
      latencyMs: 7,
      inputTokens: null,
      outputTokens: null,
      result: "error",
      errorCode: "rate_limited",
    });
  });

  it("TP-05 la línea de avisos lleva ticketId, modelId y los tipos, sin más campos", () => {
    const { lines, sink } = collect();

    createWarningLogger({ modelId: "cfg/modelo" }, sink)(
      ["unsupported", "other"],
      CONTEXT,
    );

    expect(JSON.parse(lines[0] ?? "")).toEqual({
      event: "classifier.warning",
      ticketId: "t-1",
      modelId: "cfg/modelo",
      types: ["unsupported", "other"],
    });
  });

  it("TP-05 un destino que lanza no propaga la excepción", () => {
    const sink = () => {
      throw new Error("disco lleno");
    };

    expect(() =>
      createAttemptLogger(
        CONFIG,
        sink,
      )({
        attempt: 1,
        context: CONTEXT,
        result: success(),
      }),
    ).not.toThrow();
    expect(() =>
      createWarningLogger({ modelId: "m" }, sink)(["x"], CONTEXT),
    ).not.toThrow();
  });

  it("TP-05 sin destino escribe la línea con console.info", () => {
    const spy = vi.spyOn(console, "info").mockImplementation(() => {});

    createAttemptLogger(CONFIG)({
      attempt: 1,
      context: CONTEXT,
      result: success(),
    });

    expect(spy).toHaveBeenCalledTimes(1);
    expect(JSON.parse(String(spy.mock.calls[0]?.[0]))).toMatchObject({
      event: "classifier.call",
    });
    spy.mockRestore();
  });
});
