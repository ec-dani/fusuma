import { expect, it } from "vitest";
import { createTicket } from "../harness/factory";
import { query } from "../harness/sql";
import {
  applyArgs,
  applyClassification,
  categoryOwner,
  readTicket,
} from "./helpers";

it("AT-14 un ticket nuevo va al responsable vigente de la categoría", async () => {
  const original = await categoryOwner("facturacion");
  const lucia = String(
    query("select id from public.profiles where full_name = 'Lucía Ferrer'")[0]
      ?.id,
  );
  expect(lucia).not.toBe(original);

  const before = (await createTicket("pending")).ticket.id;
  expect((await applyClassification(applyArgs(before))).data).toBe(true);

  try {
    query(
      `update public.categories set owner_id = '${lucia}' where code = 'facturacion' returning code`,
    );
    const after = (await createTicket("pending")).ticket.id;
    expect((await applyClassification(applyArgs(after))).data).toBe(true);

    expect((await readTicket(after)).assignee_id).toBe(lucia);
    expect((await readTicket(before)).assignee_id).toBe(original);
  } finally {
    query(
      `update public.categories set owner_id = '${original}' where code = 'facturacion' returning code`,
    );
  }
});
