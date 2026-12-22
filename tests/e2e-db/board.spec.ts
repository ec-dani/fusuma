import { expect, test } from "@playwright/test";
import { createTicket } from "../db/harness/factory";
import { resetData } from "./harness/data";
import { signInAs } from "./harness/session";

// AT-19, AT-22 y AT-18 (parte: marca) en el navegador: el tablero del responsable con datos fijos (DD-7 de T6-04).
// Lucía es la responsable de `reservas`, Marc de `facturacion`. Las fechas son fijas y están en UTC.
const LUCIA = "lucia.ferrer@nomadia.example";
const MARC = "marc.oliver@nomadia.example";
const ADMIN = "admin@nomadia.example";

test.describe.configure({ mode: "serial" });

test.beforeAll(async () => {
  resetData();
  await createTicket("llm", {
    subject: "Reserva A <b>nueva</b>",
    from_name: "Ana Ruiz",
    received_at: "2026-01-15T12:00:00Z",
  });
  await createTicket("llm", {
    subject: "Reserva A2 anterior",
    received_at: "2026-01-14T08:00:00Z",
  });
  await createTicket("resolved", {
    subject: "Reserva B resuelta",
    received_at: "2026-01-16T09:30:00Z",
  });
  await createTicket("failed", {
    subject: "Correo sin clasificar",
    received_at: "2026-01-17T10:00:00Z",
  });
  await createTicket("llm", {
    subject: "Factura de Marc",
    category_code: "facturacion",
    received_at: "2026-01-13T10:00:00Z",
  });
  await createTicket("reassigned", {
    subject: "Reasignado a Marc",
    received_at: "2026-01-12T10:00:00Z",
  });
});

test.afterAll(() => {
  resetData();
});

const COLUMN_HEADINGS = 'section[aria-labelledby^="column-"] h2';

test("AT-19 Lucía ve las cuatro columnas en orden con solo sus tickets y ninguno sin clasificar", async ({
  context,
  page,
}) => {
  await signInAs(context, LUCIA);
  await page.goto("/board");

  await expect(page.locator(COLUMN_HEADINGS)).toHaveText([
    "Nuevo (2)",
    "En curso (0)",
    "Esperando al cliente (0)",
    "Resuelto (1)",
  ]);
  await expect(page.getByText("Reserva A2 anterior")).toBeVisible();
  await expect(page.getByText("Reserva B resuelta")).toBeVisible();
  for (const hidden of [
    "Factura de Marc",
    "Reasignado a Marc",
    "Correo sin clasificar",
  ]) {
    await expect(page.getByText(hidden)).toHaveCount(0);
  }
});

test("AT-22 la tarjeta muestra asunto escapado, remitente y fecha de Madrid, y enlaza al detalle; dentro de una columna va por fecha descendente", async ({
  context,
  page,
}) => {
  await signInAs(context, LUCIA);
  await page.goto("/board");

  const nuevo = page.getByRole("region", { name: "Nuevo (2)" });
  await expect(nuevo.getByRole("link")).toHaveText([
    "Reserva A <b>nueva</b>",
    "Reserva A2 anterior",
  ]);
  const card = nuevo.getByRole("listitem").first();
  await expect(card).toContainText("Ana Ruiz");
  await expect(card).toContainText("15/01/2026 13:00");
  await expect(card.getByRole("link")).toHaveAttribute(
    "href",
    /^\/tickets\/[0-9a-f-]{36}$/,
  );
  await expect(page.locator("main b")).toHaveCount(0);
});

test("AT-18 el responsable al que se reasigna un ticket ve la marca Reasignado solo en ese ticket", async ({
  context,
  page,
}) => {
  await signInAs(context, MARC);
  await page.goto("/board");

  const reassigned = page
    .getByRole("listitem")
    .filter({ hasText: "Reasignado a Marc" });
  await expect(
    reassigned.getByText("Reasignado", { exact: true }),
  ).toBeVisible();
  const other = page
    .getByRole("listitem")
    .filter({ hasText: "Factura de Marc" });
  await expect(other.getByText("Reasignado", { exact: true })).toHaveCount(0);
});

test("AT-19 el administrador que abre /board acaba en /admin", async ({
  context,
  page,
}) => {
  await signInAs(context, ADMIN);
  await page.goto("/board");

  await page.waitForURL("**/admin");
  expect(new URL(page.url()).pathname).toBe("/admin");
});
