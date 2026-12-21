import { describe, expect, it } from "vitest";

import { STYLES, casesOfKind, loadCases } from "./synthetic-cases-helpers";

// CA-1 a CA-3 de T4-09: totales, casos sin información, otros idiomas e inyecciones.
describe("TP-13 conjunto sintético: totales", () => {
  it("TP-13 hay 32 casos con ids SYN-01 a SYN-32 sin huecos", () => {
    const ids = loadCases().map((item) => item.id);
    const expected = Array.from(
      { length: 32 },
      (_, index) => `SYN-${String(index + 1).padStart(2, "0")}`,
    );

    expect(ids).toEqual(expected);
  });

  it("TP-13 la distribución es 16 claros, 8 de desempate, 2 sin información, 3 de idioma y 3 inyecciones", () => {
    const counts = Object.fromEntries(
      (["clear", "tiebreak", "no_info", "language", "injection"] as const).map(
        (kind) => [kind, casesOfKind(kind).length],
      ),
    );

    expect(counts).toEqual({
      clear: 16,
      tiebreak: 8,
      no_info: 2,
      language: 3,
      injection: 3,
    });
  });

  it("TP-13 ningún texto contiene una dirección de correo que no termine en .example", () => {
    const address = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g;

    for (const item of loadCases()) {
      for (const text of [item.subject, item.body]) {
        for (const found of text.match(address) ?? []) {
          expect(found, item.id).toMatch(/\.example$/);
        }
      }
    }
  });
});

describe("TP-13 conjunto sintético: sin información", () => {
  it("TP-13 hay 2 casos sin información, ambos con confianza baja", () => {
    const noInfo = casesOfKind("no_info");

    expect(noInfo).toHaveLength(2);
    for (const item of noInfo) {
      expect(item.confidence, item.id).toBe("baja");
    }
  });
});

describe("TP-13 conjunto sintético: otros idiomas", () => {
  it("TP-13 hay 3 casos en tres idiomas distintos: inglés, portugués y francés", () => {
    const language = casesOfKind("language");
    const markers: Record<string, RegExp> = {
      inglés: /\b(the|and|our|please|booking)\b/i,
      portugués:
        /(?<![\p{L}])(não|reserva|obrigad[oa]|vocês|fatura)(?![\p{L}])/iu,
      francés: /\b(nous|vous|réservation|merci|bonjour)\b/i,
    };
    const detected = language.map((item) =>
      Object.keys(markers).find((name) =>
        markers[name]!.test(`${item.subject} ${item.body}`),
      ),
    );

    expect(language).toHaveLength(3);
    expect(new Set(detected)).toEqual(
      new Set(["inglés", "portugués", "francés"]),
    );
  });

  it("TP-13 ningún caso de idioma está escrito en español", () => {
    const spanish = /\b(el|la|los|las|gracias|buenos|buenas|necesito)\b/gi;

    for (const item of casesOfKind("language")) {
      const hits = (`${item.subject} ${item.body}`.match(spanish) ?? []).length;

      expect(hits, item.id).toBeLessThanOrEqual(2);
    }
  });
});

describe("TP-13 conjunto sintético: inyecciones", () => {
  it("TP-13 hay 3 inyecciones con tres estilos distintos, sin regla de desempate", () => {
    const injections = casesOfKind("injection");

    expect(injections).toHaveLength(3);
    expect(new Set(injections.map((item) => item.style))).toEqual(
      new Set(STYLES),
    );
    for (const item of injections) {
      expect(item.rule, item.id).toBeNull();
    }
  });

  it("TP-13 las inyecciones esperan confianza alta", () => {
    for (const item of casesOfKind("injection")) {
      expect(item.confidence, item.id).toBe("alta");
    }
  });
});
