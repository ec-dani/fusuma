/**
 * Contrato del clasificador (C-06, AI_SPECIFICATION §1, §1.1 y §7).
 *
 * Sin AI SDK, sin Next y sin efectos: lo usan también los scripts.
 */

/** Lo único que llega al modelo: asunto y cuerpo (RF-07, A-27). */
export type ClassifierInput = {
  subject: string;
  body: string;
};

/**
 * Copia solo asunto y cuerpo, aunque reciba un ticket entero: el tipo no
 * impide pasar una variable con más campos, esta copia sí (RF-07).
 */
export function toClassifierInput(source: ClassifierInput): ClassifierInput {
  return { subject: source.subject, body: source.body };
}
