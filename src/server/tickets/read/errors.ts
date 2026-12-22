/**
 * Errores de las lecturas. El mensaje sale del catálogo de errores del dominio
 * (C-04): un código fuera del catálogo da el mensaje genérico. Nunca se copia el
 * mensaje de la base, que podría llevar contenido de un correo (SEC-13, SEC-14).
 */
import { domainErrorMessage } from "../../../domain/errors";

export type ReadErrorCode = "read_failed" | "invalid_input";

export class ReadError extends Error {
  readonly code: ReadErrorCode;

  constructor(code: ReadErrorCode) {
    super(domainErrorMessage(code));
    this.name = "ReadError";
    this.code = code;
  }
}

type Result<T> = { data: T | null; error: unknown };

/** Devuelve los datos o lanza un `ReadError` genérico; descarta el error de la base. */
export function unwrap<T>(result: Result<T>): T {
  if (result.error !== null && result.error !== undefined) {
    throw new ReadError("read_failed");
  }
  if (result.data === null) throw new ReadError("read_failed");
  return result.data;
}
