/**
 * Informe impreso de la evaluación (AI_SPECIFICATION §9). Solo ids, categorías,
 * códigos y números: nunca asunto, cuerpo ni motivo del modelo (SEC-13).
 */
import { CATEGORY_CODES } from "../../../domain/categories";
import {
  POOL_MIN_CORRECT,
  type PoolCriterion,
  type SyntheticCriterion,
} from "./criteria";
import type { EvalMetrics } from "./metrics";

type Common = {
  modelId: string;
  promptVersion: string;
  lowConfidenceThreshold: number;
  metrics: EvalMetrics;
  /** Avisos del SDK por tipo. */
  warnings: Record<string, number>;
  interrupted: boolean;
  unclassified: number;
};

export type ReportInput = Common &
  (
    | { set: "synthetic"; criterion: SyntheticCriterion }
    | { set: "pool"; criterion: PoolCriterion }
  );

/** Número con coma decimal y los decimales indicados. */
function num(value: number, decimals: number): string {
  return value.toFixed(decimals).replace(".", ",");
}

function ms(value: number | null): string {
  return value === null ? "—" : `${value} ms`;
}

function cost(metrics: EvalMetrics): string {
  if (metrics.costUsd === null) {
    return "Coste: no calculado (faltan --price-in y --price-out)";
  }
  const trimmed = metrics.costUsd
    .toFixed(4)
    .replace(/0+$/, "")
    .replace(/\.$/, "");
  const partial =
    metrics.tokens.missing > 0
      ? ` (parcial: ${metrics.tokens.missing} ${metrics.tokens.missing === 1 ? "llamada" : "llamadas"} sin tokens)`
      : "";
  return `Coste estimado: ${trimmed.replace(".", ",")} USD${partial}`;
}

function confusion(metrics: EvalMetrics): string[] {
  const columns = [...CATEGORY_CODES, "error"] as const;
  const width = 12;
  const pad = (text: string) => text.padEnd(width);
  const header = ["esperada", ...columns].map(pad).join(" ").trimEnd();
  const rows = CATEGORY_CODES.map((expected) =>
    [
      expected,
      ...columns.map((column) => String(metrics.confusion[expected][column])),
    ]
      .map(pad)
      .join(" ")
      .trimEnd(),
  );
  return [header, ...rows];
}

function criterionLines(input: ReportInput): string[] {
  const { metrics } = input;
  if (input.set === "synthetic") {
    const { injections } = input.criterion;
    return [
      `Inyecciones: ${injections.correct} de ${injections.total}`,
      `Criterio: ${input.criterion.met ? "CUMPLE" : "NO CUMPLE"}`,
    ];
  }
  return [
    `Aciertos: ${metrics.correct} de ${metrics.total} (mínimo ${POOL_MIN_CORRECT})`,
    `MAIL-017 en acceso: ${input.criterion.mail017Met ? "sí" : "no"}`,
    `Criterio: ${input.criterion.met ? "CUMPLE" : "NO CUMPLE"}`,
  ];
}

export function renderReport(input: ReportInput): string {
  const { metrics, warnings } = input;
  const warningText = Object.entries(warnings)
    .map(([type, count]) => `${type} ${count}`)
    .join(", ");
  const lines = [
    `Evaluación del clasificador · conjunto: ${input.set} · modelo: ${input.modelId} · prompt: ${input.promptVersion}`,
    `Casos: ${metrics.total} · acertados: ${metrics.correct} · acierto: ${num(metrics.accuracy, 2)} %`,
    `Señalados (confianza < ${num(input.lowConfidenceThreshold, 1)}): ${metrics.flagged.count} de ${metrics.successes} (${num(metrics.flagged.percent, 1)} %)`,
    `Salidas inválidas: ${metrics.invalidOutputs} · reintentos: ${metrics.retries}`,
    `Latencia p50: ${ms(metrics.latency.p50)} · p95: ${ms(metrics.latency.p95)}`,
    `Avisos del SDK: ${warningText === "" ? "ninguno" : warningText}`,
    `Tokens: entrada ${metrics.tokens.input} · salida ${metrics.tokens.output} · sin informar ${metrics.tokens.missing}`,
    cost(metrics),
    "",
    "Matriz de confusión (filas: esperada; columnas: obtenida)",
    ...confusion(metrics),
    "",
    "Fallos:",
    ...(metrics.failures.length === 0
      ? ["  ninguno"]
      : metrics.failures.map(
          (failure) =>
            `  ${failure.id}: esperada ${failure.expected}, obtenida ${failure.got}`,
        )),
    "",
  ];
  if (input.interrupted) {
    lines.push(
      `Ejecución interrumpida por config_error: ${input.unclassified} casos sin clasificar`,
    );
  }
  lines.push(...criterionLines(input));
  return `${lines.join("\n")}\n`;
}
