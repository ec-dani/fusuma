import { describe, expect, it } from "vitest";
import { CATEGORY_NAMES } from "../../../src/domain/categories";
import { getFilterOptions } from "../../../src/server/tickets/read/options";
import { clientFor } from "../harness/clients";

describe("getFilterOptions", () => {
  it("AT-24 un responsable lee las cuatro categorías por orden y los cuatro responsables por nombre", async () => {
    const options = await getFilterOptions(
      await clientFor("lucia.ferrer@nomadia.example"),
    );

    expect(options.categories).toEqual([
      { code: "reservas", name: CATEGORY_NAMES.reservas },
      { code: "facturacion", name: CATEGORY_NAMES.facturacion },
      { code: "incidencias", name: CATEGORY_NAMES.incidencias },
      { code: "acceso", name: CATEGORY_NAMES.acceso },
    ]);
    expect(options.assignees.map((person) => person.name)).toEqual([
      "Dani Pons",
      "Irene Salas",
      "Lucía Ferrer",
      "Marc Oliver",
    ]);
    expect(options.assignees.every((person) => person.id.length > 0)).toBe(
      true,
    );
  });
});
