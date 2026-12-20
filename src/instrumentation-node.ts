/**
 * Parte de `register` que solo existe en Node (ARCHITECTURE §7.1, reglas 8 y 9).
 * Va aparte de `instrumentation.ts` para que el build no la analice para el
 * runtime edge, donde `process.exit` y `process.stderr` no existen.
 *
 * Next 16 sigue escuchando aunque `register` lance (DA-6 de T1-05). Por eso,
 * fuera de un despliegue de Vercel se escribe el error y se termina el
 * proceso; en un despliegue se lanza y la función no se inicializa.
 */
import { ConfigError, parseAppConfig } from "@/server/config/schema";

function isVercelDeployment(): boolean {
  const vercelEnv = process.env.VERCEL_ENV;
  return vercelEnv === "production" || vercelEnv === "preview";
}

function exitWith(message: string): void {
  // Se espera a que stderr se vacíe para no perder el mensaje al salir.
  process.stderr.write(`${message}\n`, () => process.exit(1));
}

export function validateConfigOrExit(): void {
  try {
    parseAppConfig(process.env);
  } catch (error) {
    if (isVercelDeployment()) throw error;
    // Fallar cerrado ante cualquier error, no solo ConfigError. De un error
    // inesperado solo se escribe el nombre: su mensaje podría llevar valores.
    exitWith(
      error instanceof ConfigError
        ? error.message
        : `Error inesperado al validar la configuración: ${error instanceof Error ? error.name : "desconocido"}`,
    );
  }
}
