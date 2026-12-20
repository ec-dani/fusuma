/**
 * Contrato del clasificador (C-06, AI_SPECIFICATION §1, §1.1 y §7).
 *
 * Sin AI SDK, sin Next y sin efectos: lo usan también los scripts.
 */

/** Lo único que llega al modelo: asunto y cuerpo (RF-07, A-27). */
export type ClassifierInput = {
  subject: string;
  body: string;
};

/**
 * Copia solo asunto y cuerpo, aunque reciba un ticket entero: el tipo no
 * impide pasar una variable con más campos, esta copia sí (RF-07).
 */
export function toClassifierInput(source: ClassifierInput): ClassifierInput {
  return { subject: source.subject, body: source.body };
}

/** Códigos cerrados de error (AI_SPECIFICATION §7), en el orden de la tabla. */
export const CLASSIFIER_ERROR_CODES = [
  "invalid_output",
  "timeout",
  "rate_limited",
  "provider_error",
  "refused",
  "config_error",
] as const;

export type ClassifierErrorCode = (typeof CLASSIFIER_ERROR_CODES)[number];

const NOT_RETRYABLE: readonly ClassifierErrorCode[] = ["refused", "config_error"];

/** ¿Se reintenta? Todos salvo `refused` y `config_error` (§7). */
export function isRetryableError(code: ClassifierErrorCode): boolean {
  return !NOT_RETRYABLE.includes(code);
}

/** ¿Detiene el lote? Solo `config_error`: las demás llamadas fallarían igual (§7). */
export function stopsBatch(code: ClassifierErrorCode): boolean {
  return code === "config_error";
}
