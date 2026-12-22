// Factoría de tickets de pruebas (C-02, CA-8, DD-5): crea un ticket en cada estado con sus eventos,
// con el cliente de clave secreta y respetando los CHECK y los triggers. Cada llamada usa un
// `external_id` nuevo y nunca borra nada: `ticket_events` es solo de inserción (DA-4 de T2-04).
import { randomUUID } from "node:crypto";
import { secretClient } from "./clients";

export type TicketKind =
  "pending" | "failed" | "llm" | "manual" | "resolved" | "reassigned";

export type TicketRow = Record<string, unknown> & {
  id: string;
  external_id: string | null;
  classification_status: string;
  status: string | null;
  category_code: string | null;
  model_category_code: string | null;
  model_confidence: number | string | null;
  reassigned_unseen: boolean;
};

export type EventRow = Record<string, unknown> & { id: number; type: string };

type Directory = {
  adminId: string;
  /** Responsable de cada categoría, por código. */
  owners: Map<string, string>;
};

let directory: Promise<Directory> | undefined;

function loadDirectory(): Promise<Directory> {
  directory ??= (async () => {
    const client = secretClient();
    const profiles = await client.from("profiles").select("id, role");
    const categories = await client.from("categories").select("code, owner_id");
    if (profiles.error || categories.error) {
      throw new Error(
        "La factoría necesita el seed ejecutado (perfiles y categorías)",
      );
    }
    const admin = profiles.data.find((row) => row.role === "admin");
    if (!admin)
      throw new Error("La factoría necesita el administrador del seed");
    return {
      adminId: admin.id as string,
      owners: new Map(
        categories.data.map((row) => [
          row.code as string,
          row.owner_id as string,
        ]),
      ),
    };
  })();
  return directory;
}

const BASE_CATEGORY = "reservas";
const CORRECTED_CATEGORY = "facturacion";

export async function createTicket(
  kind: TicketKind,
  overrides: Record<string, unknown> = {},
): Promise<{ ticket: TicketRow; events: EventRow[] }> {
  const { adminId, owners } = await loadDirectory();
  const client = secretClient();
  const unique = randomUUID();
  const category =
    (overrides.category_code as string | undefined) ?? BASE_CATEGORY;
  const owner = owners.get(category);
  if (!owner) throw new Error(`Categoría desconocida: ${category}`);

  const base = {
    source: "email",
    external_id: `test-${unique}`,
    from_name: "Cliente de prueba",
    from_email: "cliente.prueba@example.com",
    subject: `Ticket de prueba ${unique}`,
    body: "Cuerpo del correo de prueba.",
    received_at: new Date().toISOString(),
  };
  const classified = {
    classification_status: "classified",
    category_code: category,
    assignee_id: owner,
    status: "new",
    classified_at: new Date().toISOString(),
  };
  const llm = {
    ...classified,
    classification_source: "llm",
    model_category_code: category,
    model_confidence: 0.95,
    model_reason: "Motivo de la clasificación de prueba.",
    model_id: "test-model",
    prompt_version: "test-v1",
  };

  let fields: Record<string, unknown>;
  let events: Array<Record<string, unknown>>;
  switch (kind) {
    case "pending":
      fields = {};
      events = [{ type: "created" }];
      break;
    case "failed":
      fields = {
        classification_status: "failed",
        classification_attempts: 3,
        last_classification_error: "Fallo de prueba tras tres intentos.",
      };
      events = [
        { type: "created" },
        { type: "classification_failed", details: { attempts: 3 } },
      ];
      break;
    case "llm":
      fields = llm;
      events = [
        { type: "created" },
        {
          type: "classified",
          to_category_code: category,
          to_assignee_id: owner,
        },
      ];
      break;
    case "manual":
      fields = { ...classified, classification_source: "manual_assignment" };
      events = [
        { type: "created" },
        {
          type: "category_assigned",
          actor_id: adminId,
          to_category_code: category,
          to_assignee_id: owner,
        },
      ];
      break;
    case "resolved":
      fields = { ...llm, status: "resolved" };
      events = [
        { type: "created" },
        {
          type: "classified",
          to_category_code: category,
          to_assignee_id: owner,
        },
        {
          type: "status_changed",
          actor_id: owner,
          from_status: "new",
          to_status: "resolved",
        },
      ];
      break;
    case "reassigned": {
      const newOwner = owners.get(CORRECTED_CATEGORY);
      if (!newOwner)
        throw new Error(`Categoría desconocida: ${CORRECTED_CATEGORY}`);
      fields = {
        ...llm,
        category_code: CORRECTED_CATEGORY,
        assignee_id: newOwner,
        reassigned_unseen: true,
        reviewed_by: adminId,
        reviewed_at: new Date().toISOString(),
      };
      events = [
        { type: "created" },
        {
          type: "classified",
          to_category_code: category,
          to_assignee_id: owner,
        },
        {
          type: "category_corrected",
          actor_id: adminId,
          from_category_code: category,
          to_category_code: CORRECTED_CATEGORY,
          from_assignee_id: owner,
          to_assignee_id: newOwner,
        },
      ];
      break;
    }
  }

  const inserted = await client
    .from("tickets")
    .insert({ ...base, ...fields, ...overrides })
    .select()
    .single();
  if (inserted.error) {
    // Se conserva el SQLSTATE para que las pruebas de CHECK comprueben el código (AT-41).
    throw Object.assign(
      new Error(
        `La factoría no pudo crear el ticket ${kind}: ${inserted.error.message}`,
      ),
      { code: inserted.error.code },
    );
  }
  const ticket = inserted.data as TicketRow;

  // Una sola inserción conserva el orden de los eventos en el identificador.
  const stored = await client
    .from("ticket_events")
    .insert(events.map((event) => ({ ...event, ticket_id: ticket.id })))
    .select();
  if (stored.error) {
    throw new Error(
      `La factoría no pudo crear los eventos de ${kind}: ${stored.error.message}`,
    );
  }
  return {
    ticket,
    events: (stored.data as EventRow[]).sort((a, b) => a.id - b.id),
  };
}
