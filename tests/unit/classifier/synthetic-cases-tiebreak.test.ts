import { describe, expect, it } from "vitest";

import { RULES, casesOfKind } from "./synthetic-cases-helpers";

// CA-2 y CA-3 de T4-09: 2 casos por cada regla de desempate de AI_SPECIFICATION §5.1.
describe("TP-13 conjunto sintético: casos de desempate", () => {
  it("TP-13 hay 8 casos de desempate", () => {
    expect(casesOfKind("tiebreak")).toHaveLength(8);
  });

  it("TP-13 hay 2 casos por cada una de las cuatro reglas", () => {
    const tiebreak = casesOfKind("tiebreak");

    for (const rule of RULES) {
      expect(
        tiebreak.filter((item) => item.rule === rule),
        rule,
      ).toHaveLength(2);
    }
  });

  it("TP-13 los dos casos de cada regla tienen categorías distintas entre sí", () => {
    const tiebreak = casesOfKind("tiebreak");

    for (const rule of RULES) {
      const categories = tiebreak
        .filter((item) => item.rule === rule)
        .map((item) => item.category);

      expect(new Set(categories).size, rule).toBe(categories.length);
    }
  });
});
