import { generateText, Output, type LanguageModel } from "ai";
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

function tokens(value: number | undefined): number | null {
  return value ?? null;
}

function failure(
  error: ClassificationFailure["error"],
  latencyMs: number,
  usage: TokenUsage,
): ClassificationFailure {
  return {
    ok: false,
    error,
    attempts: 1,
    latencyMs,
    usage,
    retryAfterMs: null,
  };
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
    },
  };
}
