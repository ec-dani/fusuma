import { describe, expect, it } from "vitest";
import { ReadError } from "../../../../src/server/tickets/read/errors";
import {
  parseFilters,
  parseThreshold,
} from "../../../../src/server/tickets/read/filters";

const UUID = "00000000-0000-4000-8000-000000000001";

function invalid(action: () => unknown): ReadError {
  try {
    action();
  } catch (error) {
    if (error instanceof ReadError) return error;
    throw error;
  }
  throw new Error("no lanzó ReadError");
}

describe("parseFilters", () => {
  it("AT-24 acepta los filtros válidos, solos y combinados", () => {
    expect(parseFilters({})).toEqual({});
    expect(
      parseFilters({
        status: "in_progress",
        categoryCode: "reservas",
        assigneeId: UUID,
        unclassified: false,
        lowConfidence: true,
      }),
    ).toEqual({
      status: "in_progress",
      categoryCode: "reservas",
      assigneeId: UUID,
      unclassified: false,
      lowConfidence: true,
    });
  });

  it.each([
    ["un estado desconocido", { status: "archived" }],
    ["una categoría desconocida", { categoryCode: "otra" }],
    ["un responsable que no es uuid", { assigneeId: "no-es-uuid" }],
    ["un booleano que no lo es", { lowConfidence: "yes" }],
    ["una propiedad desconocida", { owner: UUID }],
  ])("AT-24 %s da invalid_input", (_name, input) => {
    expect(invalid(() => parseFilters(input)).code).toBe("invalid_input");
  });

  it("AT-24 un valor que no es un objeto da invalid_input", () => {
    expect(invalid(() => parseFilters(null)).code).toBe("invalid_input");
    expect(invalid(() => parseFilters("status")).code).toBe("invalid_input");
  });

  it("AT-24 el error no copia el valor recibido", () => {
    const error = invalid(() => parseFilters({ status: "VALOR-SECRETO" }));

    expect(error.message).not.toContain("VALOR-SECRETO");
  });
});

describe("parseThreshold", () => {
  it("AT-28 acepta un umbral entre 0 y 1, sin incluirlos", () => {
    expect(parseThreshold(0.7)).toBe(0.7);
    expect(parseThreshold(0.8)).toBe(0.8);
    expect(parseThreshold(0.001)).toBe(0.001);
  });

  it.each([0, 1, -0.1, 1.5, Number.NaN, "0.7", null, undefined])(
    "AT-28 %s da invalid_input",
    (value) => {
      expect(invalid(() => parseThreshold(value)).code).toBe("invalid_input");
    },
  );
});
