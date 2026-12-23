// `npm run import:emails` (T5-03, RF-02, AT-04): importa el pool de correos y clasifica los pendientes.
// Ejecuta exactamente el mismo servicio que la acción del administrador (`importEmails`, T5-02),
// pero con su propio cliente de sistema y su propio clasificador. Usa la clave secreta del entorno
// (AD-05): nunca la imprime, y dice contra qué proyecto escribe. Sin `server-only` ni `next/*`.
// Códigos de salida: 0 importado, 1 corte por `config_error`, 2 uso, entorno o error del servicio, o
// clasificador `fake` contra una base que no es local (T5-06: sin forma de saltarlo).
import { createClient } from "@supabase/supabase-js";
import { pathToFileURL } from "node:url";
import type { Classifier } from "../src/server/classifier/contract";
import { createClassifier } from "../src/server/classifier/factory";
import type { LogSink } from "../src/server/classifier/log";
import { parseRatePerMinute } from "../src/server/classifier/pacing";
import { isLocalSupabaseUrl } from "../src/server/config/local-target";
import {
  ConfigError,
  type ClassifierConfig,
  type Env,
  parseAppConfig,
} from "../src/server/config/schema";
import { loadEmailPool } from "../src/server/tickets/email-pool";
import {
  type ImportDb,
  type ImportDeps,
  type ImportReport,
  type ImportResult,
  importEmails,
} from "../src/server/tickets/import-emails";
import { createImportDb } from "../src/server/tickets/system-tickets";

const GENERIC_FAILURE =
  "No se ha podido completar la importación. Revisa el entorno y la base local e inténtalo de nuevo.";

type Dependencies = {
  createDb: (target: { url: string; secretKey: string }) => ImportDb;
  createClassifier: (
    config: ClassifierConfig,
    deps: { sink: LogSink; perMinute?: number },
  ) => Classifier;
  run: (deps: ImportDeps, emails: unknown) => Promise<ImportResult>;
  loadPool: () => unknown;
  stdout: (text: string) => void;
  stderr: (text: string) => void;
};

export const defaultDependencies: Dependencies = {
  createDb: ({ url, secretKey }) =>
    createImportDb(
      createClient(url, secretKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      }),
    ),
  createClassifier: (config, deps) => createClassifier(config, deps),
  run: importEmails,
  loadPool: loadEmailPool,
  stdout: (text) => void process.stdout.write(text),
  stderr: (text) => void process.stderr.write(text),
};

/** Solo recuentos y duración: nada del contenido de los correos (SEC-13). */
function renderReport(report: ImportReport): string {
  return [
    `Correos leídos: ${report.read}`,
    `Tickets creados: ${report.created}`,
    `Ya existían: ${report.skipped}`,
    `Clasificados: ${report.classified}`,
    `Fallidos: ${report.failed}`,
    `Ya clasificados: ${report.alreadyClassified}`,
    `Sin guardar: ${report.notSaved}`,
    `Sin intentar: ${report.notAttempted}`,
    `Corte: ${report.stoppedBy ?? "ninguno"}`,
    `Duración: ${report.durationMs} ms`,
    "",
  ].join("\n");
}

export async function main(
  argv: readonly string[],
  env: Env,
  deps: Dependencies = defaultDependencies,
): Promise<number> {
  if (argv.length > 0) {
    deps.stderr(
      `El script no admite argumentos.\nUso: npm run import:emails\n`,
    );
    return 2;
  }

  let config;
  try {
    config = parseAppConfig(env);
  } catch (error) {
    if (!(error instanceof ConfigError)) throw error;
    // Solo los nombres de las variables: ningún valor, ni siquiera en el motivo.
    deps.stderr(
      `Configuración no válida. Revisa: ${error.variables.join(", ")}.\n`,
    );
    return 2;
  }

  // T5-06 (DM-11): el clasificador falso nunca escribe en una base que no sea local. Sin valores.
  if (
    config.classifier.mode === "fake" &&
    !isLocalSupabaseUrl(config.supabase.url)
  ) {
    deps.stderr(
      "Importación rechazada: el clasificador falso solo se admite con una base local. Revisa CLASSIFIER_MODE y NEXT_PUBLIC_SUPABASE_URL.\n",
    );
    return 2;
  }

  let perMinute: number | undefined;
  try {
    perMinute = parseRatePerMinute(env.CLASSIFIER_RATE_PER_MINUTE);
  } catch {
    deps.stderr(
      "Configuración no válida. Revisa: CLASSIFIER_RATE_PER_MINUTE.\n",
    );
    return 2;
  }

  // Antes de escribir nada: solo el origen, sin usuario, clave ni ruta de la URL.
  deps.stdout(`Destino: ${new URL(config.supabase.url).origin}\n`);
  try {
    const result = await deps.run(
      {
        db: deps.createDb({
          url: config.supabase.url,
          secretKey: config.supabase.secretKey,
        }),
        classifier: deps.createClassifier(config.classifier, {
          sink: (line) => deps.stderr(`${line}\n`),
          perMinute,
        }),
        concurrency: config.classifier.concurrency,
      },
      deps.loadPool(),
    );
    if (!result.ok) {
      deps.stderr(`${GENERIC_FAILURE}\n`);
      return 2;
    }
    deps.stdout(renderReport(result.report));
    if (result.report.stoppedBy === "config_error") {
      deps.stderr(
        "La clasificación se cortó por config_error: los tickets restantes siguen pendientes y se clasifican al volver a importar.\n",
      );
      return 1;
    }
    return 0;
  } catch {
    deps.stderr(`${GENERIC_FAILURE}\n`);
    return 2;
  }
}

/** Un error inesperado no imprime su mensaje: podría traer datos del entorno o de los correos. */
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
