import { describe, expect, it } from "vitest";

import { ConfigError, parseClassifierConfig } from "@/server/config/schema";

type TestEnv = Record<string, string | undefined>;

const liveEnv: TestEnv = {
  CLASSIFIER_MODEL: "openai/gpt-5-mini",
  AI_GATEWAY_API_KEY: "clave-de-prueba",
};

function captureConfigError(fn: () => unknown): ConfigError {
  try {
    fn();
  } catch (error) {
    if (error instanceof ConfigError) return error;
    throw error;
  }
  throw new Error("Se esperaba un ConfigError y no se lanzó nada");
}

function expectRejected(env: TestEnv, variable: string): void {
  const error = captureConfigError(() => parseClassifierConfig(env));
  expect(error.variables).toEqual([variable]);
  expect(error.message).toContain(variable);
}

describe("parseClassifierConfig · modelo (AT-43)", () => {
  it("AT-43 en live sin CLASSIFIER_MODEL no arranca y nombra la variable", () => {
    expectRejected({ AI_GATEWAY_API_KEY: "clave" }, "CLASSIFIER_MODEL");
  });

  for (const model of ["gpt-5", "anthropic/", "/modelo", "Anthropic/claude"]) {
    it(`AT-43 rechaza CLASSIFIER_MODEL «${model}» sin la forma creador/modelo`, () => {
      expectRejected(
        { ...liveEnv, CLASSIFIER_MODEL: model },
        "CLASSIFIER_MODEL",
      );
    });
  }

  for (const model of ["anthropic/claude-x.1", "openai/gpt-5-mini"]) {
    it(`AT-43 acepta CLASSIFIER_MODEL «${model}» y lo devuelve`, () => {
      const config = parseClassifierConfig({
        ...liveEnv,
        CLASSIFIER_MODEL: model,
      });
      expect(config.mode).toBe("live");
      expect(config.model).toBe(model);
    });
  }
});

describe("parseClassifierConfig · modo falso (AT-43, DP-04)", () => {
  it("AT-43 CLASSIFIER_MODE=fake con VERCEL_ENV=production no arranca", () => {
    expectRejected(
      { CLASSIFIER_MODE: "fake", VERCEL_ENV: "production" },
      "CLASSIFIER_MODE",
    );
  });

  it("AT-43 fake con NODE_ENV=production y sin VERCEL_ENV arranca (next start local)", () => {
    const config = parseClassifierConfig({
      CLASSIFIER_MODE: "fake",
      NODE_ENV: "production",
    });
    expect(config).toMatchObject({ mode: "fake", model: null });
  });

  it("AT-43 fake con VERCEL_ENV=preview arranca", () => {
    const config = parseClassifierConfig({
      CLASSIFIER_MODE: "fake",
      VERCEL_ENV: "preview",
    });
    expect(config.mode).toBe("fake");
  });

  it("AT-43 fake acepta un modelo válido y valida su forma si se da", () => {
    expect(
      parseClassifierConfig({
        CLASSIFIER_MODE: "fake",
        CLASSIFIER_MODEL: "openai/gpt-5",
      }).model,
    ).toBe("openai/gpt-5");
    expectRejected(
      { CLASSIFIER_MODE: "fake", CLASSIFIER_MODEL: "gpt-5" },
      "CLASSIFIER_MODEL",
    );
  });
});

describe("parseClassifierConfig · AI_GATEWAY_API_KEY (TP-15, DA-1)", () => {
  const withoutKey: TestEnv = { CLASSIFIER_MODEL: "openai/gpt-5-mini" };

  for (const vercelEnv of ["production", "preview"]) {
    it(`TP-15 en live acepta la falta de clave con VERCEL_ENV=${vercelEnv} (OIDC)`, () => {
      expect(
        parseClassifierConfig({ ...withoutKey, VERCEL_ENV: vercelEnv }).mode,
      ).toBe("live");
    });
  }

  it("TP-15 en live sin clave, fuera de Vercel y sin token OIDC, nombra AI_GATEWAY_API_KEY", () => {
    expectRejected(withoutKey, "AI_GATEWAY_API_KEY");
  });

  it("TP-15 VERCEL_ENV=development no exime de la clave", () => {
    expectRejected(
      { ...withoutKey, VERCEL_ENV: "development" },
      "AI_GATEWAY_API_KEY",
    );
  });

  it("TP-15 VERCEL=1 sin VERCEL_ENV de despliegue no exime de la clave", () => {
    expectRejected({ ...withoutKey, VERCEL: "1" }, "AI_GATEWAY_API_KEY");
  });

  it("TP-15 en live acepta el token de vercel env pull en lugar de la clave", () => {
    expect(
      parseClassifierConfig({
        ...withoutKey,
        VERCEL_OIDC_TOKEN: "token-inventado",
      }).mode,
    ).toBe("live");
  });

  it("TP-15 en fake la clave nunca es obligatoria", () => {
    expect(parseClassifierConfig({ CLASSIFIER_MODE: "fake" }).mode).toBe(
      "fake",
    );
  });

  it("TP-15 la clave no forma parte de la configuración devuelta", () => {
    expect(JSON.stringify(parseClassifierConfig(liveEnv))).not.toContain(
      "clave-de-prueba",
    );
  });
});

describe("parseClassifierConfig · valores por defecto y rangos (DA-3)", () => {
  it("TP-21 con solo lo obligatorio aplica los valores por defecto", () => {
    expect(parseClassifierConfig(liveEnv)).toEqual({
      mode: "live",
      model: "openai/gpt-5-mini",
      reasoning: "low",
      concurrency: 5,
      lowConfidenceThreshold: 0.7,
    });
  });

  it("TP-21 con las variables del clasificador vacías aplica los valores por defecto", () => {
    const empty: TestEnv = {
      CLASSIFIER_MODE: "",
      CLASSIFIER_REASONING: "",
      CLASSIFIER_CONCURRENCY: "",
      LOW_CONFIDENCE_THRESHOLD: "",
      AI_GATEWAY_API_KEY: "clave",
    };
    expect(
      parseClassifierConfig({ ...empty, CLASSIFIER_MODEL: "openai/gpt-5" }),
    ).toMatchObject({
      mode: "live",
      reasoning: "low",
      concurrency: 5,
      lowConfidenceThreshold: 0.7,
    });
    expectRejected({ ...empty, CLASSIFIER_MODEL: "" }, "CLASSIFIER_MODEL");
  });

  it("TP-21 rechaza un modo desconocido", () => {
    expectRejected({ ...liveEnv, CLASSIFIER_MODE: "mock" }, "CLASSIFIER_MODE");
  });

  it("TP-21 rechaza un razonamiento desconocido", () => {
    expectRejected(
      { ...liveEnv, CLASSIFIER_REASONING: "extreme" },
      "CLASSIFIER_REASONING",
    );
  });

  for (const reasoning of [
    "provider-default",
    "none",
    "minimal",
    "low",
    "medium",
    "high",
    "xhigh",
    "max",
  ]) {
    it(`TP-21 acepta el razonamiento ${reasoning}`, () => {
      expect(
        parseClassifierConfig({ ...liveEnv, CLASSIFIER_REASONING: reasoning })
          .reasoning,
      ).toBe(reasoning);
    });
  }

  for (const concurrency of ["0", "21", "2.5", "cinco"]) {
    it(`TP-21 rechaza CLASSIFIER_CONCURRENCY=${concurrency}`, () => {
      expectRejected(
        { ...liveEnv, CLASSIFIER_CONCURRENCY: concurrency },
        "CLASSIFIER_CONCURRENCY",
      );
    });
  }

  for (const [raw, expected] of [
    ["1", 1],
    ["20", 20],
  ] as const) {
    it(`TP-21 acepta CLASSIFIER_CONCURRENCY=${raw}`, () => {
      expect(
        parseClassifierConfig({ ...liveEnv, CLASSIFIER_CONCURRENCY: raw })
          .concurrency,
      ).toBe(expected);
    });
  }

  for (const threshold of ["0", "1", "alto"]) {
    it(`TP-21 rechaza LOW_CONFIDENCE_THRESHOLD=${threshold}`, () => {
      expectRejected(
        { ...liveEnv, LOW_CONFIDENCE_THRESHOLD: threshold },
        "LOW_CONFIDENCE_THRESHOLD",
      );
    });
  }

  it("TP-21 acepta LOW_CONFIDENCE_THRESHOLD=0.5", () => {
    expect(
      parseClassifierConfig({ ...liveEnv, LOW_CONFIDENCE_THRESHOLD: "0.5" })
        .lowConfidenceThreshold,
    ).toBe(0.5);
  });

  it("TP-21 un solo error nombra todas las variables inválidas sin sus valores", () => {
    const error = captureConfigError(() =>
      parseClassifierConfig({
        CLASSIFIER_MODEL: "centinela-sin-barra",
        CLASSIFIER_CONCURRENCY: "centinela-concurrencia",
      }),
    );
    expect(error.variables).toEqual([
      "CLASSIFIER_MODEL",
      "CLASSIFIER_CONCURRENCY",
      "AI_GATEWAY_API_KEY",
    ]);
    expect(error.message).not.toContain("centinela");
  });
});
