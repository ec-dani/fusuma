// Fechas de interfaz (RNF-12, DD-4 de T6-01): siempre en Europe/Madrid, con el cambio de hora que
// resuelve la base de datos de zonas horarias del motor. Puro: sin Next ni dependencias.

const TIME_ZONE = "Europe/Madrid";
const INVALID = "—";

const DATE_TIME = new Intl.DateTimeFormat("es-ES", {
  timeZone: TIME_ZONE,
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

const DATE_ONLY = new Intl.DateTimeFormat("es-ES", {
  timeZone: TIME_ZONE,
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

function toDate(value: string | Date): Date | null {
  const date = typeof value === "string" ? new Date(value) : value;
  return Number.isNaN(date.getTime()) ? null : date;
}

/** `15/01/2026 13:00`; `—` si el valor no es una fecha. */
export function formatDateTime(value: string | Date): string {
  const date = toDate(value);
  return date ? DATE_TIME.format(date).replace(",", "") : INVALID;
}

/** `15/01/2026`; `—` si el valor no es una fecha. */
export function formatDate(value: string | Date): string {
  const date = toDate(value);
  return date ? DATE_ONLY.format(date) : INVALID;
}
