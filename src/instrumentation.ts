/**
 * Next llama a `register` una vez al arrancar el servidor, antes de servir
 * peticiones. Aquí se valida la configuración (ARCHITECTURE §7.1, regla 8).
 * El código que usa APIs de Node está en `instrumentation-node.ts`.
 *
 * No importa `server-only` (regla 9 de §7.1): Next no compila este fichero
 * con la condición `react-server`. Solo valida; no devuelve ni guarda nada.
 */
export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  if (process.env.NEXT_PHASE === "phase-production-build") return;

  const { validateConfigOrExit } = await import("./instrumentation-node");
  validateConfigOrExit();
}
