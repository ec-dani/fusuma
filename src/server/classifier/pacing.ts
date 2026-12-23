import type { Classifier } from "./contract";

export type PacingDeps = {
  /** Peticiones por minuto permitidas: entero de 1 a 60. */
  perMinute: number;
  sleep: (ms: number) => Promise<void>;
  now: () => number;
};

/** Validación común de `perMinute` (CHG-014). */
export function isValidPerMinute(value: number): boolean {
  return Number.isInteger(value) && value >= 1 && value <= 60;
}

/**
 * Lee `CLASSIFIER_RATE_PER_MINUTE` (solo la leen los dos scripts): sin definir,
 * sin ritmo; si está definida, debe ser un entero de 1 a 60 sin espacios ni ceros
 * a la izquierda. Si no, lanza un error sin copiar el valor.
 */
export function parseRatePerMinute(
  value: string | undefined,
): number | undefined {
  if (value === undefined) return undefined;
  if (!/^[1-9]\d?$/.test(value) || !isValidPerMinute(Number(value))) {
    throw new RangeError("CLASSIFIER_RATE_PER_MINUTE no es válida.");
  }
  return Number(value);
}

/**
 * Separa el inicio de cada intento `60000 / perMinute` ms (AI_SPECIFICATION §7,
 * «Ritmo opcional»). El hueco se reserva de forma síncrona, así que vale con
 * varias llamadas simultáneas. Tras un tiempo ocioso, sale sin espera.
 */
export function withPacing(attempt: Classifier, deps: PacingDeps): Classifier {
  if (!isValidPerMinute(deps.perMinute)) {
    throw new RangeError("perMinute debe ser un entero de 1 a 60.");
  }
  const interval = 60000 / deps.perMinute;
  let next = 0;
  return {
    async classify(input, context) {
      const now = deps.now();
      const start = Math.max(now, next);
      next = start + interval;
      if (start > now) await deps.sleep(start - now);
      return attempt.classify(input, context);
    },
  };
}
