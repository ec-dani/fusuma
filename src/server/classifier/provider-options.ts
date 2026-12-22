/**
 * Único lugar para las opciones propias del modelo elegido (AI_SPECIFICATION
 * §3.1). `disallowPromptTraining` hace que el Gateway solo enrute a proveedores
 * que no entrenan con los datos: los correos llevan datos personales (R-16).
 * Se envía siempre, sin variable de entorno que la apague; si ningún proveedor
 * del modelo la cumple el Gateway responde 400, que es `config_error`.
 * Cambiarlo cuenta como cambio de modelo y obliga a repetir la validación.
 */
export const PROVIDER_OPTIONS: Record<
  string,
  Record<string, string | number | boolean>
> = {
  gateway: { disallowPromptTraining: true },
};
