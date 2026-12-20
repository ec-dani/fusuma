/**
 * Next llama a `register` una vez al arrancar el servidor, antes de servir
 * peticiones. Aquí se valida la configuración (ARCHITECTURE §7.1, regla 8):
 * si no es válida, `register` lanza y el servidor no arranca.
 *
 * No importa `server-only` (regla 9 de §7.1): Next no compila este fichero
 * con la condición `react-server`. Solo valida; no devuelve ni guarda nada.
 */
import { parseAppConfig } from "@/server/config/schema";

export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  if (process.env.NEXT_PHASE === "phase-production-build") return;
  parseAppConfig(process.env);
}
