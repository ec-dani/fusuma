import { describe, expect, it } from "vitest";
import {
  CLASSIFIER_ERROR_CODES,
  CLASSIFIER_ERROR_MESSAGES,
} from "../../../src/server/classifier/contract";

// Columna «Mensaje breve» de AI_SPECIFICATION §7.
const EXPECTED = {
  invalid_output: "La respuesta del modelo no cumple el esquema.",
  timeout: "El modelo no respondió a tiempo.",
  rate_limited: "Se superó el límite de peticiones al modelo.",
  provider_error: "Error del proveedor del modelo o de la red.",
  refused: "El modelo se negó a responder por sus filtros de seguridad.",
  config_error:
    "Error de configuración del clasificador: credenciales o modelo.",
} as const;

describe("Contrato del clasificador: mensajes breves (C-06, AI_SPECIFICATION §7)", () => {
  it("TP-22 cada código tiene el mensaje fijo de §7 y nada más", () => {
    expect(CLASSIFIER_ERROR_MESSAGES).toEqual(EXPECTED);
    expect(Object.keys(CLASSIFIER_ERROR_MESSAGES)).toEqual([
      ...CLASSIFIER_ERROR_CODES,
    ]);
  });

  it("TP-22 «código: mensaje» cabe en last_classification_error (500 caracteres)", () => {
    for (const code of CLASSIFIER_ERROR_CODES) {
      expect(
        `${code}: ${CLASSIFIER_ERROR_MESSAGES[code]}`.length,
      ).toBeLessThanOrEqual(500);
    }
  });
});
