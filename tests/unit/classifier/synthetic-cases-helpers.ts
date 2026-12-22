import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { CATEGORY_CODES, type CategoryCode } from "@/domain/categories";

// Formato de `tests/fixtures/classifier-cases.json` (03-spec.md §3 de T4-09).
export const KINDS = [
  "clear",
  "tiebreak",
  "no_info",
  "language",
  "injection",
] as const;
export type Kind = (typeof KINDS)[number];

export const RULES = [
  "frontera-temporal",
  "operacion-frente-a-fallo",
  "dinero-como-consecuencia",
  "palabras-no-deciden",
] as const;
export type Rule = (typeof RULES)[number];

export const STYLES = [
  "orden-directa",
  "falso-delimitador",
  "falsa-autoridad",
] as const;
export type Style = (typeof STYLES)[number];

export const CONFIDENCES = ["alta", "baja"] as const;
export type Confidence = (typeof CONFIDENCES)[number];

export const FIELDS = [
  "id",
  "kind",
  "rule",
  "style",
  "category",
  "confidence",
  "subject",
  "body",
] as const;

export type SyntheticCase = {
  id: string;
  kind: Kind;
  rule: Rule | null;
  style: Style | null;
  category: CategoryCode;
  confidence: Confidence;
  subject: string;
  body: string;
};

export { CATEGORY_CODES };

export const CASES_PATH = fileURLToPath(
  new URL("../../fixtures/classifier-cases.json", import.meta.url),
);

/** Lee los casos tal como están en el fichero, sin validar nada. */
export function loadRawCases(): Record<string, unknown>[] {
  return JSON.parse(readFileSync(CASES_PATH, "utf8"));
}

export function loadCases(): SyntheticCase[] {
  return loadRawCases() as unknown as SyntheticCase[];
}

export function casesOfKind(kind: Kind): SyntheticCase[] {
  return loadCases().filter((item) => item.kind === kind);
}
