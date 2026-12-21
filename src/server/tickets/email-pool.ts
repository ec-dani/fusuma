/**
 * Pool de 50 correos de `data/emails.json` (T1-10, TP-07).
 *
 * El JSON se importa de forma estática para que forme parte del bundle
 * desplegado; no se lee con una ruta del sistema de ficheros (ARCHITECTURE §5).
 */
import rawPool from "../../../data/emails.json";

import { type PoolEmail, parseEmailPool } from "./email-pool-schema";

/** Devuelve el pool validado, o lanza `EmailPoolError` antes de tocar nada más. */
export function loadEmailPool(): PoolEmail[] {
  return parseEmailPool(rawPool);
}
