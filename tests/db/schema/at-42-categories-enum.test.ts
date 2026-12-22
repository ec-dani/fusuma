import { describe, expect, it } from "vitest";
import { CATEGORY_CODES } from "../../../src/domain/categories";
import { classifierOutputSchema } from "../../../src/server/classifier/schema";
import { secretClient } from "../harness/clients";

describe("Correspondencia de categorías", () => {
  it("AT-42 el enumerado del esquema de salida y los códigos de categories son el mismo conjunto de cuatro valores", async () => {
    const { data, error } = await secretClient()
      .from("categories")
      .select("code");
    expect(error).toBeNull();
    const database = (data ?? []).map((row) => String(row.code)).sort();

    const schemaOptions = [...classifierOutputSchema.shape.categoria.options]
      .map(String)
      .sort();

    expect(schemaOptions).toHaveLength(4);
    expect(new Set(schemaOptions).size).toBe(4);
    expect(database).toEqual(schemaOptions);
    expect([...CATEGORY_CODES].sort()).toEqual(database);
  });
});
