import { expect, test } from "@playwright/test";

test("TP-20 la app local responde con HTML en la URL base", async ({
  page,
}) => {
  // Solo comprueba que la app responde: `/` es provisional y cambiará (DD-5 de T1-04).
  const response = await page.goto("/");

  expect(response).not.toBeNull();
  expect(response!.status()).toBeLessThan(400);
  expect(response!.headers()["content-type"]).toContain("text/html");
});
