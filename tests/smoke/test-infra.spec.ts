import { expect, test } from "@playwright/test";

test("TP-20 la URL de SMOKE_BASE_URL responde con HTML", async ({ page }) => {
  // Solo lee: no escribe nada en el entorno que prueba (TEST_PLAN §7).
  const response = await page.goto("/");

  expect(response).not.toBeNull();
  expect(response!.status()).toBeLessThan(400);
  expect(response!.headers()["content-type"]).toContain("text/html");
});
