// Resultado común de las Server Actions de usuario (C-09, ARCHITECTURE §5.5). El fallo tiene la
// misma forma que el de las acciones de ingesta: `{ ok: false, error, message }`, con un código
// del catálogo (C-04) o `internal_error`, y un mensaje genérico (SEC-14). Puro: sin Next.
import {
  GENERIC_ERROR_MESSAGE,
  domainErrorMessage,
  isDomainErrorCode,
  type DomainErrorCode,
} from "./errors";

export type ActionErrorCode = DomainErrorCode | "internal_error";

export type FieldErrors = Record<string, string[]>;

export type ActionFailure = {
  ok: false;
  error: ActionErrorCode;
  message: string;
  fieldErrors?: FieldErrors;
};

export type ActionResult<T> = { ok: true; data: T } | ActionFailure;

export function succeed<T>(data: T): ActionResult<T> {
  return { ok: true, data };
}

export function fail(
  error: ActionErrorCode,
  fieldErrors?: FieldErrors,
): ActionFailure {
  const message =
    error === "internal_error"
      ? GENERIC_ERROR_MESSAGE
      : domainErrorMessage(error);
  return fieldErrors === undefined
    ? { ok: false, error, message }
    : { ok: false, error, message, fieldErrors };
}

/**
 * Traduce el error de una función de Postgres: el mensaje es el código del catálogo
 * (DATA_MODEL §5.1). Cualquier otro texto es un error interno y no se copia al resultado.
 */
export function fromRpcError(error: {
  message: string;
  code?: string;
}): ActionFailure {
  return isDomainErrorCode(error.message)
    ? fail(error.message)
    : fail("internal_error");
}
