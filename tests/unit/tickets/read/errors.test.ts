import { describe, expect, it } from "vitest";
import { ReadError, unwrap } from "../../../../src/server/tickets/read/errors";

const SECRET = "ASUNTO-SECRETO-DEL-CORREO";

describe("ReadError y unwrap", () => {
  it("AT-24 un error de la base se traduce a un error genérico sin copiar su mensaje", () => {
    let caught: unknown;
    try {
      unwrap({ data: null, error: { message: SECRET, code: "42501" } });
    } catch (error) {
      caught = error;
    }

    expect(caught).toBeInstanceOf(ReadError);
    const error = caught as ReadError;
    expect(error.code).toBe("read_failed");
    expect(error.message).not.toContain(SECRET);
    expect(error.message).toBe(
      "No se ha podido completar la acción. Inténtalo de nuevo.",
    );
    expect(JSON.stringify(error)).not.toContain(SECRET);
  });

  it("AT-24 sin error devuelve los datos", () => {
    expect(unwrap({ data: [1, 2], error: null })).toEqual([1, 2]);
  });

  it("AT-24 un error sin datos ni error de la base también es un error de lectura", () => {
    expect(() => unwrap({ data: null, error: null })).toThrow(ReadError);
  });

  it("AT-24 invalid_input lleva el mensaje del catálogo de errores", () => {
    const error = new ReadError("invalid_input");

    expect(error.code).toBe("invalid_input");
    expect(error.message).toBe("Revisa los datos introducidos.");
  });
});
