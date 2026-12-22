import { expect, test } from "@playwright/test";

// Valores exactos de CA-1 de T1-07 (SECURITY_SPEC §7, SEC-12).
const EXPECTED_HEADERS = {
  "content-security-policy": "frame-ancestors 'none'",
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "permissions-policy":
    "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()",
};

// Con el proxy (T2-11), sin sesión `/` y cualquier ruta que pase el `matcher` responden 307 a
// `/login`; las cabeceras de seguridad deben llevarlas también esas redirecciones. El icono
// estático queda fuera del `matcher`.
// `public/` solo tiene `.gitkeep`: el estático que sirve Next es `src/app/favicon.ico` (DA-2).
const ROUTES = [
  { name: "la página principal (redirige a /login)", path: "/", status: 307 },
  {
    name: "una ruta que no existe (redirige a /login)",
    path: "/ruta-que-no-existe",
    status: 307,
  },
  { name: "un fichero estático", path: "/favicon.ico", status: 200 },
  {
    // Con extensión: queda fuera del `matcher` del proxy y responde 404 sin redirigir.
    name: "un 404 que no pasa por el proxy",
    path: "/ruta-que-no-existe.txt",
    status: 404,
  },
];

for (const route of ROUTES) {
  test(`TP-03 CA-2 ${route.name} lleva las cuatro cabeceras de seguridad`, async ({
    request,
  }) => {
    const response = await request.get(route.path, { maxRedirects: 0 });

    expect(response.status()).toBe(route.status);
    const headers = response.headers();
    for (const [name, value] of Object.entries(EXPECTED_HEADERS)) {
      expect(headers[name], `cabecera ${name} en ${route.path}`).toBe(value);
    }
  });
}
