/**
 * Cliente de Supabase con la identidad del usuario (AD-02, AD-03): usa la clave
 * publicable y las cookies de la petición, de modo que RLS se aplica con su JWT.
 * Nunca recibe la clave secreta (AD-05).
 */
import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

import { getConfig } from "@/server/config";

export async function createUserClient() {
  const store = await cookies();
  const { url, publishableKey } = getConfig().supabase;
  return createServerClient(url, publishableKey, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        // En un Server Component las cookies son de solo lectura y `set` lanza; el refresco
        // lo hace el proxy, así que solo se ignora el fallo de esta escritura.
        try {
          for (const { name, value, options } of list) {
            store.set(name, value, options);
          }
        } catch {
          // Intencionado: ver el comentario anterior.
        }
      },
    },
  });
}
