import { expect, test, type Page } from "@playwright/test";
import { secretClient } from "../db/harness/clients";
import { createTicket } from "../db/harness/factory";
import { resetData } from "./harness/data";
import { signInAs } from "./harness/session";

// AT-20 y AT-21 en el navegador (T6-05): mover con el menú «Mover a…», persistencia, rechazo del
// servidor y manejo solo con teclado. Lucía es la responsable de `reservas`, Marc de `facturacion`.
const LUCIA = "lucia.ferrer@nomadia.example";
const MARC = "marc.oliver@nomadia.example";

test.describe.configure({ mode: "serial" });

const ids: Record<string, string> = {};

test.beforeAll(async () => {
  resetData();
  for (const [key, subject, receivedAt] of [
    ["menu", "Mover con el menú", "2026-01-15T12:00:00Z"],
    ["teclado", "Mover con teclado", "2026-01-14T12:00:00Z"],
    ["rechazo", "Mover y rechazar", "2026-01-13T12:00:00Z"],
  ] as const) {
    const { ticket } = await createTicket("llm", {
      subject,
      received_at: receivedAt,
    });
    ids[key] = ticket.id;
  }
});

test.afterAll(() => {
  resetData();
});

const card = (page: Page, subject: string) =>
  page.getByRole("listitem").filter({ hasText: subject }).first();

async function userId(email: string): Promise<string> {
  const { data, error } = await secretClient().auth.admin.listUsers({
    perPage: 200,
  });
  if (error) throw new Error(error.message);
  const user = data.users.find((u) => u.email === email);
  if (!user) throw new Error(`No existe el usuario ${email}`);
  return user.id;
}

test("AT-20 Lucía mueve un ticket con el menú, recarga y sigue en la columna con un evento status_changed suyo", async ({
  context,
  page,
}) => {
  await signInAs(context, LUCIA);
  await page.goto("/board");

  await card(page, "Mover con el menú")
    .getByRole("button", { name: "Mover a…" })
    .click();
  await page.getByRole("button", { name: "En curso", exact: true }).click();

  const inProgress = page.getByRole("region", { name: /^En curso/ });
  await expect(inProgress).toContainText("Mover con el menú");
  await page.reload();
  await expect(
    page.getByRole("region", { name: "En curso (1)" }),
  ).toContainText("Mover con el menú");

  const { data, error } = await secretClient()
    .from("ticket_events")
    .select("type, actor_id")
    .eq("ticket_id", ids.menu)
    .eq("type", "status_changed");
  expect(error).toBeNull();
  expect(data).toHaveLength(1);
  expect(data?.[0]?.actor_id).toBe(await userId(LUCIA));
});

test("AT-20 si el servidor rechaza el movimiento la tarjeta vuelve a su columna y aparece un aviso", async ({
  context,
  page,
}) => {
  await signInAs(context, LUCIA);
  await page.goto("/board");
  const nuevo = page.getByRole("region", { name: /^Nuevo/ });
  await expect(nuevo).toContainText("Mover y rechazar");

  // Tras cargar la página el ticket pasa a Marc: Lucía ya no lo ve y el servidor lo rechaza.
  const moved = await secretClient()
    .from("tickets")
    .update({
      category_code: "facturacion",
      assignee_id: await userId(MARC),
    })
    .eq("id", ids.rechazo);
  expect(moved.error).toBeNull();

  await card(page, "Mover y rechazar")
    .getByRole("button", { name: "Mover a…" })
    .click();
  await page.getByRole("button", { name: "Resuelto", exact: true }).click();

  // Sin el anunciador de rutas de Next.js, que también es un `role="alert"`.
  await expect(
    page.locator('[role="alert"]:not(#__next-route-announcer__)'),
  ).toBeVisible();
  await expect(nuevo).toContainText("Mover y rechazar");
  await expect(
    page.getByRole("region", { name: /^Resuelto/ }),
  ).not.toContainText("Mover y rechazar");
});

test("AT-21 solo con teclado el cambio se guarda, Escape cierra el menú y el foco es visible", async ({
  context,
  page,
}) => {
  await signInAs(context, LUCIA);
  await page.goto("/board");

  const toggle = card(page, "Mover con teclado").getByRole("button", {
    name: "Mover a…",
  });
  const hasOutline = () =>
    page.evaluate(() => {
      const style = getComputedStyle(document.activeElement as Element);
      return (
        style.outlineStyle !== "none" && parseFloat(style.outlineWidth) > 0
      );
    });

  await toggle.focus();
  expect(await hasOutline()).toBe(true);
  await page.keyboard.press("Enter");
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(toggle).toBeFocused();

  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  expect(await hasOutline()).toBe(true);
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("button", { name: "Esperando al cliente", exact: true }),
  ).toBeFocused();
  expect(await hasOutline()).toBe(true);
  await page.keyboard.press("Enter");

  await expect(
    page.getByRole("region", { name: /^Esperando al cliente/ }),
  ).toContainText("Mover con teclado");
  // La tarjeta cambia de columna y se vuelve a montar: el foco no puede caer al principio de la página.
  await expect(
    card(page, "Mover con teclado").getByRole("button", { name: "Mover a…" }),
  ).toBeFocused();
  await page.reload();
  await expect(
    page.getByRole("region", { name: "Esperando al cliente (1)" }),
  ).toContainText("Mover con teclado");
});
