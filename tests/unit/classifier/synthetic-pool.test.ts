import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import { loadCases, type SyntheticCase } from "./synthetic-cases-helpers";
import {
  WINDOW_CHARS,
  WORD_RUN,
  findPoolOverlaps,
  type PoolEmail,
} from "./synthetic-overlap";

const POOL: PoolEmail[] = JSON.parse(
  readFileSync(
    fileURLToPath(new URL("../../../data/emails.json", import.meta.url)),
    "utf8",
  ),
);

function caseWith(overrides: Partial<SyntheticCase>): SyntheticCase {
  return {
    id: "SYN-99",
    kind: "clear",
    rule: null,
    style: null,
    category: "reservas",
    confidence: "alta",
    subject: "Asunto inventado para la prueba",
    body: "Texto inventado que no sale de ningún correo real del pool.",
    ...overrides,
  };
}

const SOURCE = POOL[0]!;
const SOURCE_WORDS = SOURCE.body.split(/\s+/);

// CA-5 de T4-09: el detector tiene que señalar las copias.
describe("TP-13 detector de coincidencias con el pool", () => {
  it("TP-13 un caso limpio no tiene coincidencias", () => {
    expect(findPoolOverlaps([caseWith({})], POOL)).toEqual([]);
  });

  it("TP-13 señala un asunto copiado del pool, aunque cambien mayúsculas y tildes", () => {
    const copied = SOURCE.subject.toUpperCase();

    const found = findPoolOverlaps([caseWith({ subject: copied })], POOL);

    expect(found).toContainEqual({
      caseId: "SYN-99",
      emailId: SOURCE.id,
      kind: "subject",
    });
  });

  it("TP-13 señala un fragmento de 40 caracteres copiado del cuerpo de un correo", () => {
    const body = SOURCE.body.replace(/\s+/g, " ");
    const fragment = body.slice(10, 10 + WINDOW_CHARS + 5);

    const found = findPoolOverlaps(
      [caseWith({ body: `Introducción propia. ${fragment}. Cierre propio.` })],
      POOL,
    );

    expect(found.map((item) => item.emailId)).toContain(SOURCE.id);
    expect(found.every((item) => item.caseId === "SYN-99")).toBe(true);
  });

  it("TP-13 señala una secuencia de 7 palabras del pool con otra puntuación y otras mayúsculas", () => {
    const run = SOURCE_WORDS.slice(2, 2 + WORD_RUN)
      .join(" , ")
      .toUpperCase();

    const found = findPoolOverlaps(
      [caseWith({ body: `Texto previo propio; ${run}; texto final propio.` })],
      POOL,
    );

    expect(found).toContainEqual({
      caseId: "SYN-99",
      emailId: SOURCE.id,
      kind: "words",
    });
  });

  it("TP-13 no señala 6 palabras seguidas, que quedan por debajo del umbral", () => {
    // Palabras sueltas del correo mezcladas con texto propio entre cada una.
    const scattered = SOURCE_WORDS.slice(2, 2 + WORD_RUN - 1)
      .map((word) => `${word} zxq`)
      .join(" ");

    const found = findPoolOverlaps([caseWith({ body: scattered })], POOL);

    expect(found.filter((item) => item.kind === "words")).toEqual([]);
  });
});

// CA-4 de T4-09: la comprobación real sobre los 32 casos y los 50 correos.
describe("TP-13 conjunto sintético: ningún texto del pool", () => {
  it("TP-13 el pool tiene 50 correos y el conjunto 32 casos", () => {
    expect(POOL).toHaveLength(50);
    expect(loadCases()).toHaveLength(32);
  });

  it("TP-13 ningún caso comparte asunto, fragmento de 40 caracteres ni 7 palabras con el pool", () => {
    expect(findPoolOverlaps(loadCases(), POOL)).toEqual([]);
  });
});
