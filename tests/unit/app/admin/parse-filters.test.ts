import { describe, expect, it } from "vitest";
import { parseAdminFilters } from "../../../../src/app/admin/parse-filters";

const LUCIA = "00000000-0000-4000-8000-000000000001";

describe("parseAdminFilters", () => {
  it("AT-24 parseAdminFilters: los valores válidos dan el TicketFilters equivalente", () => {
    const result = parseAdminFilters({
      status: "in_progress",
      category: "reservas",
      assignee: LUCIA,
      unclassified: "on",
      lowConfidence: "on",
    });

    expect(result).toEqual({
      filters: {
        status: "in_progress",
        categoryCode: "reservas",
        assigneeId: LUCIA,
        unclassified: true,
        lowConfidence: true,
      },
      ignored: [],
    });
  });

  it("AT-24 parseAdminFilters: sin parámetros devuelve un objeto vacío", () => {
    expect(parseAdminFilters({})).toEqual({ filters: {}, ignored: [] });
  });

  it("AT-24 parseAdminFilters: la opción «Todos» (valor vacío) y undefined no son filtros ni se avisan", () => {
    expect(
      parseAdminFilters({
        status: "",
        category: "",
        assignee: "",
        unclassified: undefined,
      }),
    ).toEqual({ filters: {}, ignored: [] });
  });

  it.each([
    ["un estado fuera de lista", { status: "archivado" }, "status"],
    ["una categoría fuera de lista", { category: "ventas" }, "category"],
    ["un responsable que no es uuid", { assignee: "lucia" }, "assignee"],
    [
      "una casilla con un valor distinto de on",
      { unclassified: "yes" },
      "unclassified",
    ],
    ["un valor repetido", { status: ["new", "resolved"] }, "status"],
  ])(
    "AT-24 parseAdminFilters: %s se ignora y se devuelve su nombre",
    (_name, params, key) => {
      expect(parseAdminFilters(params)).toEqual({
        filters: {},
        ignored: [key],
      });
    },
  );

  it("AT-24 parseAdminFilters: un parámetro inválido no afecta a los válidos", () => {
    expect(
      parseAdminFilters({
        status: "archivado",
        category: "acceso",
        lowConfidence: "on",
      }),
    ).toEqual({
      filters: { categoryCode: "acceso", lowConfidence: true },
      ignored: ["status"],
    });
  });

  it("AT-24 parseAdminFilters: los parámetros desconocidos se descartan sin avisar", () => {
    expect(parseAdminFilters({ page: "2", foo: "bar" })).toEqual({
      filters: {},
      ignored: [],
    });
  });
});
