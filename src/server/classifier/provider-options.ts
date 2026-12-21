/**
 * Único lugar para las opciones propias del modelo elegido (AI_SPECIFICATION
 * §3.1). Vacío por defecto; cambiarlo cuenta como cambio de modelo y obliga a
 * repetir la validación.
 */
export const PROVIDER_OPTIONS:
  Record<string, Record<string, string | number | boolean>> | undefined =
  undefined;
