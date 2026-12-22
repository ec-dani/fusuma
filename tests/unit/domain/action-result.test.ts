import { describe, expect, it } from "vitest";

import { fail, fromRpcError, succeed } from "@/domain/action-result";
import {
  DOMAIN_ERROR_CODES,
  GENERIC_ERROR_MESSAGE,
  domainErrorMessage,
} from "@/domain/errors";

// Resultado común de las acciones de usuario (C-09, ARCHITECTURE §5.5): el fallo tiene la misma
// forma que el de las acciones de ingesta, `{ ok: false, error, message }`.
describe("ActionResult", () => {
  it("AT-33 un error con código del catálogo da ese código y su mensaje", () => {
    for (const code of DOMAIN_ERROR_CODES) {
      expect(fromRpcError({ message: code, code: "P0001" })).toEqual({
        ok: false,
        error: code,
        message: domainErrorMessage(code),
      });
    }
  });

  it("AT-33 un código desconocido o un mensaje crudo da error internal_error y el mensaje genérico sin copiar el texto original", () => {
    const raw = 'duplicate key value violates unique constraint "tickets_pkey"';
    for (const message of [raw, "otro_codigo", "", "__proto__", "toString"]) {
      const result = fromRpcError({ message });
      expect(result).toEqual({
        ok: false,
        error: "internal_error",
        message: GENERIC_ERROR_MESSAGE,
      });
      expect(JSON.stringify(result)).not.toContain("tickets_pkey");
    }
  });

  it("TP-10 el éxito y el fallo con errores por campo tienen la forma de ActionResult", () => {
    expect(succeed({ ticketId: "a" })).toEqual({
      ok: true,
      data: { ticketId: "a" },
    });
    expect(succeed(false)).toEqual({ ok: true, data: false });

    const failure = fail("invalid_input", { subject: ["Obligatorio"] });
    expect(failure).toEqual({
      ok: false,
      error: "invalid_input",
      message: domainErrorMessage("invalid_input"),
      fieldErrors: { subject: ["Obligatorio"] },
    });
    // Sin errores por campo, la clave no aparece.
    expect(Object.keys(fail("forbidden"))).toEqual(["ok", "error", "message"]);
    expect(fail("internal_error")).toMatchObject({
      error: "internal_error",
      message: GENERIC_ERROR_MESSAGE,
    });
  });
});
