/**
 * Proxy de Next (DP-05, SEC-06): solo refresca la sesión con `getClaims()` y envía a `/login` a
 * quien no la tiene. No decide por rol ni consulta `profiles`: eso lo hacen las guardas de cada
 * página y acción. Deniega por defecto: toda ruta que pasa el `matcher` exige sesión salvo `/login`.
 */
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// No importa `@/server/config` (`server-only`): lee solo la parte de Supabase con la función pura
// del esquema (DA-5, ARCHITECTURE §7.1 regla 9).
import { parseSupabaseConfig } from "@/server/config/schema";
import { isPublicPath } from "@/server/supabase/route-access";

type CookieToSet = {
  name: string;
  value: string;
  options?: Parameters<NextResponse["cookies"]["set"]>[2];
};

export async function proxy(request: NextRequest): Promise<NextResponse> {
  const { url, publishableKey } = parseSupabaseConfig(process.env);

  // Lo que el cliente quiere escribir (token refrescado o cookies limpiadas) y las cabeceras de
  // no-cache que lo acompañan: se aplica a la respuesta final, sea redirección o paso.
  let cookiesToSet: CookieToSet[] = [];
  let headersToSet: Record<string, string> = {};

  const supabase = createServerClient(url, publishableKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (cookies, headers) => {
        cookiesToSet = cookies;
        headersToSet = headers;
        // Para que lo vean los Server Components de esta misma petición.
        for (const { name, value } of cookies) request.cookies.set(name, value);
      },
    },
  });

  let hasSession = false;
  try {
    const { data, error } = await supabase.auth.getClaims();
    // Mismas condiciones de identidad que las guardas: un token `anon` firmado trae `sub` pero no
    // es un usuario.
    hasSession =
      !error &&
      typeof data?.claims?.sub === "string" &&
      data.claims.sub !== "" &&
      data.claims.role === "authenticated";
  } catch {
    hasSession = false;
  }

  let response: NextResponse;
  if (hasSession || isPublicPath(request.nextUrl.pathname)) {
    response = NextResponse.next({ request });
  } else {
    // Mismo origen, sin parámetros: sin `next`, para no abrir una redirección a destinos ajenos.
    response = NextResponse.redirect(new URL("/login", request.nextUrl.origin));
  }

  for (const { name, value, options } of cookiesToSet) {
    response.cookies.set(name, value, options);
  }
  for (const [name, value] of Object.entries(headersToSet)) {
    response.headers.set(name, value);
  }
  return response;
}

// Literal: Next lo analiza estáticamente en el build. Excluye `_next/static`, `_next/image`,
// `favicon.ico` y los ficheros con extensión.
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon\\.ico|.*\\.[A-Za-z0-9]+$).*)",
  ],
};
