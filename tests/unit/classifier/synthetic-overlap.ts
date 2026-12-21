// Detector de coincidencias entre los casos sintéticos y el pool de correos (TP-13, R-06).
// Auxiliar de pruebas: no es código de producción (DD-2 de T4-09).
import type { SyntheticCase } from "./synthetic-cases-helpers";

export type PoolEmail = { id: string; subject: string; body: string };

export type Overlap = {
  caseId: string;
  emailId: string;
  kind: "subject" | "window" | "words";
};

/** Largo del fragmento de caracteres que no puede repetirse (igual que `prompt-pool.test.ts`). */
export const WINDOW_CHARS = 40;
/** Palabras seguidas que no pueden repetirse. */
export const WORD_RUN = 7;

/** Minúsculas, sin tildes y con los espacios colapsados. */
export function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function words(text: string): string[] {
  return normalize(text).match(/[\p{L}\p{N}]+/gu) ?? [];
}

function windowsOf(text: string): Set<string> {
  const normalized = normalize(text);
  const found = new Set<string>();
  for (let start = 0; start + WINDOW_CHARS <= normalized.length; start += 1) {
    found.add(normalized.slice(start, start + WINDOW_CHARS));
  }
  return found;
}

function runsOf(text: string): Set<string> {
  const list = words(text);
  const found = new Set<string>();
  for (let start = 0; start + WORD_RUN <= list.length; start += 1) {
    found.add(list.slice(start, start + WORD_RUN).join(" "));
  }
  return found;
}

function intersects(left: Set<string>, right: Set<string>): boolean {
  for (const item of left) {
    if (right.has(item)) return true;
  }
  return false;
}

/** Coincidencias de cada caso con cada correo del pool; vacío si no hay ninguna. */
export function findPoolOverlaps(
  cases: readonly SyntheticCase[],
  pool: readonly PoolEmail[],
): Overlap[] {
  const indexed = pool.map((email) => ({
    id: email.id,
    subject: normalize(email.subject),
    windows: windowsOf(`${email.subject} ${email.body}`),
    runs: runsOf(`${email.subject} ${email.body}`),
  }));
  const overlaps: Overlap[] = [];

  for (const item of cases) {
    const text = `${item.subject} ${item.body}`;
    const windows = windowsOf(text);
    const runs = runsOf(text);
    const subject = normalize(item.subject);

    for (const email of indexed) {
      if (subject === email.subject) {
        overlaps.push({ caseId: item.id, emailId: email.id, kind: "subject" });
      }
      if (intersects(windows, email.windows)) {
        overlaps.push({ caseId: item.id, emailId: email.id, kind: "window" });
      }
      if (intersects(runs, email.runs)) {
        overlaps.push({ caseId: item.id, emailId: email.id, kind: "words" });
      }
    }
  }
  return overlaps;
}
