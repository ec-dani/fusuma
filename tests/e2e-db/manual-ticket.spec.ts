import { expect, test, type Page } from "@playwright/test";

import { secretClient } from "../db/harness/clients";
import { resetData } from "./harness/data";
import { signInAs } from "./harness/session";

// AT-12 y AT-26 (RF-05, RF-12, RF-23): el administrador da de alta un ticket por el formulario y los
// envíos inválidos no crean nada. La sesión se crea por API (T6-03); el clasificador es el falso.
const ADMIN = "admin@nomadia.example";
const FORM = "/admin/tickets/new";
const TICKET_URL = /\/tickets\/[0-9a-f-]{36}$/;

async function ticketCount(): Promise<number> {
  const { count, error } = await secretClient()
    .from("tickets")
    .select("*", { count: "exact", head: true });
  if (error) throw new Error(`No se pudo contar los tickets: ${error.message}`);
  return count ?? 0;
}

async function fill(
  page: Page,
  values: {
    fromName: string;
    fromEmail: string;
    subject: string;
    body: string;
  },
) {
  await page.getByLabel("Nombre del remitente").fill(values.fromName);
  await page.getByLabel("Email del remitente").fill(values.fromEmail);
  await page.getByLabel("Asunto").fill(values.subject);
  await page.getByLabel("Cuerpo").fill(values.body);
}

const VALID = {
  fromName: "Carla Prueba",
  fromEmail: "carla.prueba@example.com",
  subject: "No puedo acceder a mi factura",
  body: "Hola, desde ayer no consigo abrir la factura de noviembre.",
};

test.beforeEach(async ({ context }) => {
  resetData();
  await signInAs(context, ADMIN);
});

test.describe("AT-12 alta manual", () => {
  test("AT-12 el formulario no tiene ningún selector de categoría", async ({
    page,
  }) => {
    await page.goto(FORM);

    await expect(
      page.getByRole("heading", { name: "Nuevo ticket" }),
    ).toBeVisible();
    await expect(page.locator("select, datalist")).toHaveCount(0);
    await expect(page.getByLabel(/categor/i)).toHaveCount(0);
  });

  test("AT-12 un alta válida crea un ticket manual clasificado, en «Nuevo» y con su responsable, y lleva a su detalle", async ({
    page,
  }) => {
    const before = Date.now();
    await page.goto("/admin");
    // La cabecera también enlaza «Nuevo ticket» (CHG-016): se usa el botón de la página.
    await page
      .getByRole("main")
      .getByRole("link", { name: "Nuevo ticket" })
      .click();
    await page.waitForURL(`**${FORM}`);
    await fill(page, VALID);
    await page.getByRole("button", { name: "Crear ticket" }).click();
    await page.waitForURL(TICKET_URL);

    const id = new URL(page.url()).pathname.split("/").pop();
    const { data: admin, error: adminError } = await secretClient()
      .from("profiles")
      .select("id")
      .eq("role", "admin")
      .single();
    if (adminError) throw new Error(adminError.message);
    const { data: ticket, error } = await secretClient()
      .from("tickets")
      .select(
        "source, created_by, received_at, from_name, from_email, subject, classification_status, category_code, status, assignee_id",
      )
      .eq("id", id as string)
      .single();
    if (error) throw new Error(error.message);

    expect(ticket.source).toBe("manual_entry");
    expect(ticket.created_by).toBe(admin.id);
    expect(ticket.from_name).toBe(VALID.fromName);
    expect(ticket.from_email).toBe(VALID.fromEmail);
    expect(ticket.subject).toBe(VALID.subject);
    const receivedAt = new Date(ticket.received_at).getTime();
    expect(receivedAt).toBeGreaterThan(before - 60_000);
    expect(receivedAt).toBeLessThanOrEqual(Date.now() + 60_000);
    expect(ticket.classification_status).toBe("classified");
    expect(ticket.category_code).not.toBeNull();
    expect(ticket.status).toBe("new");
    expect(ticket.assignee_id).not.toBeNull();
    expect(await ticketCount()).toBe(1);
  });
});

test.describe("AT-26 alta manual inválida", () => {
  test("AT-26 un email inválido, un campo vacío y un texto demasiado largo muestran el error en su campo y no crean ningún ticket", async ({
    page,
  }) => {
    await page.goto(FORM);

    await fill(page, { ...VALID, fromEmail: "no-es-un-email" });
    await page.getByRole("button", { name: "Crear ticket" }).click();
    await expect(page.locator("#fromEmail-error")).toHaveText(
      "Email no válido",
    );
    await expect(page.getByLabel("Email del remitente")).toHaveAttribute(
      "aria-invalid",
      "true",
    );

    await fill(page, { ...VALID, subject: "" });
    await page.getByRole("button", { name: "Crear ticket" }).click();
    await expect(page.locator("#subject-error")).toHaveText("Obligatorio");

    // El navegador respeta `maxlength` al escribir: se quita para comprobar el límite del servidor.
    await page
      .getByLabel("Cuerpo")
      .evaluate((element) => element.removeAttribute("maxlength"));
    await fill(page, { ...VALID, body: "x".repeat(10_001) });
    await page.getByRole("button", { name: "Crear ticket" }).click();
    await expect(page.locator("#body-error")).toHaveText(
      "Máximo 10000 caracteres",
    );

    expect(new URL(page.url()).pathname).toBe(FORM);
    expect(await ticketCount()).toBe(0);
  });

  test("AT-26 tras un error se conserva lo escrito en los demás campos", async ({
    page,
  }) => {
    await page.goto(FORM);
    await fill(page, { ...VALID, fromEmail: "no-es-un-email" });
    await page.getByRole("button", { name: "Crear ticket" }).click();
    await expect(page.locator("#fromEmail-error")).toBeVisible();

    await expect(page.getByLabel("Nombre del remitente")).toHaveValue(
      VALID.fromName,
    );
    await expect(page.getByLabel("Asunto")).toHaveValue(VALID.subject);
    await expect(page.getByLabel("Cuerpo")).toHaveValue(VALID.body);
  });
});
