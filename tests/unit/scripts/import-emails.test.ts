import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { main } from "../../../scripts/import-emails";
import type {
  ImportReport,
  ImportResult,
} from "../../../src/server/tickets/import-emails";

const SECRET = "sb_secret_test123";
const URL = "http://127.0.0.1:54321";

const env = {
  NEXT_PUBLIC_SUPABASE_URL: URL,
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_prueba",
  SUPABASE_SECRET_KEY: SECRET,
  CLASSIFIER_MODE: "fake",
};

const report: ImportReport = {
  read: 3,
  created: 2,
  skipped: 1,
  classified: 2,
  failed: 0,
  alreadyClassified: 0,
  notSaved: 0,
  notAttempted: 0,
  stoppedBy: null,
  durationMs: 1234,
};

function setup(result: ImportResult | Error = { ok: true, report }) {
  const out: string[] = [];
  const err: string[] = [];
  const createDb = vi.fn(() => ({}) as never);
  const createClassifier = vi.fn(() => ({ classify: vi.fn() }));
  const run = vi.fn(async () => {
    if (result instanceof Error) throw result;
    return result;
  });
  const pool = [
    {
      id: "MAIL-001",
      received_at: "2026-02-02T08:58:00+01:00",
      from_name: "Marta Privada",
      from_email: "marta.privada@example.com",
      subject: "Asunto privado del correo",
      body: "Cuerpo privado del correo",
    },
  ];
  const deps = {
    createDb,
    createClassifier,
    run,
    loadPool: () => pool,
    stdout: (text: string) => void out.push(text),
    stderr: (text: string) => void err.push(text),
  };
  return {
    deps,
    createDb,
    createClassifier,
    run,
    stdout: () => out.join(""),
    stderr: () => err.join(""),
  };
}

describe("script import:emails", () => {
  it("AT-04 CLI: construye su cliente de sistema, importa con el servicio y sale con 0", async () => {
    const s = setup();

    const code = await main([], env, s.deps);

    expect(code).toBe(0);
    expect(s.createDb).toHaveBeenCalledTimes(1);
    expect(s.createDb).toHaveBeenCalledWith({ url: URL, secretKey: SECRET });
    expect(s.run).toHaveBeenCalledTimes(1);
    const out = s.stdout();
    expect(out).toContain(`Destino: ${URL}`);
    for (const line of [
      "Correos leídos: 3",
      "Tickets creados: 2",
      "Ya existían: 1",
      "Clasificados: 2",
      "Duración: 1234 ms",
    ]) {
      expect(out).toContain(line);
    }
    expect(out + s.stderr()).not.toContain(SECRET);

    const source = readFileSync("scripts/import-emails.ts", "utf8");
    const imports = source
      .split("\n")
      .filter((line) =>
        /^\s*(import|export)\b.*\bfrom\b|^\s*import\s+["']/.test(line),
      );
    expect(imports.join("\n")).not.toMatch(/server-only|["']next[/"']/);
  });

  it("AT-04 CLI: un config_error del servicio imprime el informe, avisa y sale con 1", async () => {
    const cut = setup({
      ok: true,
      report: {
        ...report,
        classified: 0,
        notAttempted: 2,
        stoppedBy: "config_error",
      },
    });

    expect(await main([], env, cut.deps)).toBe(1);
    expect(cut.stdout()).toContain("Corte: config_error");
    expect(cut.stderr()).toMatch(/config_error/);
    expect(cut.stderr()).toMatch(/pendientes/);

    const failed = setup({
      ok: true,
      report: { ...report, classified: 1, failed: 1 },
    });
    expect(await main([], env, failed.deps)).toBe(0);
    expect(failed.stdout()).toContain("Fallidos: 1");
  });

  it("AT-04 CLI: un entorno incompleto nombra las variables sin valores y sale con 2", async () => {
    const s = setup();
    const incomplete: Record<string, string | undefined> = { ...env };
    delete incomplete.NEXT_PUBLIC_SUPABASE_URL;

    const code = await main(
      [],
      { ...incomplete, CLASSIFIER_MODE: "otro" },
      s.deps,
    );

    expect(code).toBe(2);
    const err = s.stderr();
    expect(err).toContain("NEXT_PUBLIC_SUPABASE_URL");
    expect(err).toContain("CLASSIFIER_MODE");
    expect(err).not.toContain(SECRET);
    expect(s.createDb).not.toHaveBeenCalled();
    expect(s.createClassifier).not.toHaveBeenCalled();
    expect(s.run).not.toHaveBeenCalled();
  });

  it("AT-04 CLI: un error del servicio o una excepción dan un mensaje genérico y salen con 2", async () => {
    const generic = /No se ha podido completar la importación/;
    for (const result of [
      { ok: false, error: "database_error" } as const,
      { ok: false, error: "invalid_input" } as const,
      new Error(`fallo con ${SECRET} y Asunto privado del correo`),
    ]) {
      const s = setup(result);

      const code = await main([], env, s.deps);

      expect(code).toBe(2);
      expect(s.stderr()).toMatch(generic);
      expect(s.stdout() + s.stderr()).not.toMatch(
        /privado|database_error|invalid_input|sb_secret/,
      );
    }
  });

  it("AT-04 CLI: la salida no contiene asuntos, cuerpos ni direcciones de los correos", async () => {
    const s = setup({
      ok: true,
      report: {
        ...report,
        classified: 1,
        failed: 1,
        stoppedBy: "config_error",
      },
    });

    await main([], env, s.deps);

    const all = s.stdout() + s.stderr();
    expect(all).not.toMatch(
      /Asunto privado|Cuerpo privado|marta\.privada|Marta Privada|MAIL-001/,
    );
  });

  it("AT-04 CLI: el destino se imprime antes de llamar al servicio y solo con su origen, sin credenciales de la URL", async () => {
    const s = setup();
    const seenAtRun: string[] = [];
    s.deps.run.mockImplementation(async () => {
      seenAtRun.push(s.stdout());
      return { ok: true, report };
    });

    const code = await main(
      [],
      {
        ...env,
        NEXT_PUBLIC_SUPABASE_URL:
          "https://usuario:clave@proyecto.supabase.co/rest/v1?x=1",
      },
      s.deps,
    );

    expect(code).toBe(0);
    expect(seenAtRun[0]).toBe("Destino: https://proyecto.supabase.co\n");
    expect(s.stdout() + s.stderr()).not.toMatch(/usuario|clave|rest\/v1/);
  });

  it("AT-04 CLI: un argumento de más sale con 2", async () => {
    const s = setup();

    expect(await main(["--json"], env, s.deps)).toBe(2);
    expect(s.stderr()).toMatch(/no admite argumentos/);
    expect(s.run).not.toHaveBeenCalled();
  });
});

describe("script import:emails: ritmo CLASSIFIER_RATE_PER_MINUTE", () => {
  const perMinuteOf = (s: ReturnType<typeof setup>) =>
    (
      (s.createClassifier.mock.calls[0] as unknown[])[1] as {
        perMinute?: number;
      }
    ).perMinute;

  it("AT-04 CLI: con la variable válida pasa perMinute al clasificador", async () => {
    const s = setup();

    const code = await main(
      [],
      { ...env, CLASSIFIER_RATE_PER_MINUTE: "4" },
      s.deps,
    );

    expect(code).toBe(0);
    expect(perMinuteOf(s)).toBe(4);
  });

  it("AT-04 CLI: sin la variable no hay ritmo", async () => {
    const s = setup();

    expect(await main([], env, s.deps)).toBe(0);
    expect(perMinuteOf(s)).toBeUndefined();
  });

  it.each(["0", "61", "4.5", " 4", "04", "", "cuatro"])(
    "AT-04 CLI: el valor %j sale con 2 nombrando solo la variable, antes del destino y de escribir nada",
    async (value) => {
      const s = setup();

      const code = await main(
        [],
        { ...env, CLASSIFIER_RATE_PER_MINUTE: value },
        s.deps,
      );

      expect(code).toBe(2);
      expect(s.stderr()).toContain("CLASSIFIER_RATE_PER_MINUTE");
      expect(s.stdout()).toBe("");
      expect(s.createDb).not.toHaveBeenCalled();
      expect(s.createClassifier).not.toHaveBeenCalled();
      expect(s.run).not.toHaveBeenCalled();
    },
  );
});
