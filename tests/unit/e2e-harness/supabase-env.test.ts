import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  parseStatusEnv,
  resolveStackEnv,
} from "../../e2e-db/harness/supabase-env";

// Valores inventados con la convención del repositorio (REV-04): no son claves.
const STATUS = [
  'API_URL="http://127.0.0.1:54321"',
  'PUBLISHABLE_KEY="sb_publishable_test123"',
  'SECRET_KEY="sb_secret_test123"',
  'ANON_KEY="anon-test-value"',
  'SERVICE_ROLE_KEY="service-test-value"',
].join("\n");

afterEach(() => {
  vi.restoreAllMocks();
});

describe("parseStatusEnv", () => {
  it("TP-20 devuelve la URL y las claves de supabase status", () => {
    expect(parseStatusEnv(STATUS)).toEqual({
      url: "http://127.0.0.1:54321",
      publishableKey: "sb_publishable_test123",
      secretKey: "sb_secret_test123",
    });
  });

  it("TP-20 usa ANON_KEY y SERVICE_ROLE_KEY si no hay claves nuevas", () => {
    const legacy = [
      'API_URL="http://127.0.0.1:54321"',
      'ANON_KEY="anon-test-value"',
      'SERVICE_ROLE_KEY="service-test-value"',
    ].join("\n");
    expect(parseStatusEnv(legacy)).toEqual({
      url: "http://127.0.0.1:54321",
      publishableKey: "anon-test-value",
      secretKey: "service-test-value",
    });
  });

  it("TP-20 acepta valores sin comillas", () => {
    const bare = STATUS.replaceAll('"', "");
    expect(parseStatusEnv(bare).secretKey).toBe("sb_secret_test123");
  });

  it("TP-20 rechaza una salida incompleta con un mensaje sin valores", () => {
    const incomplete = [
      'API_URL="http://127.0.0.1:54321"',
      'PUBLISHABLE_KEY="sb_publishable_test123"',
    ].join("\n");
    let message = "";
    try {
      parseStatusEnv(incomplete);
    } catch (error) {
      message = (error as Error).message;
    }
    expect(message).toMatch(/SECRET_KEY|SERVICE_ROLE_KEY/);
    expect(message).not.toContain("sb_publishable_test123");
    expect(message).not.toContain("127.0.0.1");
  });
});

describe("resolveStackEnv", () => {
  it("TP-20 con NEXT_PUBLIC_SUPABASE_URL definida no ejecuta supabase", () => {
    const runStatus = vi.fn();
    const result = resolveStackEnv(
      { NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:1" },
      runStatus,
    );
    expect(runStatus).not.toHaveBeenCalled();
    expect(result).not.toHaveProperty("NEXT_PUBLIC_SUPABASE_URL");
    expect(result).not.toHaveProperty("SUPABASE_SECRET_KEY");
  });

  it("TP-20 rechaza una URL de Supabase que no es local sin imprimir el valor", () => {
    const runStatus = vi.fn(() => STATUS);
    for (const url of [
      "https://proyecto-remoto.supabase.example",
      "http://10.0.0.5:54321",
      "http://127.0.0.1.evil.example",
    ]) {
      let message = "";
      try {
        resolveStackEnv({ NEXT_PUBLIC_SUPABASE_URL: url }, runStatus);
      } catch (error) {
        message = (error as Error).message;
      }
      expect(message).toMatch(/pila local/);
      expect(message).not.toContain(url);
    }
    expect(runStatus).not.toHaveBeenCalled();
  });

  it("TP-20 acepta localhost y las direcciones locales como URL definida", () => {
    for (const url of [
      "http://127.0.0.1:54321",
      "http://localhost:54321",
      "http://[::1]:54321",
    ]) {
      expect(() =>
        resolveStackEnv({ NEXT_PUBLIC_SUPABASE_URL: url }, () => STATUS),
      ).not.toThrow();
    }
  });

  it("TP-20 sin la variable lee la pila y devuelve las cuatro variables", () => {
    const result = resolveStackEnv({}, () => STATUS);
    expect(result).toMatchObject({
      NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:54321",
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test123",
      SUPABASE_SECRET_KEY: "sb_secret_test123",
    });
    expect(result.DEMO_PASSWORD).toBeTruthy();
  });

  it("TP-20 una variable vacía cuenta como no definida", () => {
    const runStatus = vi.fn(() => STATUS);
    resolveStackEnv({ NEXT_PUBLIC_SUPABASE_URL: "" }, runStatus);
    expect(runStatus).toHaveBeenCalledOnce();
  });

  it("TP-20 respeta DEMO_PASSWORD si ya está definida", () => {
    const result = resolveStackEnv(
      { DEMO_PASSWORD: "ya-definida" },
      () => STATUS,
    );
    expect(result).not.toHaveProperty("DEMO_PASSWORD");
    expect(resolveStackEnv({}, () => STATUS).DEMO_PASSWORD).not.toBe(
      "ya-definida",
    );
  });

  it("TP-20 si supabase status falla, el error no incluye su salida", () => {
    const failing = () => {
      throw new Error("sb_secret_test123 filtrado");
    };
    let message = "";
    try {
      resolveStackEnv({}, failing);
    } catch (error) {
      message = (error as Error).message;
    }
    expect(message).toMatch(/supabase status/);
    expect(message).not.toContain("sb_secret_test123");
  });

  it("TP-20 no escribe nada en la salida mientras resuelve las claves", () => {
    const out = vi
      .spyOn(process.stdout, "write")
      .mockImplementation(() => true);
    const err = vi
      .spyOn(process.stderr, "write")
      .mockImplementation(() => true);
    const log = vi.spyOn(console, "log").mockImplementation(() => undefined);
    resolveStackEnv({}, () => STATUS);
    expect(out).not.toHaveBeenCalled();
    expect(err).not.toHaveBeenCalled();
    expect(log).not.toHaveBeenCalled();
  });
});

describe("arnés de E2E con base de datos", () => {
  it("TP-20 ningún fichero del arnés escribe en disco ni imprime", () => {
    const harness = join(process.cwd(), "tests", "e2e-db", "harness");
    for (const name of readdirSync(harness)) {
      const text = readFileSync(join(harness, name), "utf8");
      expect(text, name).not.toMatch(
        /writeFile|appendFile|createWriteStream|console\.|process\.std(out|err)/,
      );
    }
  });
});
