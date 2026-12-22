import { randomUUID } from "node:crypto";
import { beforeAll, describe, expect, it } from "vitest";
import { isLowConfidence } from "../../../src/domain/low-confidence";
import { listTickets } from "../../../src/server/tickets/read/list";
import type { TicketFilters } from "../../../src/server/tickets/read/types";
import { anonClient, clientFor, secretClient } from "../harness/clients";
import { createTicket } from "../harness/factory";

const ADMIN = "admin@nomadia.example";
const LUCIA = "lucia.ferrer@nomadia.example";
const AT = (n: number) =>
  `2031-04-${String(n).padStart(2, "0")}T10:00:00+00:00`;

type Mine = {
  key: string;
  id: string;
  status: string | null;
  category: string | null;
  assignee: string | null;
  unclassified: boolean;
};

const mine = new Map<string, Mine>();
let luciaId = "";
let marcId = "";
let adminId = "";

async function make(
  key: string,
  kind: Parameters<typeof createTicket>[0],
  overrides: Record<string, unknown>,
  expected: Partial<Mine>,
  day: number,
) {
  const tag = randomUUID();
  const { ticket } = await createTicket(kind, {
    subject: `${key} ${tag}`,
    received_at: AT(day),
    ...overrides,
  });
  mine.set(ticket.id, {
    key,
    id: ticket.id,
    status: null,
    category: null,
    assignee: null,
    unclassified: false,
    ...expected,
  });
}

const keys = (items: { id: string }[]) =>
  items
    .filter((item) => mine.has(item.id))
    .map((item) => mine.get(item.id)?.key);

async function profileId(name: string): Promise<string> {
  const { data, error } = await secretClient()
    .from("profiles")
    .select("id")
    .eq("full_name", name)
    .single();
  if (error) throw error;
  return data.id as string;
}

beforeAll(async () => {
  luciaId = await profileId("Lucía Ferrer");
  marcId = await profileId("Marc Oliver");
  adminId = await profileId("Administración Soporte");
  const own = {
    status: "in_progress",
    category: "reservas",
    assignee: luciaId,
  };
  await make("A", "llm", { status: "in_progress" }, own, 1);
  await make("B", "llm", {}, { ...own, status: "new" }, 2);
  await make(
    "C",
    "llm",
    { status: "in_progress", category_code: "facturacion" },
    { status: "in_progress", category: "facturacion", assignee: marcId },
    3,
  );
  await make("D", "pending", {}, { unclassified: true }, 4);
  await make("E", "failed", {}, { unclassified: true }, 5);
  await make(
    "F",
    "llm",
    { model_confidence: 0.69 },
    { ...own, status: "new" },
    6,
  );
  await make(
    "G",
    "llm",
    { model_confidence: 0.7 },
    { ...own, status: "new" },
    7,
  );
  await make(
    "H",
    "llm",
    { model_confidence: 0.69, reviewed_by: adminId, reviewed_at: AT(20) },
    { ...own, status: "new" },
    8,
  );
  await make("I", "manual", {}, { ...own, status: "new" }, 9);
  await make(
    "J",
    "llm",
    { model_confidence: 0.75 },
    { ...own, status: "new" },
    10,
  );
}, 120_000);

describe("listTickets como administrador", () => {
  it("AT-24 sin filtros devuelve todos los de la prueba, también los sin clasificar, por fecha descendente y con los campos de C-08", async () => {
    const list = await listTickets(await clientFor(ADMIN), {}, 0.7);

    expect(keys(list)).toEqual([
      "J",
      "I",
      "H",
      "G",
      "F",
      "E",
      "D",
      "C",
      "B",
      "A",
    ]);
    const a = list.find((item) => mine.get(item.id)?.key === "A");
    expect(a).toMatchObject({
      fromName: "Cliente de prueba",
      fromEmail: "cliente.prueba@example.com",
      categoryCode: "reservas",
      status: "in_progress",
      assignee: { id: luciaId, name: "Lucía Ferrer" },
      classificationStatus: "classified",
      unclassified: false,
      lowConfidence: false,
    });
    const d = list.find((item) => mine.get(item.id)?.key === "D");
    expect(d).toMatchObject({
      unclassified: true,
      assignee: null,
      categoryCode: null,
      status: null,
      lowConfidence: false,
    });
  });

  it("AT-24 estado, categoría y responsable se combinan con AND en todas las combinaciones", async () => {
    const admin = await clientFor(ADMIN);
    const statuses = [undefined, "in_progress"] as const;
    const categories = [undefined, "reservas"] as const;
    const assignees = [undefined, luciaId] as const;
    for (const status of statuses) {
      for (const categoryCode of categories) {
        for (const assigneeId of assignees) {
          const filters: TicketFilters = {
            ...(status && { status }),
            ...(categoryCode && { categoryCode }),
            ...(assigneeId && { assigneeId }),
          };
          const expected = [...mine.values()]
            .filter(
              (t) =>
                (!status || t.status === status) &&
                (!categoryCode || t.category === categoryCode) &&
                (!assigneeId || t.assignee === assigneeId),
            )
            .map((t) => t.key);

          const list = await listTickets(admin, filters, 0.7);

          expect(new Set(keys(list)), JSON.stringify(filters)).toEqual(
            new Set(expected),
          );
        }
      }
    }
    const triple = await listTickets(
      admin,
      { status: "in_progress", categoryCode: "reservas", assigneeId: luciaId },
      0.7,
    );
    expect(keys(triple)).toEqual(["A"]);
  });

  it("AT-24 «Sin clasificar» devuelve pending y failed, y combinado con otro filtro devuelve vacío", async () => {
    const admin = await clientFor(ADMIN);

    expect(keys(await listTickets(admin, { unclassified: true }, 0.7))).toEqual(
      ["E", "D"],
    );
    for (const filters of [
      { unclassified: true, status: "new" },
      { unclassified: true, categoryCode: "reservas" },
      { unclassified: true, assigneeId: luciaId },
      { unclassified: true, lowConfidence: true },
    ] as TicketFilters[]) {
      expect(
        keys(await listTickets(admin, filters, 0.7)),
        JSON.stringify(filters),
      ).toEqual([]);
    }
  });

  it("AT-28 con umbral 0,70 solo F es baja confianza: no G (0,70), ni H (revisado), ni I (manual)", async () => {
    const list = await listTickets(
      await clientFor(ADMIN),
      { lowConfidence: true },
      0.7,
    );

    expect(keys(list)).toEqual(["F"]);
  });

  it("AT-28 con umbral 0,8 el 0,75 y el 0,70 pasan a señalados sin tocar la base de datos", async () => {
    const admin = await clientFor(ADMIN);

    const list = await listTickets(admin, { lowConfidence: true }, 0.8);

    expect(keys(list)).toEqual(["J", "G", "F"]);
    expect(
      keys(
        await listTickets(
          admin,
          { lowConfidence: true, categoryCode: "reservas" },
          0.8,
        ),
      ),
    ).toEqual(["J", "G", "F"]);
  });

  it("AT-28 la marca lowConfidence de cada fila coincide con isLowConfidence del dominio", async () => {
    const admin = await clientFor(ADMIN);
    const ids = [...mine.keys()];
    const rows = await secretClient()
      .from("tickets")
      .select("id, classification_source, model_confidence, reviewed_at")
      .in("id", ids);
    expect(rows.error).toBeNull();

    for (const threshold of [0.7, 0.8]) {
      const list = await listTickets(admin, {}, threshold);
      for (const row of rows.data ?? []) {
        const item = list.find((candidate) => candidate.id === row.id);
        expect(item?.lowConfidence, `${row.id} ${threshold}`).toBe(
          isLowConfidence(
            {
              classificationSource: row.classification_source,
              modelConfidence:
                row.model_confidence === null
                  ? null
                  : Number(row.model_confidence),
              reviewedAt: row.reviewed_at,
            },
            threshold,
          ),
        );
      }
    }
  });
});

describe("listTickets con otras sesiones", () => {
  it("AT-31 un responsable solo recibe los tickets que RLS le deja ver", async () => {
    const list = await listTickets(await clientFor(LUCIA), {}, 0.7);

    expect(list.every((item) => item.assignee?.id === luciaId)).toBe(true);
    expect(keys(list)).not.toContain("C");
    expect(keys(list)).not.toContain("D");
  });

  it("AT-31 anon no obtiene ningún ticket", async () => {
    const outcome = await listTickets(anonClient(), {}, 0.7).then(
      (list) => list,
      () => [],
    );

    expect(outcome).toEqual([]);
  });
});
