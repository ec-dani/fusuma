import { expect, test } from "@playwright/test";
import { secretClient } from "../db/harness/clients";
import { createTicket } from "../db/harness/factory";
import { resetData } from "./harness/data";

async function count(table: string): Promise<number> {
  const { count: total, error } = await secretClient()
    .from(table)
    .select("*", { count: "exact", head: true });
  if (error) throw new Error(`No se pudo contar ${table}: ${error.message}`);
  return total ?? 0;
}

test("TP-20 el reinicio de datos vacía tickets y eventos y conserva el seed", async () => {
  await createTicket("llm");
  await createTicket("manual");
  expect(await count("tickets")).toBeGreaterThanOrEqual(2);
  expect(await count("ticket_events")).toBeGreaterThanOrEqual(2);
  const profiles = await count("profiles");
  const categories = await count("categories");
  expect(profiles).toBe(5);
  expect(categories).toBe(4);

  resetData();

  expect(await count("tickets")).toBe(0);
  expect(await count("ticket_events")).toBe(0);
  expect(await count("profiles")).toBe(profiles);
  expect(await count("categories")).toBe(categories);
});

test("TP-20 tras reiniciar se pueden crear tickets de nuevo", async () => {
  resetData();
  const { ticket } = await createTicket("pending");
  expect(ticket.id).toBeTruthy();
  expect(await count("tickets")).toBe(1);
  resetData();
});
