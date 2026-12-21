import type { generateText, LanguageModel } from "ai";
import type { ClassifierConfig } from "../config/schema";
import type { Classifier } from "./contract";
import { createFakeClassifier } from "./fake";
import { createLiveClassifier } from "./live";
import { createAttemptLogger, createWarningLogger, type LogSink } from "./log";
import { PROMPT_VERSION } from "./prompt";
import { withRetries } from "./retry";

/** Dependencias de pruebas: en producción se usan los valores por defecto. */
export type ClassifierFactoryDeps = {
  model?: LanguageModel;
  generate?: typeof generateText;
  sleep?: (ms: number) => Promise<void>;
  random?: () => number;
  now?: () => number;
  sink?: LogSink;
};

const realSleep = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * Elige el clasificador según la configuración. El falso no reintenta ni
 * escribe log; el real compone intento, reintentos y log (AI_SPECIFICATION §10).
 */
export function createClassifier(
  config: ClassifierConfig,
  deps: ClassifierFactoryDeps = {},
): Classifier {
  const sleep = deps.sleep ?? realSleep;
  if (config.mode === "fake") {
    return createFakeClassifier({}, { sleep });
  }
  const now = deps.now ?? Date.now;
  const live = createLiveClassifier(
    { model: deps.model ?? config.model, reasoning: config.reasoning },
    {
      generate: deps.generate,
      now,
      onWarnings: createWarningLogger({ modelId: config.model }, deps.sink),
    },
  );
  return withRetries(live, {
    sleep,
    random: deps.random ?? Math.random,
    now,
    onAttempt: createAttemptLogger(
      { modelId: config.model, promptVersion: PROMPT_VERSION },
      deps.sink,
    ),
  });
}
