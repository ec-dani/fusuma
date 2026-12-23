/**
 * Único lugar para las opciones propias del modelo elegido (AI_SPECIFICATION
 * §3.1). `disallowPromptTraining` hace que el Gateway solo enrute a proveedores
 * que no entrenan con los datos: los correos llevan datos personales (R-16).
 * `only: ["openai"]` es un filtro estricto: el modelo se sirve solo por OpenAI
 * directo, no por Azure, cuyo filtro de contenido rechazaba inyecciones
 * (CHG-014). Se envía siempre, sin variable de entorno que lo apague; si ningún
 * proveedor del modelo lo cumple el Gateway responde 400, que es `config_error`.
 * Cambiarlo cuenta como cambio de modelo y obliga a repetir la validación.
 */
export const PROVIDER_OPTIONS: Record<
  string,
  Record<string, string | number | boolean | string[]>
> = {
  gateway: { disallowPromptTraining: true, only: ["openai"] },
};
