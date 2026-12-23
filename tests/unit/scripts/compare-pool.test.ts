import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { main, type PoolRow } from "../../../scripts/compare-pool";

const SECRET = "sb_secret_test123";
const URL = "http://127.0.0.1:54321";

const env = {
  NEXT_PUBLIC_SUPABASE_URL: URL,
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_prueba",
  SUPABASE_SECRET_KEY: SECRET,
};

type Category = "reservas" | "facturacion" | "incidencias" | "acceso";
const CATEGORIES: Category[] = [
  "reservas",
  "facturacion",
  "incidencias",
  "acceso",
];

const ids = Array.from(
  { length: 50 },
  (_, i) => `MAIL-${String(i + 1).padStart(3, "0")}`,
);
// La referencia: MAIL-017 es `acceso`; el resto, repartido por categorías.
const expected = Object.fromEntries(
  ids.map((id, i) => [
    id,
    id === "MAIL-017" ? "acceso" : CATEGORIES[i % CATEGORIES.length]!,
  ]),
) as Record<string, Category>;
const cases = ids.map((id) => ({
  id,
  expected: expected[id]!,
  kind: null,
  subject: "ASUNTO-PRIVADO",
  body: "CUERPO-PRIVADO",
}));

function rowsWith(overrides: Record<string, Partial<PoolRow>> = {}): PoolRow[] {
  return ids.map((id) => ({
    external_id: id,
    model_category_code: expected[id]!,
    status: "new",
    ...overrides[id],
  }));
}

function wrong(id: string): Partial<PoolRow> {
  return {
    model_category_code: expected[id] === "reservas" ? "acceso" : "reservas",
  };
}

function setup(rows: PoolRow[] | Error = rowsWith(), url = URL) {
  const out: string[] = [];
  const err: string[] = [];
  const fetchRows = vi.fn(async () => {
    if (rows instanceof Error) throw rows;
    return rows;
  });
  const deps = {
    fetchRows,
    loadCases: () => cases,
    stdout: (text: string) => void out.push(text),
    stderr: (text: string) => void err.push(text),
  };
  return {
    deps,
    fetchRows,
    env: { ...env, NEXT_PUBLIC_SUPABASE_URL: url },
    stdout: () => out.join(""),
    stderr: () => err.join(""),
  };
}

describe("script compare:pool: criterio del pool", () => {
  it("AT-39 50 de 50 con MAIL-017 en acceso y Nuevo sale con 0 y CUMPLE", async () => {
    const s = setup();

    expect(await main([], s.env, s.deps)).toBe(0);
    expect(s.stdout()).toContain("Acertados: 50 de 50");
    expect(s.stdout()).toContain("MAIL-017: acceso · Nuevo");
    expect(s.stdout()).toContain("Criterio: CUMPLE");
    expect(s.stdout()).toContain("Fallos:\n  ninguno");
  });

  it("AT-39 45 de 50 todavía cumple y 44 de 50 no, con los fallos por id", async () => {
    const wrongIds = ids.filter((id) => id !== "MAIL-017").slice(0, 5);
    const ok = setup(
      rowsWith(
        Object.fromEntries(wrongIds.slice(0, 5).map((id) => [id, wrong(id)])),
      ),
    );
    expect(await main([], ok.env, ok.deps)).toBe(0);
    expect(ok.stdout()).toContain("Acertados: 45 de 50");

    const six = ids.filter((id) => id !== "MAIL-017").slice(0, 6);
    const bad = setup(
      rowsWith(Object.fromEntries(six.map((id) => [id, wrong(id)]))),
    );
    expect(await main([], bad.env, bad.deps)).toBe(1);
    expect(bad.stdout()).toContain("Acertados: 44 de 50");
    expect(bad.stdout()).toContain("Criterio: NO CUMPLE");
    for (const id of six) expect(bad.stdout()).toContain(`  ${id} esperada`);
  });

  it("AT-39 MAIL-017 fuera de acceso no cumple aunque haya 49 aciertos", async () => {
    const s = setup(
      rowsWith({ "MAIL-017": { model_category_code: "facturacion" } }),
    );

    expect(await main([], s.env, s.deps)).toBe(1);
    expect(s.stdout()).toContain("Acertados: 49 de 50");
    expect(s.stdout()).toContain("MAIL-017: facturacion · Nuevo");
    expect(s.stdout()).toContain("Criterio: NO CUMPLE");
  });

  it("AT-39 MAIL-017 en acceso pero fuera de Nuevo no cumple (T7-05)", async () => {
    const s = setup(rowsWith({ "MAIL-017": { status: "resolved" } }));

    expect(await main([], s.env, s.deps)).toBe(1);
    expect(s.stdout()).toContain("MAIL-017: acceso · Resuelto");
    expect(s.stdout()).toContain("Criterio: NO CUMPLE");
  });

  it("AT-39 los tickets sin clasificar cuentan como fallo y salen en la matriz", async () => {
    const s = setup(
      rowsWith({
        "MAIL-001": { model_category_code: null, status: null },
        "MAIL-002": { model_category_code: null, status: null },
      }),
    );

    expect(await main([], s.env, s.deps)).toBe(0);
    expect(s.stdout()).toContain("Clasificados: 48 · sin clasificar: 2");
    expect(s.stdout()).toContain("Acertados: 48 de 50");
    expect(s.stdout()).toMatch(
      /esperada\s+reservas\s+facturacion\s+incidencias\s+acceso\s+sin clasificar/,
    );
    expect(s.stdout()).toContain("MAIL-001 esperada");
  });

  it("AT-39 la matriz coloca cada confusión en su fila esperada y su columna obtenida", async () => {
    const s = setup(
      rowsWith({
        "MAIL-001": wrong("MAIL-001"),
        "MAIL-002": { model_category_code: null, status: null },
      }),
    );

    await main([], s.env, s.deps);

    const lines = s.stdout().split("\n");
    const header = lines.findIndex((line) => line.startsWith("esperada"));
    const matrix = Object.fromEntries(
      lines.slice(header + 1, header + 5).map((line) => {
        const [name, ...cells] = line.trim().split(/\s+/);
        return [name, cells.map(Number)];
      }),
    ) as Record<string, number[]>;
    // Columnas: reservas, facturacion, incidencias, acceso, sin clasificar.
    // MAIL-001 (esperada reservas) sale como acceso; MAIL-002 (esperada facturacion) sin clasificar.
    expect(matrix.reservas).toEqual([11, 0, 0, 1, 0]);
    expect(matrix.facturacion).toEqual([0, 12, 0, 0, 1]);
    expect(matrix.incidencias).toEqual([0, 0, 12, 0, 0]);
    expect(matrix.acceso).toEqual([0, 0, 0, 13, 0]);
  });
});

describe("script compare:pool: seguridad y entradas", () => {
  it("AT-39 con una URL que no es local sale con 2 sin leer la base ni imprimir valores", async () => {
    const s = setup(rowsWith(), "https://proyecto-remoto.supabase.co");

    expect(await main([], s.env, s.deps)).toBe(2);
    expect(s.fetchRows).not.toHaveBeenCalled();
    expect(s.stdout()).toBe("");
    expect(s.stderr()).toContain("NEXT_PUBLIC_SUPABASE_URL");
    expect(s.stderr()).not.toContain("proyecto-remoto");
    expect(s.stderr()).not.toContain(SECRET);
  });

  it("AT-39 un entorno incompleto nombra solo las variables y no lee la base", async () => {
    const s = setup();
    const incomplete: Record<string, string | undefined> = { ...s.env };
    delete incomplete.SUPABASE_SECRET_KEY;

    expect(await main([], incomplete, s.deps)).toBe(2);
    expect(s.fetchRows).not.toHaveBeenCalled();
    expect(s.stderr()).toContain("SUPABASE_SECRET_KEY");
    expect(s.stderr()).not.toContain(URL);
  });

  it.each([49, 51])(
    "AT-39 con %i filas en vez de 50 sale con 2 sin informar de aciertos",
    async (count) => {
      const rows =
        count === 49
          ? rowsWith().slice(0, 49)
          : [...rowsWith(), { ...rowsWith()[0]!, external_id: "MAIL-051" }];
      const s = setup(rows);

      expect(await main([], s.env, s.deps)).toBe(2);
      expect(s.stdout()).not.toContain("Acertados");
      expect(s.stderr()).toContain("50");
    },
  );

  it("AT-39 un external_id repetido o desconocido sale con 2", async () => {
    const dup = rowsWith();
    dup[1] = { ...dup[1]!, external_id: dup[0]!.external_id };
    const a = setup(dup);
    expect(await main([], a.env, a.deps)).toBe(2);

    const unknown = rowsWith();
    unknown[0] = { ...unknown[0]!, external_id: "MAIL-999" };
    const b = setup(unknown);
    expect(await main([], b.env, b.deps)).toBe(2);
  });

  it("AT-39 el informe solo lleva el origen, ids y categorías: ni asuntos, cuerpos ni claves", async () => {
    const s = setup();

    await main([], s.env, s.deps);

    expect(s.stdout()).toContain("Destino: http://127.0.0.1:54321");
    expect(s.stdout()).not.toContain("PRIVADO");
    expect(s.stdout()).not.toContain(SECRET);
    expect(s.stderr()).toBe("");
  });

  it("AT-39 un fallo al leer la base sale con 2 con un mensaje genérico", async () => {
    const s = setup(new Error(`fallo con ${SECRET} y ${URL}`));

    expect(await main([], s.env, s.deps)).toBe(2);
    expect(s.stderr()).not.toContain(SECRET);
    expect(s.stderr()).not.toContain("fallo con");
  });

  it("AT-39 no admite argumentos", async () => {
    const s = setup();

    expect(await main(["--x"], s.env, s.deps)).toBe(2);
    expect(s.fetchRows).not.toHaveBeenCalled();
  });

  it("AT-39 package.json expone npm run compare:pool", () => {
    const scripts = (
      JSON.parse(readFileSync("package.json", "utf8")) as {
        scripts: Record<string, string>;
      }
    ).scripts;
    expect(scripts["compare:pool"]).toBe(
      "tsx --env-file-if-exists=.env.local scripts/compare-pool.ts",
    );
  });
});
