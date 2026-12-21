import { describe, expect, expectTypeOf, it } from "vitest";
import {
  toClassifierInput,
  type ClassifierInput,
} from "../../../src/server/classifier/contract";

describe("Contrato del clasificador: entrada (C-06, RF-07)", () => {
  it("TP-22 copia solo asunto y cuerpo de un ticket con más campos", () => {
    const ticket = {
      id: "7d1c0b1e-0000-4000-8000-000000000001",
      externalId: "MAIL-001",
      subject: "Asunto de prueba",
      body: "Cuerpo de prueba",
      fromName: "Remitente Sintético",
      fromEmail: "remitente@example.test",
      receivedAt: "2026-12-01T10:00:00Z",
    };

    const input = toClassifierInput(ticket);

    expect(Object.keys(input).sort()).toEqual(["body", "subject"]);
    expect(input).toEqual({
      subject: "Asunto de prueba",
      body: "Cuerpo de prueba",
    });
  });

  it("TP-22 el tipo de entrada rechaza remitente, fecha, id y la falta del cuerpo", () => {
    expectTypeOf<ClassifierInput>().toEqualTypeOf<{
      subject: string;
      body: string;
    }>();

    const withSender: ClassifierInput = {
      subject: "a",
      body: "b",
      // @ts-expect-error el remitente no es parte de la entrada
      fromEmail: "x@example.test",
    };
    const withDate: ClassifierInput = {
      subject: "a",
      body: "b",
      // @ts-expect-error la fecha no es parte de la entrada
      receivedAt: "2026-12-01",
    };
    // @ts-expect-error el id no es parte de la entrada
    const withId: ClassifierInput = { subject: "a", body: "b", id: "1" };
    // @ts-expect-error el cuerpo es obligatorio
    const withoutBody: ClassifierInput = { subject: "a" };

    expect([withSender, withDate, withId, withoutBody]).toHaveLength(4);
  });
});
