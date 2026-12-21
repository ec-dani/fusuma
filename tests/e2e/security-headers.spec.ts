import { expect, test } from "@playwright/test";

// Valores exactos de CA-1 de T1-07 (SECURITY_SPEC §7, SEC-12).
const EXPECTED_HEADERS = {
  "content-security-policy": "frame-ancestors 'none'",
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "permissions-policy":
    "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()",
};

// `/` es provisional y cambiará; el 404 y el icono estático no dependen de las pantallas.
// `public/` solo tiene `.gitkeep`: el estático que sirve Next es `src/app/favicon.ico` (DA-2).
const ROUTES = [
  { name: "la página principal", path: "/", status: 200 },
  {
    name: "una ruta que no existe (404)",
    path: "/ruta-que-no-existe",
    status: 404,
  },
  { name: "un fichero estático", path: "/favicon.ico", status: 200 },
];

for (const route of ROUTES) {
  test(`TP-03 CA-2 ${route.name} lleva las cuatro cabeceras de seguridad`, async ({
    request,
  }) => {
    const response = await request.get(route.path);

    expect(response.status()).toBe(route.status);
    const headers = response.headers();
    for (const [name, value] of Object.entries(EXPECTED_HEADERS)) {
      expect(headers[name], `cabecera ${name} en ${route.path}`).toBe(value);
    }
  });
}
