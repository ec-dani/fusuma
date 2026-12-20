/**
 * Next llama a `register` una vez al arrancar el servidor, antes de servir
 * peticiones. Aquí se valida la configuración (ARCHITECTURE §7.1, regla 8).
 *
 * Next 16 sigue escuchando aunque `register` lance (DA-6 de T1-05). Por eso,
 * fuera de un despliegue de Vercel se escribe el error y se termina el
 * proceso; en un despliegue se lanza y la función no se inicializa.
 *
 * No importa `server-only` (regla 9 de §7.1): Next no compila este fichero
 * con la condición `react-server`. Solo valida; no devuelve ni guarda nada.
 */
import { ConfigError, parseAppConfig } from "@/server/config/schema";

function isVercelDeployment(): boolean {
  const vercelEnv = process.env.VERCEL_ENV;
  return vercelEnv === "production" || vercelEnv === "preview";
}

export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  if (process.env.NEXT_PHASE === "phase-production-build") return;

  try {
    parseAppConfig(process.env);
  } catch (error) {
    if (!(error instanceof ConfigError) || isVercelDeployment()) throw error;
    // Se espera a que stderr se vacíe para no perder el mensaje al salir.
    process.stderr.write(`${error.message}\n`, () => process.exit(1));
  }
}
