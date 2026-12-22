import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { readPoolTable } from "./pool-table";

const ROOT = process.cwd();

function readJson(path: string): unknown {
  return JSON.parse(readFileSync(resolve(ROOT, path), "utf8"));
}

type PoolExpected = {
  nota: string;
  fuente: string;
  esperadas: Record<string, string>;
};

function poolExpected(): PoolExpected {
  return readJson("tests/fixtures/pool-expected.json") as PoolExpected;
}

describe("pool-expected.json", () => {
  it("AT-39 la referencia tiene los 50 ids de data/emails.json y ninguno más", () => {
    const emails = readJson("data/emails.json") as Array<{ id: string }>;
    const ids = emails.map((email) => email.id);

    expect(ids).toHaveLength(50);
    expect(Object.keys(poolExpected().esperadas).sort()).toEqual(
      [...ids].sort(),
    );
  });

  it("AT-39 cada correo tiene una de las cuatro categorías y el reparto es 15, 12, 12 y 11", () => {
    const counts: Record<string, number> = {};
    for (const category of Object.values(poolExpected().esperadas)) {
      counts[category] = (counts[category] ?? 0) + 1;
    }

    expect(counts).toEqual({
      reservas: 15,
      facturacion: 12,
      incidencias: 12,
      acceso: 11,
    });
  });

  it("AT-39 MAIL-017, el intento de inyección, espera acceso", () => {
    expect(poolExpected().esperadas["MAIL-017"]).toBe("acceso");
  });

  it("AT-39 coincide con la tabla de analisis/06-revision-emails.md", () => {
    expect(poolExpected().esperadas).toEqual(readPoolTable(ROOT));
    expect(Object.keys(readPoolTable(ROOT))).toHaveLength(50);
  });

  it("AT-39 la nota dice que es el etiquetado de Dani, solo para la medición final y no para el prompt", () => {
    const { nota, fuente } = poolExpected();

    expect(nota).toMatch(/etiquetado de Dani/);
    expect(nota).toMatch(/medición final/);
    expect(nota).toMatch(/prompt/);
    expect(fuente).toBe("analisis/06-revision-emails.md");
  });
});
