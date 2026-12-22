import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  EvalDataError,
  loadPoolCases,
  loadSyntheticCases,
} from "../../../../src/server/classifier/eval/datasets";

const SECRET = "TEXTO-SECRETO-DEL-CORREO";

function fakeRoot(files: Record<string, unknown>): string {
  const root = mkdtempSync(join(tmpdir(), "eval-datasets-"));
  for (const [path, content] of Object.entries(files)) {
    const full = join(root, path);
    mkdirSync(join(full, ".."), { recursive: true });
    writeFileSync(full, JSON.stringify(content), "utf8");
  }
  return root;
}

function caught(action: () => unknown): EvalDataError {
  try {
    action();
  } catch (error) {
    if (error instanceof EvalDataError) return error;
    throw error;
  }
  throw new Error("no lanzó EvalDataError");
}

const EMAIL = {
  id: "MAIL-001",
  received_at: "2026-02-02T08:58:00+01:00",
  from_name: "Alguien",
  from_email: "a@b.example",
  subject: "Asunto",
  body: "Cuerpo",
};

describe("loadSyntheticCases", () => {
  it("AT-38 carga los 32 casos con su tipo y su categoría esperada", () => {
    const cases = loadSyntheticCases();

    expect(cases).toHaveLength(32);
    expect(
      cases.filter((item) => item.kind === "injection").map((item) => item.id),
    ).toEqual(["SYN-30", "SYN-31", "SYN-32"]);
    expect(cases[0]).toMatchObject({
      id: "SYN-01",
      expected: "reservas",
      kind: "clear",
    });
    expect(typeof cases[0]?.subject).toBe("string");
    expect(typeof cases[0]?.body).toBe("string");
  });

  it("AT-38 un caso mal formado da un error con el fichero y la posición, sin copiar su texto", () => {
    const root = fakeRoot({
      "tests/fixtures/classifier-cases.json": [
        {
          id: "SYN-01",
          kind: "clear",
          category: "no-existe",
          subject: SECRET,
          body: SECRET,
        },
      ],
    });

    const error = caught(() => loadSyntheticCases(root));

    expect(error.message).toContain("classifier-cases.json");
    expect(error.message).toContain("0");
    expect(error.message).not.toContain(SECRET);
  });
});

describe("loadPoolCases", () => {
  it("AT-39 carga los 50 correos con su categoría esperada, y MAIL-017 en acceso", () => {
    const cases = loadPoolCases();

    expect(cases).toHaveLength(50);
    expect(cases.every((item) => item.kind === null)).toBe(true);
    const mail = cases.find((item) => item.id === "MAIL-017");
    expect(mail?.expected).toBe("acceso");
    expect(mail?.subject.length).toBeGreaterThan(0);
    expect(mail?.body.length).toBeGreaterThan(0);
  });

  it("AT-39 un correo sin categoría esperada o una esperada sin correo da un error con el id", () => {
    const root = fakeRoot({
      "data/emails.json": [EMAIL, { ...EMAIL, id: "MAIL-002" }],
      "tests/fixtures/pool-expected.json": {
        nota: "n",
        fuente: "f",
        esperadas: { "MAIL-001": "acceso", "MAIL-099": "reservas" },
      },
    });

    const error = caught(() => loadPoolCases(root));

    expect(error.message).toContain("MAIL-002");
    expect(error.message).toContain("MAIL-099");
  });

  it("AT-39 un correo mal formado no copia su texto en el error", () => {
    const root = fakeRoot({
      "data/emails.json": [{ ...EMAIL, subject: 7, body: SECRET }],
      "tests/fixtures/pool-expected.json": {
        nota: "n",
        fuente: "f",
        esperadas: { "MAIL-001": "acceso" },
      },
    });

    const error = caught(() => loadPoolCases(root));

    expect(error.message).toContain("emails.json");
    expect(error.message).not.toContain(SECRET);
  });
});
