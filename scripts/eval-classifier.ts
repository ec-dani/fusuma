// `npm run eval:classifier -- --set synthetic|pool` (T4-10, AI_SPECIFICATION §9).
// Ejecuta el clasificador real contra el conjunto sintético o el pool y escribe el informe en stdout.
// Cuesta dinero y usa la credencial del Gateway: lo lanza Dani, nunca CI (SEC-17).
// Usa solo módulos puros (sin `server-only`) y el clasificador por su interfaz.
import { pathToFileURL } from "node:url";
import type { Classifier } from "../src/server/classifier/contract";
import {
  evaluatePoolCriterion,
  evaluateSyntheticCriterion,
} from "../src/server/classifier/eval/criteria";
import {
  EvalDataError,
  loadPoolCases,
  loadSyntheticCases,
} from "../src/server/classifier/eval/datasets";
import { computeMetrics } from "../src/server/classifier/eval/metrics";
import { renderReport } from "../src/server/classifier/eval/report";
import {
  createLogCollector,
  runEvaluation,
} from "../src/server/classifier/eval/runner";
import { createClassifier } from "../src/server/classifier/factory";
import type { LogSink } from "../src/server/classifier/log";
import { parseRatePerMinute } from "../src/server/classifier/pacing";
import { PROMPT_VERSION } from "../src/server/classifier/prompt";
import {
  ConfigError,
  type ClassifierConfig,
  type Env,
  parseClassifierConfig,
} from "../src/server/config/schema";

const USAGE =
  "Uso: npm run eval:classifier -- --set synthetic|pool [--price-in <USD por millón>] [--price-out <USD por millón>]";

type Dependencies = {
  createClassifier: (
    config: ClassifierConfig,
    deps: { sink: LogSink; perMinute?: number },
  ) => Classifier;
  stdout: (text: string) => void;
  stderr: (text: string) => void;
};

const defaults: Dependencies = {
  createClassifier: (config, deps) => createClassifier(config, deps),
  stdout: (text) => void process.stdout.write(text),
  stderr: (text) => void process.stderr.write(text),
};

type Args = {
  set: "synthetic" | "pool";
  priceInPerMillion?: number;
  priceOutPerMillion?: number;
};

function price(value: string | undefined): number | null {
  if (value === undefined || !/^\d+(\.\d+)?$/.test(value)) return null;
  return Number(value);
}

/** Devuelve los argumentos o el motivo por el que no valen. */
function parseArgs(argv: readonly string[]): Args | string {
  let set: string | undefined;
  let priceIn: number | undefined;
  let priceOut: number | undefined;
  for (let index = 0; index < argv.length; index += 2) {
    const flag = argv[index];
    const value = argv[index + 1];
    if (flag === "--set") {
      set = value;
    } else if (flag === "--price-in" || flag === "--price-out") {
      const parsed = price(value);
      if (parsed === null) return `${flag} debe ser un número positivo`;
      if (flag === "--price-in") priceIn = parsed;
      else priceOut = parsed;
    } else {
      return `argumento desconocido: ${flag}`;
    }
  }
  if (set !== "synthetic" && set !== "pool") {
    return "--set es obligatorio y debe ser synthetic o pool";
  }
  return { set, priceInPerMillion: priceIn, priceOutPerMillion: priceOut };
}

/** Devuelve el código de salida: 0 criterio cumplido, 1 no cumplido o interrumpida, 2 uso o configuración inválidos. */
export async function main(
  argv: readonly string[],
  env: Env,
  deps: Dependencies = defaults,
): Promise<number> {
  const args = parseArgs(argv);
  if (typeof args === "string") {
    deps.stderr(`${args}\n${USAGE}\n`);
    return 2;
  }

  let config: ClassifierConfig;
  try {
    config = parseClassifierConfig(env);
  } catch (error) {
    if (!(error instanceof ConfigError)) throw error;
    deps.stderr(`${error.message}\n${USAGE}\n`);
    return 2;
  }
  if (config.mode !== "live" || config.model === null) {
    deps.stderr(
      `CLASSIFIER_MODE debe ser live: evaluar el clasificador falso no mide el modelo.\n${USAGE}\n`,
    );
    return 2;
  }

  let perMinute: number | undefined;
  try {
    perMinute = parseRatePerMinute(env.CLASSIFIER_RATE_PER_MINUTE);
  } catch {
    deps.stderr(
      `CLASSIFIER_RATE_PER_MINUTE no es válida: debe ser un entero de 1 a 60.\n${USAGE}\n`,
    );
    return 2;
  }

  let cases;
  try {
    cases = args.set === "synthetic" ? loadSyntheticCases() : loadPoolCases();
  } catch (error) {
    if (!(error instanceof EvalDataError)) throw error;
    deps.stderr(`${error.message}\n`);
    return 2;
  }

  const collector = createLogCollector((line) => deps.stderr(`${line}\n`));
  const classifier = deps.createClassifier(config, {
    sink: collector.sink,
    perMinute,
  });
  const run = await runEvaluation(cases, classifier);
  const metrics = computeMetrics(run.outcomes, {
    lowConfidenceThreshold: config.lowConfidenceThreshold,
    priceInPerMillion: args.priceInPerMillion,
    priceOutPerMillion: args.priceOutPerMillion,
  });
  const common = {
    modelId: config.model,
    promptVersion: PROMPT_VERSION,
    lowConfidenceThreshold: config.lowConfidenceThreshold,
    metrics,
    warnings: collector.warningCounts(),
    interrupted: run.interrupted,
    unclassified: run.unclassified,
  };
  const report =
    args.set === "synthetic"
      ? {
          ...common,
          set: "synthetic" as const,
          criterion: evaluateSyntheticCriterion(run.outcomes, cases.length),
        }
      : {
          ...common,
          set: "pool" as const,
          criterion: evaluatePoolCriterion(run.outcomes, cases.length),
        };
  deps.stdout(renderReport(report));
  return report.criterion.met ? 0 : 1;
}

/** Un error inesperado no imprime su mensaje: podría traer texto del proveedor (SEC-13). */
export function fatalMessage(error: unknown): string {
  const name = error instanceof Error ? error.name : typeof error;
  return `Error inesperado (${name}).`;
}

const entry = process.argv[1];
if (entry && import.meta.url === pathToFileURL(entry).href) {
  main(process.argv.slice(2), process.env).then(
    (code) => {
      process.exitCode = code;
    },
    (error: unknown) => {
      console.error(fatalMessage(error));
      process.exitCode = 2;
    },
  );
}
