// Códigos de error de los comandos de usuario (DATA_MODEL §5.1) y el mensaje
// genérico que ve el usuario para cada uno (SEC-14; textos de la DA-1 de T3-01).
// El detalle del error va al log del servidor, nunca al mensaje.

export const DOMAIN_ERROR_CODES = [
  "forbidden",
  "ticket_not_found",
  "ticket_not_classified",
  "resolved_action_required",
  "resolved_action_not_allowed",
  "ticket_already_classified",
  "not_llm_classified",
  "invalid_input",
] as const;
export type DomainErrorCode = (typeof DOMAIN_ERROR_CODES)[number];

const DOMAIN_ERROR_MESSAGES: Readonly<Record<DomainErrorCode, string>> = {
  forbidden: "No tienes permiso para hacer esta acción.",
  // No distingue «no existe» de «no puedes verlo» (SECURITY_SPEC §3.4).
  ticket_not_found: "No se ha encontrado el ticket.",
  ticket_not_classified: "El ticket aún no está clasificado.",
  resolved_action_required:
    "El ticket está resuelto: elige si se mantiene resuelto o se reabre.",
  resolved_action_not_allowed:
    "Solo se puede elegir mantener o reabrir en un ticket resuelto.",
  ticket_already_classified: "El ticket ya está clasificado.",
  not_llm_classified:
    "Solo se puede confirmar una categoría propuesta por el modelo.",
  invalid_input: "Revisa los datos introducidos.",
};

// Para cualquier código fuera del catálogo (DA-2 de T3-01).
export const GENERIC_ERROR_MESSAGE =
  "No se ha podido completar la acción. Inténtalo de nuevo.";

// Busca en la lista y no con `in`, para no aceptar propiedades heredadas
// como `__proto__` o `toString`.
export function isDomainErrorCode(code: string): code is DomainErrorCode {
  return (DOMAIN_ERROR_CODES as readonly string[]).includes(code);
}

export function domainErrorMessage(code: string): string {
  return isDomainErrorCode(code)
    ? DOMAIN_ERROR_MESSAGES[code]
    : GENERIC_ERROR_MESSAGE;
}
