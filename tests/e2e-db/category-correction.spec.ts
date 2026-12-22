import { expect, test } from "@playwright/test";

import { secretClient } from "../db/harness/clients";
import { createTicket } from "../db/harness/factory";
import { resetData } from "./harness/data";
import { signInAs } from "./harness/session";

// Corrección de categoría (T6-08; AT-15, AT-16, RF-24, RF-33, RF-34): el administrador corrige en
// un ticket abierto y en uno Resuelto (con modal accesible por teclado). Comparte base y puerto con
// el resto de specs: se ejecuta con el candado de la base y reinicia los datos al empezar.
const ADMIN = "admin@nomadia.example";
const LUCIA = "lucia.ferrer@nomadia.example";

test.describe.configure({ mode: "serial" });

test.beforeAll(() => {
  resetData();
});

async function row(id: string) {
  const { data, error } = await secretClient()
    .from("tickets")
    .select("category_code, status, reassigned_unseen")
    .eq("id", id)
    .single();
  if (error) throw new Error(error.message);
  return data;
}

test("AT-15 el administrador corrige la categoría y el detalle muestra la nueva categoría, el nuevo responsable y el evento", async ({
  context,
  page,
}) => {
  const { ticket } = await createTicket("llm");
  const id = ticket.id as string;
  await signInAs(context, ADMIN);
  await page.goto(`/tickets/${id}`);

  const select = page.getByRole("combobox", { name: "Corregir categoría" });
  const submit = page.getByRole("button", { name: "Corregir categoría" });
  await expect(select).toHaveValue("reservas");
  await expect(submit).toBeDisabled();

  await select.selectOption("facturacion");
  await expect(submit).toBeEnabled();
  await submit.click();

  await expect(
    page.getByText(
      "Categoría: Reservas y modificaciones → Facturación y pagos",
    ),
  ).toBeVisible();
  await expect(page.getByText("Categoría corregida")).toBeVisible();
  await expect(page.getByText("Marc Oliver").first()).toBeVisible();
  expect((await row(id)).category_code).toBe("facturacion");
  expect((await row(id)).reassigned_unseen).toBe(true);
});

test("AT-15 el responsable no puede corregir: no ve el selector", async ({
  context,
  page,
}) => {
  const { ticket } = await createTicket("llm");
  await signInAs(context, LUCIA);
  await page.goto(`/tickets/${ticket.id}`);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(
    page.getByRole("combobox", { name: "Corregir categoría" }),
  ).toHaveCount(0);
});

test("AT-16 en un ticket Resuelto el modal se maneja con el teclado, Escape y Cancelar no cambian nada", async ({
  context,
  page,
}) => {
  const { ticket } = await createTicket("resolved");
  const id = ticket.id as string;
  await signInAs(context, ADMIN);
  await page.goto(`/tickets/${id}`);

  await page
    .getByRole("combobox", { name: "Corregir categoría" })
    .selectOption("acceso");
  const submit = page.getByRole("button", { name: "Corregir categoría" });
  await submit.focus();
  await page.keyboard.press("Enter");

  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(
    dialog.getByRole("radio", { name: "Reabrir en Nuevo" }),
  ).toBeChecked();
  await expect(dialog.getByRole("radio")).toHaveCount(3);

  // El foco queda dentro del modal aunque se tabule varias veces.
  for (let i = 0; i < 6; i++) await page.keyboard.press("Tab");
  expect(
    await page.evaluate(
      () => document.activeElement?.closest("dialog") !== null,
    ),
  ).toBe(true);

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(submit).toBeFocused();
  expect((await row(id)).category_code).toBe("reservas");

  await submit.click();
  await dialog.getByRole("button", { name: "Cancelar" }).click();
  await expect(dialog).toBeHidden();
  expect((await row(id)).category_code).toBe("reservas");
  expect((await row(id)).status).toBe("resolved");
});

test("AT-16 confirmar en un Resuelto aplica la opción elegida", async ({
  context,
  page,
}) => {
  const { ticket } = await createTicket("resolved");
  const id = ticket.id as string;
  await signInAs(context, ADMIN);
  await page.goto(`/tickets/${id}`);

  await page
    .getByRole("combobox", { name: "Corregir categoría" })
    .selectOption("incidencias");
  await page.getByRole("button", { name: "Corregir categoría" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("radio", { name: "Reabrir en En curso" }).check();
  await dialog.getByRole("button", { name: "Confirmar" }).click();

  await expect(dialog).toBeHidden();
  await expect(page.getByText("Opción: Reabrir en En curso")).toBeVisible();
  const after = await row(id);
  expect(after.category_code).toBe("incidencias");
  expect(after.status).toBe("in_progress");
});
