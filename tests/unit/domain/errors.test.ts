import { describe, expect, it } from "vitest";
import {
  DOMAIN_ERROR_CODES,
  GENERIC_ERROR_MESSAGE,
  domainErrorMessage,
  isDomainErrorCode,
} from "@/domain/errors";

// Códigos de DATA_MODEL §5.1; mensajes de la DA-1 y DA-2 de T3-01.
const EXPECTED_MESSAGES = {
  forbidden: "No tienes permiso para hacer esta acción.",
  ticket_not_found: "No se ha encontrado el ticket.",
  ticket_not_classified: "El ticket aún no está clasificado.",
  resolved_action_required:
    "El ticket está resuelto: elige si se mantiene resuelto o se reabre.",
  resolved_action_not_allowed:
    "Solo se puede elegir mantener o reabrir en un ticket resuelto.",
  ticket_already_classified: "El ticket ya está clasificado.",
  not_llm_classified:
    "Solo se puede confirmar una categoría propuesta por el modelo.",
  invalid_input: "Revisa los datos introducidos.",
} as const;

describe("Catálogo de errores (DATA_MODEL §5.1, SEC-14)", () => {
  it("TP-11 los códigos son exactamente los ocho de DATA_MODEL §5.1", () => {
    expect([...DOMAIN_ERROR_CODES].sort()).toEqual(
      Object.keys(EXPECTED_MESSAGES).sort(),
    );
  });

  it("TP-11 cada código tiene su mensaje en español", () => {
    for (const [code, message] of Object.entries(EXPECTED_MESSAGES)) {
      expect(domainErrorMessage(code)).toBe(message);
    }
  });

  it("TP-11 ningún mensaje contiene el código ni menciona permisos al no encontrar el ticket", () => {
    for (const code of DOMAIN_ERROR_CODES) {
      expect(domainErrorMessage(code)).not.toContain(code);
    }
    expect(domainErrorMessage("ticket_not_found")).not.toMatch(/permiso/i);
  });

  it("TP-11 un código desconocido da el mensaje genérico sin detalle", () => {
    expect(GENERIC_ERROR_MESSAGE).toBe(
      "No se ha podido completar la acción. Inténtalo de nuevo.",
    );
    for (const code of ["XX000", "", "__proto__", "toString", "constructor"]) {
      expect(domainErrorMessage(code)).toBe(GENERIC_ERROR_MESSAGE);
    }
  });

  it("TP-11 la guarda acepta los ocho códigos y rechaza el resto", () => {
    for (const code of DOMAIN_ERROR_CODES) {
      expect(isDomainErrorCode(code)).toBe(true);
    }
    for (const code of ["XX000", "", "__proto__", "toString", "FORBIDDEN"]) {
      expect(isDomainErrorCode(code)).toBe(false);
    }
  });
});
