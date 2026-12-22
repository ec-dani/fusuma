// Formato de presentación de valores del dominio (T6-06, DD-7). Puro: sin Next ni E/S.
const CONFIDENCE = new Intl.NumberFormat("es-ES", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Confianza del modelo con dos decimales y coma («0,92»); `—` si no es un número finito. */
export function formatConfidence(value: number): string {
  return Number.isFinite(value) ? CONFIDENCE.format(value) : "—";
}
