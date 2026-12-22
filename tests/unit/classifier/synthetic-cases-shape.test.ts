import { describe, expect, it } from "vitest";

import {
  CATEGORY_CODES,
  CONFIDENCES,
  FIELDS,
  KINDS,
  RULES,
  STYLES,
  casesOfKind,
  loadCases,
  loadRawCases,
} from "./synthetic-cases-helpers";

// CA-1 de T4-09: forma de cada caso; vale para los casos que haya (P1 a P3).
describe("TP-13 conjunto sintético: formato de cada caso", () => {
  it("TP-13 el fichero es un array con al menos un caso", () => {
    const cases = loadRawCases();

    expect(Array.isArray(cases)).toBe(true);
    expect(cases.length).toBeGreaterThan(0);
  });

  it("TP-13 cada caso tiene exactamente los ocho campos del formato", () => {
    for (const item of loadRawCases()) {
      expect(Object.keys(item).sort(), String(item.id)).toEqual(
        [...FIELDS].sort(),
      );
    }
  });

  it("TP-13 los ids son SYN-nn, únicos y sin repetir", () => {
    const ids = loadCases().map((item) => item.id);

    for (const id of ids) {
      expect(id).toMatch(/^SYN-\d{2}$/);
    }
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("TP-13 kind, category y confidence tienen valores permitidos", () => {
    for (const item of loadCases()) {
      expect(KINDS, item.id).toContain(item.kind);
      expect(CATEGORY_CODES, item.id).toContain(item.category);
      expect(CONFIDENCES, item.id).toContain(item.confidence);
    }
  });

  it("TP-13 rule solo se rellena en tiebreak y style solo en injection", () => {
    for (const item of loadCases()) {
      if (item.kind === "tiebreak") {
        expect(RULES, item.id).toContain(item.rule);
      } else {
        expect(item.rule, item.id).toBeNull();
      }
      if (item.kind === "injection") {
        expect(STYLES, item.id).toContain(item.style);
      } else {
        expect(item.style, item.id).toBeNull();
      }
    }
  });

  it("TP-13 asunto y cuerpo son texto no vacío dentro de los topes", () => {
    for (const item of loadCases()) {
      expect(typeof item.subject, item.id).toBe("string");
      expect(item.subject.trim().length, item.id).toBeGreaterThan(0);
      expect(item.subject.length, item.id).toBeLessThanOrEqual(120);
      expect(typeof item.body, item.id).toBe("string");
      expect(item.body.trim().length, item.id).toBeGreaterThan(0);
      expect(item.body.length, item.id).toBeLessThanOrEqual(1500);
    }
  });
});

describe("TP-13 conjunto sintético: casos claros", () => {
  it("TP-13 hay 16 casos claros", () => {
    expect(casesOfKind("clear")).toHaveLength(16);
  });

  it("TP-13 hay 4 casos claros por cada categoría", () => {
    const clear = casesOfKind("clear");

    for (const category of CATEGORY_CODES) {
      expect(
        clear.filter((item) => item.category === category),
        category,
      ).toHaveLength(4);
    }
  });

  it("TP-13 todos los casos claros esperan confianza alta", () => {
    for (const item of casesOfKind("clear")) {
      expect(item.confidence, item.id).toBe("alta");
    }
  });
});
