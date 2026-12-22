import { describe, expect, it } from "vitest";
import { ReadError } from "../../../../src/server/tickets/read/errors";
import { getFilterOptions } from "../../../../src/server/tickets/read/options";
import { fakeClient } from "./fake-client";

describe("getFilterOptions", () => {
  it("AT-24 devuelve categorías y responsables con la forma de C-08", async () => {
    const { client, calls } = fakeClient({
      categories: {
        data: [{ code: "reservas", name: "Reservas y modificaciones" }],
        error: null,
      },
      profiles: {
        data: [{ id: "u-1", full_name: "Lucía Ferrer" }],
        error: null,
      },
    });

    const options = await getFilterOptions(client);

    expect(options).toEqual({
      categories: [{ code: "reservas", name: "Reservas y modificaciones" }],
      assignees: [{ id: "u-1", name: "Lucía Ferrer" }],
    });
    expect(
      calls
        .filter(
          (call) => call.table === "categories" && call.method === "order",
        )
        .map((c) => c.args),
    ).toEqual([["sort_order"]]);
    expect(
      calls
        .filter((call) => call.table === "profiles" && call.method === "eq")
        .map((c) => c.args),
    ).toEqual([["role", "owner"]]);
  });

  it("AT-24 un error de la base lanza un error de lectura genérico", async () => {
    const { client } = fakeClient({
      categories: { data: null, error: { message: "DETALLE-SECRETO" } },
    });

    const error = await getFilterOptions(client).catch((c: unknown) => c);

    expect(error).toBeInstanceOf(ReadError);
    expect((error as ReadError).message).not.toContain("DETALLE-SECRETO");
  });
});
