import { expect, test } from "@playwright/test";
import { signInAs } from "./harness/session";

// AT-33 (RF-28, RF-39): sin sesión se acaba en /login y con la sesión de un usuario demo, creada por API y
// sin pasar por la pantalla de login, el proxy deja pasar. La parte «una Server Action sin sesión se
// rechaza» queda para T3-10, la primera tarea con una acción protegida (DA-4 de T6-03).
// La pantalla /login aún no existe (T6-01): se comprueba la ruta, no su contenido.
const TICKET_ID = "00000000-0000-4000-8000-000000000001";

test.describe("AT-33 sin sesión", () => {
  for (const path of ["/board", "/admin", `/tickets/${TICKET_ID}`]) {
    test(`AT-33 ${path} sin sesión acaba en /login`, async ({ page }) => {
      await page.goto(path);
      expect(new URL(page.url()).pathname).toBe("/login");
    });
  }
});

test.describe("AT-33 con la sesión de un usuario demo", () => {
  for (const [role, email] of [
    ["responsable", "lucia.ferrer@nomadia.example"],
    ["administrador", "admin@nomadia.example"],
  ] as const) {
    test(`AT-33 la sesión de un ${role} creada por API no acaba en /login`, async ({
      context,
      page,
    }) => {
      await signInAs(context, email);
      await page.goto("/");
      expect(new URL(page.url()).pathname).not.toBe("/login");
    });
  }

  test("AT-33 una sesión de un usuario demo no abre otra de la misma suite", async ({
    browser,
    page,
  }) => {
    const other = await browser.newContext();
    await signInAs(other, "marc.oliver@nomadia.example");
    await other.close();
    await page.goto("/board");
    expect(new URL(page.url()).pathname).toBe("/login");
  });
});
