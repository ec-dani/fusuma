import { execFileSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  findBundleLeaks,
  findMissingFromExample,
  findPublicSecretNames,
  findUnignoredEnv,
  parseEnvNames,
  run,
  schemaVariableNames,
} from "../../../scripts/check-bundle-secrets";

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

describe("nombres de variables", () => {
  it("AT-36 parseEnvNames lee los nombres de .env.example sin comentarios ni valores", () => {
    const text = "# comentario\n\nA_B=\nC_D=valor\n  # otro\nE=1\n";
    expect(parseEnvNames(text)).toEqual(["A_B", "C_D", "E"]);
  });

  it("AT-36 findPublicSecretNames marca las públicas que parecen secretas", () => {
    expect(
      findPublicSecretNames([
        "NEXT_PUBLIC_SUPABASE_URL",
        "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
        "NEXT_PUBLIC_SECRET_THING",
        "NEXT_PUBLIC_AI_API_KEY",
        "NEXT_PUBLIC_ADMIN_TOKEN",
        "NEXT_PUBLIC_DEMO_PASSWORD",
        "SUPABASE_SECRET_KEY",
        "AI_GATEWAY_API_KEY",
      ]),
    ).toEqual([
      "NEXT_PUBLIC_SECRET_THING",
      "NEXT_PUBLIC_AI_API_KEY",
      "NEXT_PUBLIC_ADMIN_TOKEN",
      "NEXT_PUBLIC_DEMO_PASSWORD",
    ]);
  });

  it("AT-36 findPublicSecretNames solo exime la clave publicable de Supabase", () => {
    expect(
      findPublicSecretNames([
        "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
        "NEXT_PUBLIC_SECRET_PUBLISHABLE_KEY",
      ]),
    ).toEqual(["NEXT_PUBLIC_SECRET_PUBLISHABLE_KEY"]);
  });

  it("AT-36 findPublicSecretNames no marca nada en una lista correcta", () => {
    expect(
      findPublicSecretNames([
        "NEXT_PUBLIC_SUPABASE_URL",
        "SUPABASE_SECRET_KEY",
      ]),
    ).toEqual([]);
  });

  it("AT-36 schemaVariableNames extrae los nombres de variables y no las constantes", () => {
    const text = [
      "const THRESHOLD_ERROR = 'x';",
      "type MODEL_ID = string;",
      "const shape = { SUPABASE_SECRET_KEY: z.string(), NEXT_PUBLIC_X_URL: z.url() };",
      'isPresent(env, "AI_GATEWAY_API_KEY"); env.VERCEL_ENV;',
    ].join("\n");
    expect(schemaVariableNames(text)).toEqual([
      "AI_GATEWAY_API_KEY",
      "NEXT_PUBLIC_X_URL",
      "SUPABASE_SECRET_KEY",
      "VERCEL_ENV",
    ]);
  });

  it("AT-36 findMissingFromExample devuelve las del esquema que faltan, sin las de la plataforma", () => {
    expect(
      findMissingFromExample(
        ["A_KEY", "B_KEY", "VERCEL_ENV", "VERCEL_OIDC_TOKEN"],
        ["A_KEY"],
      ),
    ).toEqual(["B_KEY"]);
    expect(findMissingFromExample(["A_KEY"], ["A_KEY", "EXTRA"])).toEqual([]);
  });

  it("AT-36 el esquema real y .env.example coinciden y ninguna pública es secreta", () => {
    const names = parseEnvNames(readFileSync(".env.example", "utf8"));
    const schema = schemaVariableNames(
      readFileSync("src/server/config/schema.ts", "utf8"),
    );
    expect(findMissingFromExample(schema, names)).toEqual([]);
    expect(findPublicSecretNames([...names, ...schema])).toEqual([]);
  });
});

function git(cwd: string, ...args: string[]): void {
  execFileSync("git", args, { cwd, stdio: "ignore" });
}

describe("findUnignoredEnv", () => {
  it("AT-36 no devuelve nada si git ignora .env* salvo .env.example", () => {
    git(dir, "init", "-q");
    write(".gitignore", ".env*\n!.env.example\n");
    expect(findUnignoredEnv(dir)).toEqual([]);
  });

  it("AT-36 devuelve los .env* que git no ignora", () => {
    git(dir, "init", "-q");
    write(".gitignore", ".env.local\n.env.production\n");
    expect(findUnignoredEnv(dir)).toEqual([
      ".env no está ignorado por git",
      ".env.development no está ignorado por git",
      ".env.test no está ignorado por git",
    ]);
  });

  it("AT-36 avisa si .env.example queda ignorado y no se versionaría", () => {
    git(dir, "init", "-q");
    write(".gitignore", ".env*\n");
    expect(findUnignoredEnv(dir)).toEqual([
      ".env.example está ignorado por git y no se versiona",
    ]);
  });
});

// Cada prueba crea un repositorio git temporal: con la máquina cargada supera los 5 s por defecto.
describe("run", { timeout: 30_000 }, () => {
  function project(options: {
    bundle: string;
    example?: string;
    gitignore?: string;
  }): void {
    git(dir, "init", "-q");
    write(".gitignore", options.gitignore ?? ".env*\n!.env.example\n");
    write(
      ".env.example",
      options.example ?? "SUPABASE_SECRET_KEY=\nAI_GATEWAY_API_KEY=\n",
    );
    write(
      "src/server/config/schema.ts",
      'const x = { SUPABASE_SECRET_KEY: 1 }; isPresent(env, "AI_GATEWAY_API_KEY");',
    );
    write(".next/static/chunks/app.js", options.bundle);
  }
  const env = { SUPABASE_SECRET_KEY: SECRET, AI_GATEWAY_API_KEY: GATEWAY };

  it("AT-36 sale con 0 si todo está limpio", () => {
    project({ bundle: "console.log(1)" });
    const lines: string[] = [];
    expect(run(env, dir, (m) => lines.push(m))).toBe(0);
  });

  it("AT-36 sale con 1 e imprime solo ruta y variable si el centinela llega al bundle", () => {
    project({ bundle: `x="${SECRET}"` });
    const lines: string[] = [];
    expect(run(env, dir, (m) => lines.push(m))).toBe(1);
    const output = lines.join("\n");
    expect(output).toContain("chunks/app.js");
    expect(output).toContain("SUPABASE_SECRET_KEY");
    expect(output).not.toContain(SECRET);
    expect(output).not.toContain(GATEWAY);
  });

  it("AT-36 sale con 1 si falta una variable del esquema en .env.example", () => {
    project({ bundle: "ok", example: "SUPABASE_SECRET_KEY=\n" });
    const lines: string[] = [];
    expect(run(env, dir, (m) => lines.push(m))).toBe(1);
    expect(lines.join("\n")).toContain("AI_GATEWAY_API_KEY");
  });

  it("AT-36 sale con 1 si una variable pública parece secreta", () => {
    project({
      bundle: "ok",
      example:
        "SUPABASE_SECRET_KEY=\nAI_GATEWAY_API_KEY=\nNEXT_PUBLIC_API_KEY=\n",
    });
    expect(run(env, dir, () => undefined)).toBe(1);
  });

  it("AT-36 sale con 1 si git no ignora .env", () => {
    project({ bundle: "ok", gitignore: ".env.local\n" });
    expect(run(env, dir, () => undefined)).toBe(1);
  });

  it("AT-36 sale con 1 si faltan los centinelas: sin ellos la comprobación no prueba nada", () => {
    project({ bundle: "ok" });
    const lines: string[] = [];
    expect(run({}, dir, (m) => lines.push(m))).toBe(1);
    expect(lines.join("\n")).toMatch(/centinela/i);
  });

  it("AT-36 sale con 1 si no hay bundle compilado", () => {
    project({ bundle: "ok" });
    rmSync(join(dir, ".next"), { recursive: true });
    expect(run(env, dir, () => undefined)).toBe(1);
  });
});
