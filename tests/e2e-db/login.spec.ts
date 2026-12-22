import { expect, test, type Page } from "@playwright/test";

// AT-30 (RF-27, RF-39, SEC-14): los cinco usuarios demo inician sesión por la pantalla y llegan a la
// suya; una contraseña incorrecta y un usuario inexistente dan el mismo mensaje; cerrar sesión
// devuelve a /login. Contraseña: `DEMO_PASSWORD`, que deja puesta el arnés (T6-03).
const WRONG_LOGIN = "Correo o contraseña incorrectos.";

const USERS = [
  ["admin@nomadia.example", "/admin"],
  ["lucia.ferrer@nomadia.example", "/board"],
  ["marc.oliver@nomadia.example", "/board"],
  ["irene.salas@nomadia.example", "/board"],
  ["dani.pons@nomadia.example", "/board"],
] as const;

function password(): string {
  const value = process.env.DEMO_PASSWORD;
  if (!value) throw new Error("Falta DEMO_PASSWORD");
  return value;
}

async function submit(page: Page, email: string, secret: string) {
  await page.goto("/login");
  await page.getByLabel("Correo electrónico").fill(email);
  await page.getByLabel("Contraseña").fill(secret);
  await page.getByRole("button", { name: "Entrar" }).click();
}

test.describe("AT-30 inicio de sesión", () => {
  for (const [email, destination] of USERS) {
    test(`AT-30 ${email} inicia sesión y llega a ${destination}`, async ({
      page,
    }) => {
      await submit(page, email, password());
      await page.waitForURL(`**${destination}`);
      expect(new URL(page.url()).pathname).toBe(destination);
      await expect(
        page.getByRole("button", { name: "Cerrar sesión" }),
      ).toBeVisible();
    });
  }

  test("AT-30 una contraseña incorrecta y un usuario inexistente muestran el mismo mensaje", async ({
    page,
  }) => {
    await submit(page, "admin@nomadia.example", "no-es-la-clave-1234");
    const wrongPassword = await page.locator("form [role=alert]").innerText();
    expect(new URL(page.url()).pathname).toBe("/login");

    await submit(page, "nadie@nomadia.example", "no-es-la-clave-1234");
    const unknownUser = await page.locator("form [role=alert]").innerText();

    expect(wrongPassword).toContain(WRONG_LOGIN);
    expect(unknownUser).toBe(wrongPassword);
  });

  test("AT-30 cerrar sesión devuelve a /login y la sesión deja de valer", async ({
    page,
  }) => {
    await submit(page, "lucia.ferrer@nomadia.example", password());
    await page.waitForURL("**/board");

    await page.getByRole("button", { name: "Cerrar sesión" }).click();
    await page.waitForURL("**/login");

    await page.goto("/board");
    expect(new URL(page.url()).pathname).toBe("/login");
  });

  test("AT-30 / lleva a cada rol a su pantalla y /login con sesión redirige", async ({
    page,
  }) => {
    await submit(page, "admin@nomadia.example", password());
    await page.waitForURL("**/admin");

    await page.goto("/");
    expect(new URL(page.url()).pathname).toBe("/admin");
    await page.goto("/login");
    expect(new URL(page.url()).pathname).toBe("/admin");
  });
});
