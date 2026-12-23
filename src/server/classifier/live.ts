import {
  generateText,
  LoadAPIKeyError,
  NoObjectGeneratedError,
  NoOutputGeneratedError,
  NoSuchModelError,
  Output,
  type LanguageModel,
} from "ai";
import type { ClassifierReasoning } from "../config/schema";
import type {
  ClassificationFailure,
  ClassificationResult,
  Classifier,
  ClassifyContext,
  TokenUsage,
} from "./contract";
import { buildUserMessage, PROMPT_VERSION, SYSTEM_PROMPT } from "./prompt";
import { PROVIDER_OPTIONS } from "./provider-options";
import { classifierOutputSchema, parseClassifierOutput } from "./schema";

/** Parámetros fijos de la llamada (AI_SPECIFICATION §3). */
export const MAX_OUTPUT_TOKENS = 2000;
export const CALL_TIMEOUT_MS = 30_000;

export type LiveConfig = {
  model: LanguageModel;
  reasoning: ClassifierReasoning;
};

export type LiveDeps = {
  generate?: typeof generateText;
  now?: () => number;
  onWarnings?: (types: string[], context: ClassifyContext) => void;
};

type ErrorLike = {
  name?: unknown;
  statusCode?: unknown;
  responseHeaders?: unknown;
  cause?: unknown;
};

const NO_USAGE: TokenUsage = { inputTokens: null, outputTokens: null };

function tokens(value: number | undefined): number | null {
  return value ?? null;
}

function failure(
  error: ClassificationFailure["error"],
  latencyMs: number,
  usage: TokenUsage = NO_USAGE,
  retryAfterMs: number | null = null,
): ClassificationFailure {
  return { ok: false, error, attempts: 1, latencyMs, usage, retryAfterMs };
}

function asErrorLike(value: unknown): ErrorLike {
  return typeof value === "object" && value !== null
    ? (value as ErrorLike)
    : {};
}

/** Estado HTTP del error o, si no lo tiene, de su causa. */
function statusOf(error: ErrorLike): number | undefined {
  const own = error.statusCode;
  if (typeof own === "number") return own;
  const cause = asErrorLike(error.cause).statusCode;
  return typeof cause === "number" ? cause : undefined;
}

/** Cabecera en minúsculas, del error o de su causa (errores del Gateway). */
function headerOf(error: ErrorLike, key: string): string | undefined {
  for (const holder of [error, asErrorLike(error.cause)]) {
    const headers = holder.responseHeaders;
    if (typeof headers === "object" && headers !== null) {
      const value = (headers as Record<string, unknown>)[key];
      if (typeof value === "string") return value;
    }
  }
  return undefined;
}

/** Texto que usa el proveedor (Azure) cuando su filtro de contenido rechaza el mensaje. */
const CONTENT_FILTER_TEXT = "content management policy";

/** El `message` del error o el de su causa nombra el filtro de contenido (solo en memoria). */
function mentionsContentFilter(error: ErrorLike): boolean {
  return [error, asErrorLike(error.cause)].some((holder) => {
    const message = (holder as { message?: unknown }).message;
    return (
      typeof message === "string" &&
      message.toLowerCase().includes(CONTENT_FILTER_TEXT)
    );
  });
}

function parseRetryAfterMs(error: ErrorLike): number | null {
  const millis = headerOf(error, "retry-after-ms");
  const seconds = headerOf(error, "retry-after");
  const value =
    millis !== undefined
      ? Number(millis)
      : seconds !== undefined
        ? Number(seconds) * 1000
        : Number.NaN;
  return Number.isFinite(value) && value >= 0 ? value : null;
}

/**
 * Traduce un error de AI SDK o del Gateway a un código del contrato
 * (AI_SPECIFICATION §7). Nunca copia el mensaje del error (RN-09, SEC-13).
 */
function translateError(
  error: unknown,
  latencyMs: number,
): ClassificationFailure {
  if (NoObjectGeneratedError.isInstance(error)) {
    return failure(
      error.finishReason === "content-filter" ? "refused" : "invalid_output",
      latencyMs,
      {
        inputTokens: tokens(error.usage?.inputTokens),
        outputTokens: tokens(error.usage?.outputTokens),
      },
    );
  }
  if (NoOutputGeneratedError.isInstance(error)) {
    return failure("invalid_output", latencyMs);
  }
  const like = asErrorLike(error);
  const name = like.name;
  const status = statusOf(like);
  if (
    LoadAPIKeyError.isInstance(error) ||
    NoSuchModelError.isInstance(error) ||
    (status === undefined &&
      (name === "GatewayAuthenticationError" || name === "GatewayError"))
  ) {
    return failure("config_error", latencyMs);
  }
  if (
    name === "TimeoutError" ||
    name === "AbortError" ||
    name === "GatewayTimeoutError" ||
    status === 408
  ) {
    return failure("timeout", latencyMs);
  }
  if (status === 429) {
    return failure(
      "rate_limited",
      latencyMs,
      NO_USAGE,
      parseRetryAfterMs(like),
    );
  }
  if (status === 400 && mentionsContentFilter(like)) {
    return failure("refused", latencyMs);
  }
  if (status !== undefined && status >= 400 && status < 500 && status !== 409) {
    return failure("config_error", latencyMs);
  }
  return failure("provider_error", latencyMs);
}

/** Un intento de clasificación sobre AI SDK; los reintentos son de `retry.ts`. */
export function createLiveClassifier(
  config: LiveConfig,
  deps: LiveDeps = {},
): Classifier {
  const generate = deps.generate ?? generateText;
  const now = deps.now ?? Date.now;
  return {
    async classify(input, context): Promise<ClassificationResult> {
      const startedAt = now();
      try {
        const result = await generate({
          model: config.model,
          system: SYSTEM_PROMPT,
          messages: [{ role: "user", content: buildUserMessage(input) }],
          output: Output.object({ schema: classifierOutputSchema }),
          reasoning: config.reasoning,
          maxOutputTokens: MAX_OUTPUT_TOKENS,
          timeout: CALL_TIMEOUT_MS,
          maxRetries: 0,
          providerOptions: PROVIDER_OPTIONS,
        });
        const latencyMs = now() - startedAt;
        const usage: TokenUsage = {
          inputTokens: tokens(result.usage?.inputTokens),
          outputTokens: tokens(result.usage?.outputTokens),
        };
        const warnings = result.warnings ?? [];
        if (warnings.length > 0) {
          deps.onWarnings?.(
            warnings.map((warning) => warning.type),
            context,
          );
        }
        // La finishReason va antes de leer `output`: una respuesta cortada o
        // filtrada con texto vacío haría lanzar NoOutputGeneratedError.
        if (result.finishReason === "content-filter") {
          return failure("refused", latencyMs, usage);
        }
        if (result.finishReason === "length") {
          return failure("invalid_output", latencyMs, usage);
        }
        const parsed = parseClassifierOutput(result.output);
        if (!parsed.ok) return failure("invalid_output", latencyMs, usage);
        const respondedModel = result.response?.modelId;
        return {
          ok: true,
          ...parsed.value,
          modelId:
            respondedModel !== undefined && respondedModel !== ""
              ? respondedModel
              : String(config.model),
          promptVersion: PROMPT_VERSION,
          attempts: 1,
          latencyMs,
          usage,
        };
      } catch (error) {
        return translateError(error, now() - startedAt);
      }
    },
  };
}
