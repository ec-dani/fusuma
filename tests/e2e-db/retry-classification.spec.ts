import { expect, test } from "@playwright/test";
import { secretClient } from "../db/harness/clients";
import { createTicket } from "../db/harness/factory";
import { resetData } from "./harness/data";
import { signInAs } from "./harness/session";

// AT-10 en el navegador (T6-07, RF-25): el administrador reintenta la clasificación de un ticket
// «Sin clasificar» desde el detalle. Usa el clasificador falso (`CLASSIFIER_MODE=fake`).
const ADMIN = "admin@nomadia.example";

test.describe.configure({ mode: "serial" });

const ids: Record<string, string> = {};

test.beforeAll(async () => {
  resetData();
  const failed = await createTicket("failed", {
    subject: "Reintentar desde el detalle",
  });
  ids.failed = failed.ticket.id;
  const classified = await createTicket("llm", {
    subject: "Ya clasificado",
  });
  ids.classified = classified.ticket.id;
});

test.afterAll(() => {
  resetData();
});

const RETRY = { name: "Reintentar clasificación" } as const;

test("AT-10 el administrador reintenta un ticket sin clasificar desde el detalle y queda clasificado, en Nuevo, asignado y con evento classified", async ({
  context,
  page,
}) => {
  await signInAs(context, ADMIN);
  await page.goto(`/tickets/${ids.failed}`);

  await page.getByRole("button", RETRY).click();
  // Mientras reintenta el botón cambia de nombre («Reintentando…»), así que su ausencia no basta:
  // se espera a que el ticket quede clasificado en la base y a que el detalle se refresque.
  const client = secretClient();
  await expect
    .poll(async () => {
      const { data } = await client
        .from("tickets")
        .select("classification_status")
        .eq("id", ids.failed)
        .single();
      return data?.classification_status;
    })
    .toBe("classified");
  await expect(page.getByRole("button", RETRY)).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Reintentando…" })).toHaveCount(
    0,
  );

  const { data, error } = await client
    .from("tickets")
    .select("classification_status, status, assignee_id")
    .eq("id", ids.failed)
    .single();
  expect(error).toBeNull();
  expect(data?.classification_status).toBe("classified");
  expect(data?.status).toBe("new");
  expect(data?.assignee_id).not.toBeNull();

  const events = await client
    .from("ticket_events")
    .select("type")
    .eq("ticket_id", ids.failed)
    .eq("type", "classified");
  expect(events.error).toBeNull();
  expect(events.data).toHaveLength(1);
});

test("AT-10 el administrador no ve Reintentar en un ticket clasificado", async ({
  context,
  page,
}) => {
  await signInAs(context, ADMIN);
  await page.goto(`/tickets/${ids.classified}`);

  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("button", RETRY)).toHaveCount(0);
});
