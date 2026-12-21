/**
 * Contrato del clasificador (C-06, AI_SPECIFICATION §1, §1.1 y §7).
 *
 * Sin AI SDK, sin Next y sin efectos: lo usan también los scripts.
 */
import type { CategoryCode } from "../../domain/categories";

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

const NOT_RETRYABLE: readonly ClassifierErrorCode[] = [
  "refused",
  "config_error",
];

/** ¿Se reintenta? Todos salvo `refused` y `config_error` (§7). */
export function isRetryableError(code: ClassifierErrorCode): boolean {
  return !NOT_RETRYABLE.includes(code);
}

/** ¿Detiene el lote? Solo `config_error`: las demás llamadas fallarían igual (§7). */
export function stopsBatch(code: ClassifierErrorCode): boolean {
  return code === "config_error";
}

/** Tokens sumados de todos los intentos; `null` si algún intento no informó del recuento. */
export type TokenUsage = {
  inputTokens: number | null;
  outputTokens: number | null;
};

/** Solo para el log de cada llamada (§10): nunca llega al modelo. */
export type ClassifyContext = {
  ticketId: string | null;
};

export type ClassificationSuccess = {
  ok: true;
  category: CategoryCode;
  /** De 0 a 1, ya normalizada (AI_SPECIFICATION §4). */
  confidence: number;
  /** De 10 a 300 caracteres, ya recortada. */
  reason: string;
  /** El modelo que respondió. */
  modelId: string;
  promptVersion: string;
  /** Llamadas al modelo, al menos 1. */
  attempts: number;
  /** Tiempo total, esperas entre intentos incluidas. */
  latencyMs: number;
  usage: TokenUsage;
};

export type ClassificationFailure = {
  ok: false;
  error: ClassifierErrorCode;
  attempts: number;
  latencyMs: number;
  usage: TokenUsage;
  /** Espera pedida por el servidor, sin acotar; solo con `rate_limited` y si la trae. */
  retryAfterMs: number | null;
};

export type ClassificationResult =
  ClassificationSuccess | ClassificationFailure;

export function isClassificationSuccess(
  result: ClassificationResult,
): result is ClassificationSuccess {
  return result.ok;
}

/** Nunca rechaza la promesa: todo fallo es un resultado de error. */
export type Classifier = {
  classify(
    input: ClassifierInput,
    context: ClassifyContext,
  ): Promise<ClassificationResult>;
};

/**
 * Mensaje breve fijo de cada código (columna «Mensaje breve» de §7). Sin texto
 * libre: nunca lleva texto del modelo ni del SDK (RN-09, SEC-13).
 */
export const CLASSIFIER_ERROR_MESSAGES = {
  invalid_output: "La respuesta del modelo no cumple el esquema.",
  timeout: "El modelo no respondió a tiempo.",
  rate_limited: "Se superó el límite de peticiones al modelo.",
  provider_error: "Error del proveedor del modelo o de la red.",
  refused: "El modelo se negó a responder por sus filtros de seguridad.",
  config_error:
    "Error de configuración del clasificador: credenciales o modelo.",
} as const satisfies Record<ClassifierErrorCode, string>;
