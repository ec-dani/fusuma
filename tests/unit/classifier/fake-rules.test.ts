import { describe, expect, it } from "vitest";
import {
  createFakeClassifier,
  type FakeScenario,
} from "../../../src/server/classifier/fake";
import { CONTEXT } from "./retry-helpers";

const run = (
  scenario: FakeScenario,
  subject: string,
  ticketId: string | null = "t-1",
) =>
  createFakeClassifier(scenario).classify(
    { subject, body: "Cuerpo" },
    { ...CONTEXT, ticketId },
  );

describe("Clasificador falso: reglas y prioridad", () => {
  it("TP-23 gana por orden: id de ticket, asunto, marcador, default y defecto", async () => {
    const scenario: FakeScenario = {
      byTicketId: { "t-1": { category: "acceso" } },
      bySubject: { Asunto: { category: "facturacion" } },
      default: { category: "incidencias" },
    };

    expect(
      await run(scenario, "Asunto [fake:category=reservas]"),
    ).toMatchObject({ ok: true, category: "acceso" });
    expect(await run(scenario, "Asunto", "otro")).toMatchObject({
      category: "facturacion",
    });
    expect(
      await run(scenario, "Otro [fake:category=reservas]", "otro"),
    ).toMatchObject({ category: "reservas" });
    expect(await run(scenario, "Otro", "otro")).toMatchObject({
      category: "incidencias",
    });
    expect(await run({}, "Otro", null)).toMatchObject({
      ok: true,
      confidence: 0.95,
    });
  });

  it("TP-23 una regla de éxito lleva categoría y, opcionalmente, confianza y motivo; una de error, código y retry-after", async () => {
    const ok = await run(
      {
        default: {
          category: "acceso",
          confidence: 0.4,
          reason: "Motivo a medida para la prueba.",
        },
      },
      "x",
    );
    expect(ok).toMatchObject({
      ok: true,
      category: "acceso",
      confidence: 0.4,
      reason: "Motivo a medida para la prueba.",
    });

    const error = await run(
      { default: { error: "rate_limited", retryAfterMs: 1500 } },
      "x",
    );
    expect(error).toEqual({
      ok: false,
      error: "rate_limited",
      attempts: 1,
      latencyMs: 0,
      usage: { inputTokens: null, outputTokens: null },
      retryAfterMs: 1500,
    });
  });

  it("TP-23 el marcador del asunto fija categoría y confianza, o un error", async () => {
    expect(
      await run({}, "Hola [fake:category=acceso;confidence=0.62]"),
    ).toMatchObject({ ok: true, category: "acceso", confidence: 0.62 });
    expect(await run({}, "Hola [fake:error=invalid_output]")).toMatchObject({
      ok: false,
      error: "invalid_output",
      retryAfterMs: null,
    });
  });

  it.each([
    "[fake:color=rojo]",
    "[fake:category=cocina]",
    "[fake:category=acceso;confidence=1.5]",
    "[fake:error=explotar]",
    "[fake:category=acceso;error=timeout]",
    "[fake:category=acceso;confidence=]",
    "[fake:confidence=0.5]",
  ])("TP-23 el marcador inválido %s da config_error", async (marker) => {
    expect(await run({}, `Hola ${marker}`)).toMatchObject({
      ok: false,
      error: "config_error",
    });
  });

  it("TP-23 la confianza programada pasa por el esquema y se redondea a 3 decimales", async () => {
    expect(
      await run({ default: { category: "acceso", confidence: 0.8234 } }, "x"),
    ).toMatchObject({ ok: true, confidence: 0.823 });
  });

  it("TP-23 una regla con motivo o confianza inválidos da config_error", async () => {
    for (const rule of [
      { category: "acceso", reason: "corto" },
      { category: "acceso", confidence: 2 },
    ] as const) {
      expect(await run({ default: rule }, "x")).toMatchObject({
        ok: false,
        error: "config_error",
      });
    }
  });
});
