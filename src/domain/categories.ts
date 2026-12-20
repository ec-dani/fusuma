// Categorías cerradas de DOMAIN_MODEL §2 (RN-01). Los códigos son la única fuente
// del enumerado del esquema del LLM y coinciden con `categories.code`.

export const CATEGORY_CODES = [
  "reservas",
  "facturacion",
  "incidencias",
  "acceso",
] as const;
export type CategoryCode = (typeof CATEGORY_CODES)[number];

export const CATEGORY_NAMES: Readonly<Record<CategoryCode, string>> = {
  reservas: "Reservas y modificaciones",
  facturacion: "Facturación y pagos",
  incidencias: "Incidencias en destino",
  acceso: "Acceso y soporte técnico",
};
