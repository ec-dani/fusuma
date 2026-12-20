/**
 * Configuración validada para el código de servidor de la aplicación
 * (contrato C-03, ARCHITECTURE §7.1). `server-only` impide que este módulo,
 * que lee secretos del entorno, acabe en el bundle del navegador (SEC-08).
 */
import "server-only";

import { type AppConfig, parseAppConfig } from "./schema";

export type { AppConfig, ClassifierConfig, SupabaseConfig } from "./schema";
export { ConfigError } from "./schema";

let cached: AppConfig | undefined;

/**
 * Valida `process.env` la primera vez y reutiliza el resultado. Importar el
 * módulo no valida nada, así el build no necesita variables (TP-15).
 */
export function getConfig(): AppConfig {
  cached ??= parseAppConfig(process.env);
  return cached;
}
