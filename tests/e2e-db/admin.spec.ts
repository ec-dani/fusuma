import { expect, test, type Page } from "@playwright/test";
import { secretClient } from "../db/harness/clients";
import { createTicket } from "../db/harness/factory";
import { resetData } from "./harness/data";
import { signInAs } from "./harness/session";

// AT-23, AT-24, AT-25 y AT-28 (parte: umbral) en el navegador (DD-7 de T6-04). El recuento de referencia del
// resumen sale de la base de datos por una consulta propia, no de lo que pinta la pantalla.
const ADMIN = "admin@nomadia.example";
const LUCIA = "lucia.ferrer@nomadia.example";

test.describe.configure({ mode: "serial" });

test.afterAll(() => {
  resetData();
});

const STATUS_ORDER = [
  "new",
  "in_progress",
  "waiting_customer",
  "resolved",
] as const;

const listRows = (page: Page) =>
  page.getByRole("table", { name: "Lista de tickets" }).locator("tbody tr");

test.describe("AT-23 la lista con 50 tickets", () => {
  test.beforeAll(async () => {
    resetData();
    for (let index = 1; index <= 50; index += 1) {
      await createTicket("llm", {
        subject: `Correo ${String(index).padStart(2, "0")}`,
      });
    }
  });

  test("AT-23 el administrador ve 50 filas con sus columnas", async ({
    context,
    page,
  }) => {
    await signInAs(context, ADMIN);
    await page.goto("/admin");

    await expect(listRows(page)).toHaveCount(50);
    await expect(
      page
        .getByRole("table", { name: "Lista de tickets" })
        .getByRole("columnheader"),
    ).toHaveText([
      "Asunto",
      "Remitente",
      "Fecha",
      "Categoría",
      "Estado",
      "Responsable",
    ]);
  });

  test("AT-23 un responsable que abre /admin acaba en /board", async ({
    context,
    page,
  }) => {
    await signInAs(context, LUCIA);
    await page.goto("/admin");

    await page.waitForURL("**/board");
    expect(new URL(page.url()).pathname).toBe("/board");
  });
});

test.describe("AT-24, AT-25 y AT-28 filtros, resumen y umbral", () => {
  test.beforeAll(async () => {
    resetData();
    await createTicket("llm", {
      subject: "En curso de Lucía",
      status: "in_progress",
    });
    await createTicket("llm", {
      subject: "Confianza 069",
      model_confidence: 0.69,
    });
    await createTicket("llm", {
      subject: "Confianza 070",
      model_confidence: 0.7,
    });
    await createTicket("llm", {
      subject: "Factura de Marc",
      category_code: "facturacion",
    });
    await createTicket("failed", { subject: "Correo sin clasificar" });
  });

  test("AT-24 estado, categoría y responsable se combinan, viven en la URL y Limpiar vuelve a la lista", async ({
    context,
    page,
  }) => {
    await signInAs(context, ADMIN);
    await page.goto("/admin");
    await expect(listRows(page)).toHaveCount(5);

    await page.getByLabel("Estado").selectOption({ label: "En curso" });
    await page
      .getByLabel("Categoría")
      .selectOption({ label: "Reservas y modificaciones" });
    await page
      .getByLabel("Responsable")
      .selectOption({ label: "Lucía Ferrer" });
    await page.getByRole("button", { name: "Filtrar" }).click();

    await page.waitForURL(/status=in_progress/);
    const url = new URL(page.url());
    expect(url.searchParams.get("status")).toBe("in_progress");
    expect(url.searchParams.get("category")).toBe("reservas");
    expect(url.searchParams.get("assignee")).toMatch(/^[0-9a-f-]{36}$/);
    await expect(listRows(page)).toHaveCount(1);
    await expect(listRows(page).first()).toContainText("En curso de Lucía");

    await page.getByRole("link", { name: "Limpiar" }).click();
    await page.waitForURL((target) => target.search === "");
    await expect(listRows(page)).toHaveCount(5);
  });

  test("AT-24 Sin clasificar y Baja confianza funcionan solos; juntos con otro filtro avisan", async ({
    context,
    page,
  }) => {
    await signInAs(context, ADMIN);

    await page.goto("/admin?unclassified=on");
    await expect(listRows(page)).toHaveCount(1);
    await expect(listRows(page).first()).toContainText("Correo sin clasificar");
    await expect(listRows(page).first()).toContainText("Sin clasificar");

    await page.goto("/admin?lowConfidence=on");
    // La lista móvil (oculta en escritorio) repite los asuntos: se mira la tabla (CHG-016).
    const table = page.getByRole("table", { name: "Lista de tickets" });
    await expect(table.getByText("Confianza 069")).toBeVisible();
    await expect(page.getByText("Confianza 070")).toHaveCount(0);

    await page.goto("/admin?unclassified=on&status=new");
    await expect(
      page
        .getByRole("status")
        .filter({ hasText: "sin clasificar aún no tienen" }),
    ).toBeVisible();
    await expect(
      page.getByText("No hay tickets con estos filtros"),
    ).toBeVisible();
  });

  test("AT-24 un filtro no válido en la URL se ignora y se avisa", async ({
    context,
    page,
  }) => {
    await signInAs(context, ADMIN);
    await page.goto("/admin?status=archivado");

    await expect(
      page.getByRole("status").filter({ hasText: "filtros no válidos" }),
    ).toContainText("status");
    await expect(listRows(page)).toHaveCount(5);
  });

  test("AT-28 con el umbral 0,70 el ticket de confianza 0,69 lleva Baja confianza y el de 0,70 no", async ({
    context,
    page,
  }) => {
    await signInAs(context, ADMIN);
    await page.goto("/admin");

    const low = listRows(page).filter({ hasText: "Confianza 069" });
    const edge = listRows(page).filter({ hasText: "Confianza 070" });
    await expect(low.getByText("Baja confianza")).toBeVisible();
    await expect(edge.getByText("Baja confianza")).toHaveCount(0);
  });

  test("AT-25 el resumen coincide con el recuento por SQL, con totales y fila Sin clasificar", async ({
    context,
    page,
  }) => {
    const db = secretClient();
    const tickets = await db.from("tickets").select("status, assignee_id");
    const profiles = await db.from("profiles").select("id, full_name");
    if (tickets.error || profiles.error)
      throw new Error("No se pudo leer la referencia");
    const names = new Map(
      profiles.data.map((row) => [row.id as string, row.full_name as string]),
    );
    const classified = tickets.data.filter((row) => row.status !== null);
    const unclassified = tickets.data.length - classified.length;

    await signInAs(context, ADMIN);
    await page.goto("/admin");
    const table = page.getByRole("table", {
      name: "Tickets por responsable y estado",
    });

    const byAssignee = new Map<string, number[]>();
    for (const row of classified) {
      const name = names.get(row.assignee_id as string) ?? "";
      const counts = byAssignee.get(name) ?? [0, 0, 0, 0];
      counts[
        STATUS_ORDER.indexOf(row.status as (typeof STATUS_ORDER)[number])
      ] += 1;
      byAssignee.set(name, counts);
    }
    for (const [name, counts] of byAssignee) {
      const total = counts.reduce((sum, value) => sum + value, 0);
      await expect(
        table
          .getByRole("row", { name: new RegExp(`^${name}`) })
          .getByRole("cell"),
      ).toHaveText([...counts, total].map(String));
    }
    const totals = STATUS_ORDER.map((_, index) =>
      [...byAssignee.values()].reduce(
        (sum, counts) => sum + (counts[index] ?? 0),
        0,
      ),
    );
    await expect(
      table.getByRole("row", { name: /^Total/ }).getByRole("cell"),
    ).toHaveText([...totals, classified.length].map(String));
    await expect(
      table
        .getByRole("row", { name: /^Sin clasificar/ })
        .getByRole("cell")
        .last(),
    ).toHaveText(String(unclassified));
  });
});
