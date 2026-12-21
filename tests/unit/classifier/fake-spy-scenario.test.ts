import { describe, expect, it } from "vitest";
import {
  FakeScenarioError,
  createFakeClassifier,
  parseFakeScenario,
} from "../../../src/server/classifier/fake";
import { CONTEXT, INPUT } from "./retry-helpers";

describe("Clasificador falso: espía, latencia y escenario", () => {
  it("TP-23 cuenta las llamadas con sus argumentos y reset() las vacía", async () => {
    const fake = createFakeClassifier();

    await fake.classify(INPUT, CONTEXT);
    await fake.classify({ subject: "Otro", body: "B" }, { ticketId: null });

    expect(fake.callCount).toBe(2);
    expect(fake.calls).toEqual([
      [INPUT, CONTEXT],
      [{ subject: "Otro", body: "B" }, { ticketId: null }],
    ]);
    fake.reset();
    expect(fake.callCount).toBe(0);
    expect(fake.calls).toEqual([]);
  });

  it("TP-23 la promesa nunca se rechaza, ni con un escenario roto", async () => {
    const fake = createFakeClassifier({
      default: { category: "nada" } as never,
    });

    await expect(fake.classify(INPUT, CONTEXT)).resolves.toMatchObject({
      ok: false,
      error: "config_error",
    });
  });

  it("TP-23 la latencia configurada se espera con la espera inyectada y se devuelve", async () => {
    const waits: number[] = [];
    const fake = createFakeClassifier(
      { latencyMs: 250 },
      {
        sleep: async (ms) => {
          waits.push(ms);
        },
      },
    );

    const result = await fake.classify(INPUT, CONTEXT);

    expect(waits).toEqual([250]);
    expect(result.latencyMs).toBe(250);
  });

  it("TP-23 parseFakeScenario devuelve la configuración de un texto válido", () => {
    const scenario = parseFakeScenario(
      JSON.stringify({
        default: { category: "reservas" },
        bySubject: { Hola: { error: "timeout" } },
        byTicketId: { "t-1": { category: "acceso", confidence: 0.5 } },
        latencyMs: 10,
      }),
    );

    expect(scenario).toEqual({
      default: { category: "reservas" },
      bySubject: { Hola: { error: "timeout" } },
      byTicketId: { "t-1": { category: "acceso", confidence: 0.5 } },
      latencyMs: 10,
    });
  });

  it.each([
    ["no es JSON", "{ esto no es json SECRETO"],
    ["una clave desconocida", '{"otra": 1}'],
    ["una categoría inexistente", '{"default": {"category": "cocina"}}'],
    ["un error inexistente", '{"default": {"error": "explotar"}}'],
    ["una latencia negativa", '{"latencyMs": -1}'],
  ])(
    "TP-23 parseFakeScenario rechaza %s sin copiar el texto",
    (_name, text) => {
      let thrown: unknown;
      try {
        parseFakeScenario(text);
      } catch (error) {
        thrown = error;
      }

      expect(thrown).toBeInstanceOf(FakeScenarioError);
      const message = (thrown as FakeScenarioError).message;
      expect(message).not.toContain("SECRETO");
      expect(message).not.toContain("cocina");
      expect(message).not.toContain("explotar");
    },
  );

  it("TP-23 el error de escenario nombra el campo", () => {
    expect(() => parseFakeScenario('{"latencyMs": -1}')).toThrow(/latencyMs/);
    expect(() =>
      parseFakeScenario('{"default": {"category": "cocina"}}'),
    ).toThrow(/default/);
  });
});
