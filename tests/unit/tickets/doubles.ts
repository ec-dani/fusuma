// Dobles del servicio de clasificación (T5-01): puerto de la base y clasificador a medida.
import { vi } from "vitest";
import type {
  ClassificationResult,
  Classifier,
  ClassifierInput,
  ClassifyContext,
} from "../../../src/server/classifier/contract";
import type { SystemRpc } from "../../../src/server/tickets/classify-tickets";

export function success(
  overrides: Partial<Extract<ClassificationResult, { ok: true }>> = {},
): ClassificationResult {
  return {
    ok: true,
    category: "facturacion",
    confidence: 0.9,
    reason: "El cliente pregunta por una factura.",
    modelId: "test/model",
    promptVersion: "v1",
    attempts: 1,
    latencyMs: 10,
    usage: { inputTokens: null, outputTokens: null },
    ...overrides,
  };
}

export function failure(
  error: Extract<ClassificationResult, { ok: false }>["error"],
  attempts = 3,
): ClassificationResult {
  return {
    ok: false,
    error,
    attempts,
    latencyMs: 10,
    usage: { inputTokens: null, outputTokens: null },
    retryAfterMs: null,
  };
}

export function ticket(id: string, extra: Record<string, unknown> = {}) {
  return {
    id,
    subject: `Asunto ${id}`,
    body: `Cuerpo ${id}`,
    from_email: "cliente@example.com",
    from_name: "Cliente",
    ...extra,
  };
}

export type RpcCall = [string, Record<string, unknown>];

export function fakeDb(
  respond: (
    name: string,
    args: Record<string, unknown>,
  ) => {
    data: unknown;
    error: { message: string; code?: string } | null;
  } = () => ({ data: true, error: null }),
) {
  const calls: RpcCall[] = [];
  const db: SystemRpc = {
    rpc: (name, args) => {
      calls.push([name, args]);
      return Promise.resolve(respond(name, args));
    },
  };
  return { db, calls };
}

export function classifierFrom(
  decide: (
    input: ClassifierInput,
    context: ClassifyContext,
  ) => ClassificationResult | Promise<ClassificationResult>,
) {
  const classify = vi.fn(
    async (input: ClassifierInput, context: ClassifyContext) =>
      decide(input, context),
  );
  const classifier: Classifier = { classify };
  return { classifier, classify };
}
