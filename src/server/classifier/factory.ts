import type { ClassifierConfig } from "../config/schema";
import type { Classifier } from "./contract";
import { createFakeClassifier } from "./fake";
import { createLiveClassifier, type LiveConfig, type LiveDeps } from "./live";
import { createAttemptLogger, createWarningLogger, type LogSink } from "./log";
import { isValidPerMinute, withPacing } from "./pacing";
import { PROMPT_VERSION } from "./prompt";
import { withRetries } from "./retry";

/** Dependencias de pruebas: en producción se usan los valores por defecto. */
export type ClassifierFactoryDeps = {
  model?: LiveConfig["model"];
  generate?: LiveDeps["generate"];
  sleep?: (ms: number) => Promise<void>;
  random?: () => number;
  now?: () => number;
  sink?: LogSink;
  /** Ritmo opcional (CHG-014): solo lo pasan los scripts; el modo fake lo ignora. */
  perMinute?: number;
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
  if (deps.perMinute !== undefined && !isValidPerMinute(deps.perMinute)) {
    throw new RangeError("perMinute debe ser un entero de 1 a 60.");
  }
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
  const paced =
    deps.perMinute === undefined
      ? live
      : withPacing(live, { perMinute: deps.perMinute, sleep, now });
  return withRetries(paced, {
    sleep,
    random: deps.random ?? Math.random,
    now,
    onAttempt: createAttemptLogger(
      { modelId: config.model, promptVersion: PROMPT_VERSION },
      deps.sink,
    ),
  });
}
