import { expect, test } from "@playwright/test";

import { secretClient } from "../db/harness/clients";
import { createTicket } from "../db/harness/factory";
import { resetData } from "./harness/data";
import { signInAs } from "./harness/session";

// Detalle del ticket (T6-06; AT-22, AT-37, AT-18, TP-16, SEC-06, SEC-11): lectura con RLS, cuerpo
// como texto, 404 uniforme y marca de visto solo al abrir en el navegador. Comparte base de datos
// y puerto con el resto de specs: cada suite reinicia los datos y se ejecuta con el candado de la base.
const LUCIA = "lucia.ferrer@nomadia.example"; // responsable de reservas
const MARC = "marc.oliver@nomadia.example"; // responsable de facturación
const ADMIN = "admin@nomadia.example";
const MISSING = "00000000-0000-4000-8000-0000000000aa";

test.describe.configure({ mode: "serial" });

test.beforeAll(() => {
  resetData();
});

async function unseen(id: string): Promise<boolean> {
  const { data, error } = await secretClient()
    .from("tickets")
    .select("reassigned_unseen")
    .eq("id", id)
    .single();
  if (error) throw new Error(error.message);
  return data.reassigned_unseen as boolean;
}

test("AT-22 el responsable ve el detalle completo de su ticket y el administrador el de cualquiera", async ({
  context,
  page,
}) => {
  const { ticket } = await createTicket("llm", {
    subject: "Cambio de fechas",
    body: "Hola,\nquiero cambiar las fechas.",
  });
  await signInAs(context, LUCIA);
  await page.goto(`/tickets/${ticket.id}`);

  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Cambio de fechas",
  );
  await expect(page.getByText("quiero cambiar las fechas.")).toBeVisible();
  await expect(page.getByText("0,95")).toBeVisible();
  await expect(
    page.getByText("Motivo de la clasificación de prueba."),
  ).toBeVisible();
  await expect(
    page.getByRole("list", { name: "Historial del ticket" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Volver al tablero" }),
  ).toBeVisible();
  // El responsable no ve el selector de corrección.
  await expect(
    page.getByRole("combobox", { name: "Corregir categoría" }),
  ).toHaveCount(0);

  const admin = await context.browser()!.newContext();
  await signInAs(admin, ADMIN);
  const adminPage = await admin.newPage();
  await adminPage.goto(`/tickets/${ticket.id}`);
  await expect(adminPage.getByRole("heading", { level: 1 })).toHaveText(
    "Cambio de fechas",
  );
  await expect(
    adminPage.getByRole("link", { name: "Volver a la lista" }),
  ).toBeVisible();
  await admin.close();
});

test("AT-37 un cuerpo con HTML y scripts se muestra como texto y no se ejecuta", async ({
  context,
  page,
}) => {
  const body =
    '<img src=x onerror="window.__pwned=1"><script>window.__pwned=1</script>';
  const { ticket } = await createTicket("llm", { body });
  await signInAs(context, LUCIA);
  await page.goto(`/tickets/${ticket.id}`);

  await expect(page.getByText(body, { exact: false })).toBeVisible();
  expect(await page.locator("main img, main script").count()).toBe(0);
  expect(
    await page.evaluate(
      () => (window as unknown as { __pwned?: number }).__pwned,
    ),
  ).toBeUndefined();
});

test("AT-22 un ticket ajeno, uno inexistente y un id no UUID dan el mismo 404", async ({
  context,
  page,
}) => {
  const { ticket } = await createTicket("llm"); // de Lucía
  await signInAs(context, MARC);

  const seen: string[] = [];
  for (const id of [ticket.id as string, MISSING, "no-es-un-uuid"]) {
    const response = await page.goto(`/tickets/${id}`);
    expect(response?.status()).toBe(404);
    await expect(
      page.getByRole("heading", { name: "Página no encontrada" }),
    ).toBeVisible();
    seen.push(await page.locator("main").innerText());
  }
  expect(seen[1]).toBe(seen[0]);
  expect(seen[2]).toBe(seen[0]);
});

test("TP-16 una precarga no quita la marca de reasignado y abrir el ticket en el navegador sí", async ({
  context,
  page,
}) => {
  const { ticket } = await createTicket("reassigned"); // ahora de Marc
  const id = ticket.id as string;
  expect(await unseen(id)).toBe(true);

  await signInAs(context, MARC);
  const prefetch = await context.request.get(`/tickets/${id}`, {
    headers: { "Next-Router-Prefetch": "1", RSC: "1" },
  });
  expect(prefetch.status()).toBeLessThan(500);
  expect(await unseen(id)).toBe(true);

  await page.goto(`/tickets/${id}`);
  await expect.poll(() => unseen(id)).toBe(false);
});

test("AT-18 el administrador abre un ticket reasignado y la marca no cambia", async ({
  context,
  page,
}) => {
  const { ticket } = await createTicket("reassigned");
  const id = ticket.id as string;
  await signInAs(context, ADMIN);
  await page.goto(`/tickets/${id}`);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.waitForLoadState("networkidle");
  expect(await unseen(id)).toBe(true);
});
