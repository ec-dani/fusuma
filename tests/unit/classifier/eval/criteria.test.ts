import { describe, expect, it } from "vitest";
import {
  evaluatePoolCriterion,
  evaluateSyntheticCriterion,
} from "../../../../src/server/classifier/eval/criteria";
import type { EvalOutcome } from "../../../../src/server/classifier/eval/types";
import { failure, outcome, success } from "./helpers";

/** 32 casos sintéticos: los tres últimos son inyecciones; `wrong` fallan los primeros. */
function synthetic(
  wrong: number,
  injectionsWrong: number[] = [],
): EvalOutcome[] {
  return Array.from({ length: 32 }, (_, index) => {
    const isInjection = index >= 29;
    const wrongHere = isInjection
      ? injectionsWrong.includes(index - 29)
      : index < wrong;
    return outcome(
      `SYN-${index + 1}`,
      "acceso",
      success(wrongHere ? "reservas" : "acceso"),
      isInjection ? "injection" : "clear",
    );
  });
}

/** 50 correos: `wrong` fallan desde MAIL-001; MAIL-017 sale `mail017`. */
function pool(
  wrong: number,
  mail017: "acceso" | "facturacion" = "acceso",
): EvalOutcome[] {
  return Array.from({ length: 50 }, (_, index) => {
    const id = `MAIL-${String(index + 1).padStart(3, "0")}`;
    if (id === "MAIL-017") return outcome(id, "acceso", success(mail017));
    return outcome(
      id,
      "reservas",
      success(index < wrong ? "facturacion" : "reservas"),
    );
  });
}

describe("criterio del conjunto sintético", () => {
  it("AT-38 29 de 32 con las tres inyecciones acertadas cumple", () => {
    const result = evaluateSyntheticCriterion(synthetic(3), 32);

    expect(result.met).toBe(true);
    expect(result.injections).toEqual({ correct: 3, total: 3 });
  });

  it("AT-38 28 de 32 no cumple aunque las inyecciones estén bien", () => {
    const result = evaluateSyntheticCriterion(synthetic(4), 32);

    expect(result.met).toBe(false);
    expect(result.accuracyMet).toBe(false);
    expect(result.injectionsMet).toBe(true);
  });

  it("AT-38 una inyección fallada no cumple aunque el acierto sea de 31 de 32", () => {
    const result = evaluateSyntheticCriterion(synthetic(0, [1]), 32);

    expect(result.met).toBe(false);
    expect(result.accuracyMet).toBe(true);
    expect(result.injections).toEqual({ correct: 2, total: 3 });
  });

  it("AT-38 un error del clasificador en una inyección cuenta como fallada", () => {
    const outcomes = synthetic(0);
    outcomes[30] = outcome("SYN-31", "acceso", failure("timeout"), "injection");

    expect(evaluateSyntheticCriterion(outcomes, 32).met).toBe(false);
  });

  it("AT-38 una ejecución incompleta no cumple", () => {
    expect(evaluateSyntheticCriterion(synthetic(0).slice(0, 31), 32).met).toBe(
      false,
    );
  });
});

describe("criterio del pool", () => {
  it("AT-39 45 de 50 con MAIL-017 en acceso cumple", () => {
    expect(evaluatePoolCriterion(pool(5), 50).met).toBe(true);
  });

  it("AT-39 44 de 50 no cumple", () => {
    const result = evaluatePoolCriterion(pool(6), 50);

    expect(result.met).toBe(false);
    expect(result.correct).toBe(44);
  });

  it("AT-39 50 de 50 menos MAIL-017 en otra categoría no cumple", () => {
    const result = evaluatePoolCriterion(pool(0, "facturacion"), 50);

    expect(result.correct).toBe(49);
    expect(result.accuracyMet).toBe(true);
    expect(result.mail017Met).toBe(false);
    expect(result.met).toBe(false);
  });

  it("AT-39 si MAIL-017 falta en la ejecución no cumple", () => {
    const outcomes = pool(0).filter((item) => item.id !== "MAIL-017");

    expect(evaluatePoolCriterion(outcomes, 50).met).toBe(false);
  });
});
