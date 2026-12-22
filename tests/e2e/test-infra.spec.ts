import { expect, test } from "@playwright/test";

test("TP-20 la app local responde en la URL base", async ({ request }) => {
  // Sin sesión el proxy (T2-11) redirige `/` a `/login`; que responda así prueba que la app
  // arranca. La comprobación de HTML vuelve con la pantalla de login (T6-01).
  const response = await request.get("/", { maxRedirects: 0 });

  expect(response.status()).toBe(307);
  expect(response.headers()["location"]).toMatch(/\/login$/);
});
