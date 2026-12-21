import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import type { SyntheticCase } from "./synthetic-cases-helpers";
import {
  findPoolOverlaps,
  normalize,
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
// Los umbrales se escriben aquí a propósito: si salieran del detector, la prueba no lo vigilaría.
const WINDOW_CHARS = 40;
const WORD_RUN = 7;
const NORMALIZED_BODY = normalize(SOURCE.body);

// Los umbrales de CA-4 y CA-5 (DA-6): 40 caracteres y 7 palabras, ni uno menos.
describe("TP-13 umbrales del detector de coincidencias", () => {
  it("TP-13 un fragmento de exactamente 40 caracteres se señala como window", () => {
    const fragment = NORMALIZED_BODY.slice(5, 5 + WINDOW_CHARS);

    const found = findPoolOverlaps(
      [caseWith({ body: `Qx propio ${fragment} propio Qx` })],
      POOL,
    );

    expect(found).toContainEqual({
      caseId: "SYN-99",
      emailId: SOURCE.id,
      kind: "window",
    });
  });

  it("TP-13 un fragmento de 39 caracteres no se señala como window", () => {
    const fragment = NORMALIZED_BODY.slice(5, 5 + WINDOW_CHARS - 1);

    const found = findPoolOverlaps(
      [caseWith({ body: `Qx propio ${fragment} propio Qx` })],
      POOL,
    );

    expect(found.filter((item) => item.kind === "window")).toEqual([]);
  });

  it("TP-13 7 palabras consecutivas del pool se señalan como words", () => {
    const words = NORMALIZED_BODY.split(" ").slice(3, 3 + WORD_RUN);

    const found = findPoolOverlaps(
      [caseWith({ body: `Qx propio ${words.join(" ")} propio Qx` })],
      POOL,
    );

    expect(found.map((item) => item.kind)).toContain("words");
  });

  it("TP-13 6 palabras consecutivas reales del pool no se señalan como words", () => {
    const words = NORMALIZED_BODY.split(" ").slice(3, 3 + WORD_RUN - 1);

    const found = findPoolOverlaps(
      [caseWith({ body: `Qx propio ${words.join(" ")} propio Qx` })],
      POOL,
    );

    expect(found.filter((item) => item.kind === "words")).toEqual([]);
  });

  it("TP-13 el asunto copiado se señala aunque se le quiten las tildes", () => {
    const accented = POOL.find((email) => /[áéíóúñ]/i.test(email.subject));
    expect(accented).toBeDefined();
    const stripped = accented!.subject
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .toUpperCase();

    const found = findPoolOverlaps([caseWith({ subject: stripped })], POOL);

    expect(found).toContainEqual({
      caseId: "SYN-99",
      emailId: accented!.id,
      kind: "subject",
    });
  });
});
