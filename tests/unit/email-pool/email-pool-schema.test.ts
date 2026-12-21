import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import {
  EmailPoolError,
  parseEmailPool,
} from "@/server/tickets/email-pool-schema";

type RawEmail = Record<string, unknown>;

const SENTINEL = "contenido-privado-del-cliente";

function email(overrides: RawEmail = {}, id = "MAIL-001"): RawEmail {
  return {
    id,
    received_at: "2026-02-02T08:58:00+01:00",
    from_name: "Ana Prueba",
    from_email: "ana@ejemplo.example",
    subject: "Asunto de prueba",
    body: "Cuerpo de prueba",
    ...overrides,
  };
}

function captureError(raw: unknown): EmailPoolError {
  try {
    parseEmailPool(raw);
  } catch (error) {
    if (error instanceof EmailPoolError) return error;
    throw error;
  }
  throw new Error("Se esperaba un EmailPoolError y no se lanzó nada");
}

function expectRejected(
  raw: unknown,
  field: string,
  index = 0,
): EmailPoolError {
  const error = captureError(raw);
  expect(error.issues).toContainEqual(
    expect.objectContaining({ index, field }),
  );
  expect(error.message).toContain(field);
  return error;
}

describe("parseEmailPool · forma válida", () => {
  it("TP-07 acepta un correo con los seis campos y lo devuelve igual", () => {
    const raw = [email()];
    expect(parseEmailPool(raw)).toEqual(raw);
  });

  it("TP-07 acepta varios correos con ids distintos", () => {
    const result = parseEmailPool([
      email({}, "MAIL-001"),
      email({}, "MAIL-002"),
    ]);
    expect(result.map((item) => item.id)).toEqual(["MAIL-001", "MAIL-002"]);
  });
});

describe("parseEmailPool · límites de DATA_MODEL §3.3 (CA-3)", () => {
  const local = (length: number) => "a".repeat(length);

  const boundaries: [string, string, string, string][] = [
    ["from_name", "a", "a".repeat(120), "a".repeat(121)],
    ["subject", "a", "a".repeat(200), "a".repeat(201)],
    ["body", "a", "a".repeat(10_000), "a".repeat(10_001)],
  ];

  for (const [field, min, max, tooLong] of boundaries) {
    it(`TP-07 ${field} acepta el mínimo y el máximo y rechaza vacío y un carácter de más`, () => {
      expect(() => parseEmailPool([email({ [field]: min })])).not.toThrow();
      expect(() => parseEmailPool([email({ [field]: max })])).not.toThrow();
      expectRejected([email({ [field]: "" })], field);
      expectRejected([email({ [field]: tooLong })], field);
    });
  }

  it("TP-07 from_email acepta hasta 254 caracteres y rechaza 255", () => {
    // local@dominio.example con la longitud total pedida
    const build = (total: number) =>
      `${local(total - "@ejemplo.example".length)}@ejemplo.example`;
    expect(build(254)).toHaveLength(254);
    expect(() =>
      parseEmailPool([email({ from_email: build(254) })]),
    ).not.toThrow();
    expectRejected([email({ from_email: build(255) })], "from_email");
  });

  for (const invalid of [
    "",
    "sin-arroba",
    "@ejemplo.example",
    "ana@",
    "ana@ejemplo",
    "a b@ejemplo.example",
  ]) {
    it(`TP-07 from_email rechaza «${invalid}»`, () => {
      expectRejected([email({ from_email: invalid })], "from_email");
    });
  }

  for (const invalid of [
    "MAIL-1",
    "MAIL-0001",
    "mail-001",
    "MAIL001",
    "",
    " MAIL-001",
  ]) {
    it(`TP-07 id rechaza «${invalid}»`, () => {
      expectRejected([email({ id: invalid })], "id");
    });
  }
});

describe("parseEmailPool · fecha ISO con zona (CA-4)", () => {
  for (const valid of [
    "2026-02-02T08:58:00+01:00",
    "2026-02-02T07:58:00Z",
    "2026-02-02T08:58:00-05:00",
  ]) {
    it(`TP-07 received_at acepta ${valid}`, () => {
      expect(() =>
        parseEmailPool([email({ received_at: valid })]),
      ).not.toThrow();
    });
  }

  for (const invalid of [
    "2026-02-02T08:58:00",
    "2026-02-02",
    "2 de febrero de 2026",
    "2026-02-30T08:58:00+01:00",
    "2026-13-02T08:58:00+01:00",
    "",
  ]) {
    it(`TP-07 received_at rechaza «${invalid}»`, () => {
      expectRejected([email({ received_at: invalid })], "received_at");
    });
  }
});

describe("parseEmailPool · estricto (CA-5)", () => {
  it("TP-07 rechaza un campo de más y lo nombra", () => {
    expectRejected([email({ category: "Reservas" })], "category");
  });

  const fields = [
    "id",
    "received_at",
    "from_name",
    "from_email",
    "subject",
    "body",
  ];
  for (const field of fields) {
    it(`TP-07 rechaza un correo sin ${field}`, () => {
      const raw = email();
      delete raw[field];
      expectRejected([raw], field);
    });
  }

  it("TP-07 rechaza un campo de otro tipo", () => {
    expectRejected([email({ body: 42 })], "body");
  });

  it("TP-07 todo o nada: un correo malo en la posición 1 no deja pasar ninguno", () => {
    const raw = [email({}, "MAIL-001"), email({ subject: "" }, "MAIL-002")];
    const error = expectRejected(raw, "subject", 1);
    expect(error.message).toContain("1");
  });

  it("TP-07 un elemento que no es un objeto falla", () => {
    expect(captureError([null]).issues[0]?.index).toBe(0);
    expect(captureError(["texto"]).issues[0]?.index).toBe(0);
  });
});

describe("parseEmailPool · lista (CA-6)", () => {
  it("TP-07 rechaza dos correos con el mismo id", () => {
    const error = expectRejected(
      [email({}, "MAIL-001"), email({}, "MAIL-001")],
      "id",
      1,
    );
    expect(error.message).toContain("duplicado");
  });

  it("TP-07 rechaza un pool vacío", () => {
    expect(captureError([]).issues.length).toBeGreaterThan(0);
  });

  for (const notAList of [null, undefined, {}, "texto", 42]) {
    it(`TP-07 rechaza ${JSON.stringify(notAList) ?? "undefined"} porque no es una lista`, () => {
      expect(captureError(notAList).issues.length).toBeGreaterThan(0);
    });
  }
});

describe("EmailPoolError · sin contenido de los correos (CA-7)", () => {
  it("TP-07 el mensaje nombra posición, campo y motivo, y no el valor recibido", () => {
    const error = captureError([
      email({ from_email: SENTINEL, body: 42, subject: SENTINEL }),
    ]);
    expect(error.name).toBe("EmailPoolError");
    expect(error.message).toContain("from_email");
    expect(error.message).toContain("body");
    expect(error.message).not.toContain(SENTINEL);
  });

  it("TP-07 un campo de más no vuelca su valor", () => {
    const error = captureError([email({ extra: SENTINEL })]);
    expect(error.message).not.toContain(SENTINEL);
  });

  it("TP-07 un id duplicado solo nombra la posición, no el contenido del correo", () => {
    const error = captureError([
      email({ body: SENTINEL }, "MAIL-001"),
      email({ body: SENTINEL }, "MAIL-001"),
    ]);
    expect(error.message).not.toContain(SENTINEL);
  });
});

describe("módulo del esquema", () => {
  it("TP-07 no importa next ni nada de la base de datos", () => {
    const source = readFileSync(
      resolve(process.cwd(), "src/server/tickets/email-pool-schema.ts"),
      "utf8",
    );
    expect(source).not.toMatch(/from\s+["']next(\/[^"']*)?["']/);
    expect(source).not.toMatch(/supabase|server-only/);
  });
});
