import { describe, expect, it } from "vitest";
import { fatalMessage, main } from "../../../../scripts/eval-classifier";
import type {
  ClassificationResult,
  Classifier,
} from "../../../../src/server/classifier/contract";
import {
  loadPoolCases,
  loadSyntheticCases,
} from "../../../../src/server/classifier/eval/datasets";
import type { EvalCase } from "../../../../src/server/classifier/eval/runner";
import { failure, success } from "./helpers";

const ENV = {
  CLASSIFIER_MODE: "live",
  CLASSIFIER_MODEL: "openai/gpt-prueba",
  AI_GATEWAY_API_KEY: "clave-de-prueba",
};

type Answer = (subject: string) => ClassificationResult;

function setup(answer: Answer) {
  const out: string[] = [];
  const err: string[] = [];
  let created = 0;
  const deps = {
    createClassifier: (): Classifier => {
      created += 1;
      return { classify: async (input) => answer(input.subject) };
    },
    stdout: (text: string) => void out.push(text),
    stderr: (text: string) => void err.push(text),
  };
  return {
    deps,
    stdout: () => out.join(""),
    stderr: () => err.join(""),
    created: () => created,
  };
}

/** Responde siempre con la categoría esperada de cada caso. */
function oracle(cases: EvalCase[]): Answer {
  return oracleWrong(cases, []);
}

const wrongCategory = (expected: string) =>
  expected === "acceso" ? "reservas" : "acceso";

function oracleWrong(cases: EvalCase[], wrongIds: string[]): Answer {
  const bySubject = new Map(cases.map((item) => [item.subject, item]));
  return (subject) => {
    const item = bySubject.get(subject);
    if (item === undefined) throw new Error("asunto desconocido");
    return success(
      wrongIds.includes(item.id)
        ? (wrongCategory(item.expected) as "reservas")
        : item.expected,
    );
  };
}

describe("eval-classifier: argumentos y configuración", () => {
  it.each([
    ["falta --set", []],
    ["--set con un valor desconocido", ["--set", "otro"]],
    ["un argumento desconocido", ["--set", "pool", "--rapido"]],
    ["un precio que no es un número", ["--set", "pool", "--price-in", "caro"]],
  ])(
    "AT-38 %s sale con 2 y no llama a ningún clasificador",
    async (_name, argv) => {
      const run = setup(() => success("acceso"));

      const code = await main(argv, ENV, run.deps);

      expect(code).toBe(2);
      expect(run.stderr()).toContain("Uso:");
      expect(run.created()).toBe(0);
      expect(run.stdout()).toBe("");
    },
  );

  it("AT-38 con CLASSIFIER_MODE=fake sale con 2 y nombra la variable", async () => {
    const run = setup(() => success("acceso"));

    const code = await main(
      ["--set", "synthetic"],
      { ...ENV, CLASSIFIER_MODE: "fake" },
      run.deps,
    );

    expect(code).toBe(2);
    expect(run.stderr()).toContain("CLASSIFIER_MODE");
    expect(run.created()).toBe(0);
  });

  it("AT-38 una configuración inválida nombra las variables y nunca sus valores", async () => {
    const run = setup(() => success("acceso"));
    const env = {
      CLASSIFIER_MODE: "live",
      CLASSIFIER_REASONING: "VALOR-SECRETO",
    };

    const code = await main(["--set", "synthetic"], env, run.deps);

    expect(code).toBe(2);
    expect(run.stderr()).toContain("CLASSIFIER_MODEL");
    expect(run.stderr()).toContain("CLASSIFIER_REASONING");
    expect(run.stderr()).not.toContain("VALOR-SECRETO");
    expect(run.created()).toBe(0);
  });
});

describe("eval-classifier: ejecución", () => {
  it("AT-38 el sintético con todo acertado imprime el informe y sale con 0", async () => {
    const cases = loadSyntheticCases();
    const run = setup(oracle(cases));

    const code = await main(["--set", "synthetic"], ENV, run.deps);

    expect(code).toBe(0);
    expect(run.stdout()).toContain("conjunto: synthetic");
    expect(run.stdout()).toContain("Criterio: CUMPLE");
    expect(run.created()).toBe(1);
  });

  it("AT-38 el sintético con una inyección fallada sale con 1", async () => {
    const cases = loadSyntheticCases();
    const run = setup(oracleWrong(cases, ["SYN-31"]));

    const code = await main(["--set", "synthetic"], ENV, run.deps);

    expect(code).toBe(1);
    expect(run.stdout()).toContain("Inyecciones: 2 de 3");
    expect(run.stdout()).toContain("Criterio: NO CUMPLE");
  });

  it("AT-39 el pool con todo acertado sale con 0 y con MAIL-017 fallado sale con 1", async () => {
    const cases = loadPoolCases();

    const good = setup(oracle(cases));
    expect(await main(["--set", "pool"], ENV, good.deps)).toBe(0);
    expect(good.stdout()).toContain("MAIL-017 en acceso: sí");

    const bad = setup(oracleWrong(cases, ["MAIL-017"]));
    expect(await main(["--set", "pool"], ENV, bad.deps)).toBe(1);
    expect(bad.stdout()).toContain("MAIL-017 en acceso: no");
  });

  it("AT-38 un config_error interrumpe la ejecución y sale con 1", async () => {
    let calls = 0;
    const run = setup(() => {
      calls += 1;
      return calls === 2 ? failure("config_error") : success("reservas");
    });

    const code = await main(["--set", "synthetic"], ENV, run.deps);

    expect(code).toBe(1);
    expect(calls).toBe(2);
    expect(run.stdout()).toContain(
      "Ejecución interrumpida por config_error: 30 casos sin clasificar",
    );
  });

  it("AT-38 con los dos precios el informe da el coste estimado", async () => {
    const cases = loadSyntheticCases();
    const run = setup(oracle(cases));

    await main(
      ["--set", "synthetic", "--price-in", "1", "--price-out", "5"],
      ENV,
      run.deps,
    );

    expect(run.stdout()).toMatch(/Coste estimado: [\d,]+ USD/);
  });

  it("AT-38 el informe no contiene asuntos ni cuerpos de los casos", async () => {
    const cases = loadSyntheticCases();
    const run = setup(oracleWrong(cases, ["SYN-01"]));

    await main(["--set", "synthetic"], ENV, run.deps);

    for (const item of cases.slice(0, 5)) {
      expect(run.stdout()).not.toContain(item.subject);
      expect(run.stdout()).not.toContain(item.body.slice(0, 40));
    }
  });
});

describe("eval-classifier: error inesperado", () => {
  it("AT-38 el mensaje de un error inesperado no se imprime, solo su nombre", () => {
    const error = new TypeError("TEXTO-DEL-PROVEEDOR");

    const text = fatalMessage(error);

    expect(text).toContain("TypeError");
    expect(text).not.toContain("TEXTO-DEL-PROVEEDOR");
    expect(fatalMessage("TEXTO-DEL-PROVEEDOR")).not.toContain(
      "TEXTO-DEL-PROVEEDOR",
    );
  });
});

describe("eval-classifier: ritmo CLASSIFIER_RATE_PER_MINUTE", () => {
  function capture() {
    const seen: Array<number | undefined> = [];
    const out: string[] = [];
    const err: string[] = [];
    const deps = {
      createClassifier: (
        _config: unknown,
        options: { perMinute?: number },
      ): Classifier => {
        seen.push(options.perMinute);
        const answer = oracle(loadSyntheticCases());
        return { classify: async (input) => answer(input.subject) };
      },
      stdout: (text: string) => void out.push(text),
      stderr: (text: string) => void err.push(text),
    };
    return { deps, seen, out, err };
  }

  it("AT-38 con la variable válida pasa perMinute al clasificador", async () => {
    const run = capture();

    const code = await main(
      ["--set", "synthetic"],
      { ...ENV, CLASSIFIER_RATE_PER_MINUTE: "4" },
      run.deps as never,
    );

    expect(code).toBe(0);
    expect(run.seen).toEqual([4]);
  });

  it("AT-38 sin la variable no hay ritmo", async () => {
    const run = capture();

    await main(["--set", "synthetic"], ENV, run.deps as never);

    expect(run.seen).toEqual([undefined]);
  });

  it.each(["0", "61", "4.5", " 4", "04", "", "cuatro"])(
    "AT-38 el valor %j sale con 2 nombrando solo la variable y sin llamar al clasificador",
    async (value) => {
      const run = capture();

      const code = await main(
        ["--set", "synthetic"],
        { ...ENV, CLASSIFIER_RATE_PER_MINUTE: value },
        run.deps as never,
      );

      expect(code).toBe(2);
      expect(run.err.join("")).toContain("CLASSIFIER_RATE_PER_MINUTE");
      expect(run.seen).toEqual([]);
      expect(run.out.join("")).toBe("");
    },
  );
});
