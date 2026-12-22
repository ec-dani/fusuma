import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { findBundleLeaks } from "../../../scripts/check-bundle-secrets";

// Valores inventados para la prueba: no son claves (el escáner REV-04 no los reconoce).
const SECRET = "sb_secret_" + "a1b2c3d4e5f6a7b8c9d0";
const GATEWAY = "g".repeat(8) + "h1i2j3k4l5m6n7o8";
const SENTINELS = {
  SUPABASE_SECRET_KEY: SECRET,
  AI_GATEWAY_API_KEY: GATEWAY,
};

let dir: string;

function write(relative: string, content: string): void {
  const path = join(dir, relative);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content);
}

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "bundle-"));
});
afterEach(() => {
  rmSync(dir, { recursive: true, force: true });
});

describe("findBundleLeaks", () => {
  it("AT-36 un bundle limpio no devuelve nada", () => {
    write("chunks/app.js", 'console.log("hola");');
    write("css/app.css", "body{color:red}");
    expect(findBundleLeaks(dir, SENTINELS)).toEqual([]);
  });

  it.each([".js", ".map", ".css", ".json"])(
    "AT-36 detecta el centinela en un fichero %s de una subcarpeta",
    (extension) => {
      write(`chunks/a/b/app${extension}`, `x="${SECRET}";`);
      expect(findBundleLeaks(dir, SENTINELS)).toEqual([
        { file: `chunks/a/b/app${extension}`, variable: "SUPABASE_SECRET_KEY" },
      ]);
    },
  );

  it("AT-36 detecta el centinela escapado como JSON", () => {
    const tricky = 'sb_secret_ab"cd\\ef' + "1234567890";
    write("chunks/data.json", JSON.stringify({ k: tricky }));
    expect(findBundleLeaks(dir, { SUPABASE_SECRET_KEY: tricky })).toEqual([
      { file: "chunks/data.json", variable: "SUPABASE_SECRET_KEY" },
    ]);
  });

  it("AT-36 devuelve una entrada por variable y fichero, ordenadas, sin el valor", () => {
    write("b.js", `${SECRET} ${GATEWAY}`);
    write("a.js", GATEWAY);
    const leaks = findBundleLeaks(dir, SENTINELS);
    expect(leaks).toEqual([
      { file: "a.js", variable: "AI_GATEWAY_API_KEY" },
      { file: "b.js", variable: "AI_GATEWAY_API_KEY" },
      { file: "b.js", variable: "SUPABASE_SECRET_KEY" },
    ]);
    expect(JSON.stringify(leaks)).not.toContain(SECRET);
    expect(JSON.stringify(leaks)).not.toContain(GATEWAY);
  });

  it("AT-36 ignora centinelas vacíos, ausentes o de menos de 16 caracteres", () => {
    write("app.js", "abc 123456789012345 corto");
    expect(
      findBundleLeaks(dir, {
        SUPABASE_SECRET_KEY: "",
        AI_GATEWAY_API_KEY: undefined,
        OTRA: "abc",
        MAS: "123456789012345",
      }),
    ).toEqual([]);
  });

  it("AT-36 acepta un centinela de exactamente 16 caracteres", () => {
    const sixteen = "0123456789abcdef";
    write("app.js", `x=${sixteen}`);
    expect(findBundleLeaks(dir, { K: sixteen })).toEqual([
      { file: "app.js", variable: "K" },
    ]);
  });

  it("AT-36 no lee ficheros que no son de texto del bundle", () => {
    write("media/font.woff2", SECRET);
    write("media/logo.png", SECRET);
    expect(findBundleLeaks(dir, SENTINELS)).toEqual([]);
  });

  it("AT-36 falla si el directorio del bundle no existe", () => {
    expect(() => findBundleLeaks(join(dir, "no-existe"), SENTINELS)).toThrow(
      /no existe/,
    );
  });
});
