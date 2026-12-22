// Seed de usuarios demo, perfiles y categorías (DATA_MODEL §7, T2-07). No lee el entorno ni el disco:
// recibe un cliente de sistema y la contraseña, y es idempotente (DD-1, DD-2).
import type { SupabaseClient } from "@supabase/supabase-js";

type DemoUser = {
  email: string;
  fullName: string;
  role: "admin" | "owner";
};

const DEMO_USERS: readonly DemoUser[] = [
  {
    email: "admin@nomadia.example",
    fullName: "Administración Soporte",
    role: "admin",
  },
  {
    email: "lucia.ferrer@nomadia.example",
    fullName: "Lucía Ferrer",
    role: "owner",
  },
  {
    email: "marc.oliver@nomadia.example",
    fullName: "Marc Oliver",
    role: "owner",
  },
  {
    email: "irene.salas@nomadia.example",
    fullName: "Irene Salas",
    role: "owner",
  },
  {
    email: "dani.pons@nomadia.example",
    fullName: "Dani Pons",
    role: "owner",
  },
];

const CATEGORIES = [
  {
    code: "reservas",
    name: "Reservas y modificaciones",
    ownerEmail: "lucia.ferrer@nomadia.example",
  },
  {
    code: "facturacion",
    name: "Facturación y pagos",
    ownerEmail: "marc.oliver@nomadia.example",
  },
  {
    code: "incidencias",
    name: "Incidencias en destino",
    ownerEmail: "irene.salas@nomadia.example",
  },
  {
    code: "acceso",
    name: "Acceso y soporte técnico",
    ownerEmail: "dani.pons@nomadia.example",
  },
] as const;

async function upsertUsers(
  client: SupabaseClient,
  password: string,
): Promise<Map<string, string>> {
  const { data, error } = await client.auth.admin.listUsers({
    page: 1,
    perPage: 1000,
  });
  if (error)
    throw new Error(`No se pudo listar los usuarios: ${error.message}`);

  const ids = new Map<string, string>();
  for (const user of DEMO_USERS) {
    const existing = data.users.find(
      (candidate) => candidate.email === user.email,
    );
    if (existing) {
      const updated = await client.auth.admin.updateUserById(existing.id, {
        password,
        email_confirm: true,
      });
      if (updated.error) {
        throw new Error(
          `No se pudo actualizar ${user.email}: ${updated.error.message}`,
        );
      }
      ids.set(user.email, existing.id);
    } else {
      const created = await client.auth.admin.createUser({
        email: user.email,
        password,
        email_confirm: true,
      });
      if (created.error || !created.data.user) {
        throw new Error(
          `No se pudo crear ${user.email}: ${created.error?.message ?? "sin usuario"}`,
        );
      }
      ids.set(user.email, created.data.user.id);
    }
  }
  return ids;
}

async function upsertProfiles(
  client: SupabaseClient,
  ids: Map<string, string>,
): Promise<void> {
  const rows = DEMO_USERS.map((user) => ({
    id: ids.get(user.email),
    full_name: user.fullName,
    role: user.role,
  }));
  const { error } = await client
    .from("profiles")
    .upsert(rows, { onConflict: "id" });
  if (error)
    throw new Error(`No se pudieron guardar los perfiles: ${error.message}`);
}

async function upsertCategories(
  client: SupabaseClient,
  ids: Map<string, string>,
): Promise<void> {
  const rows = CATEGORIES.map((category, index) => ({
    code: category.code,
    name: category.name,
    owner_id: ids.get(category.ownerEmail),
    sort_order: index + 1,
  }));
  const { error } = await client
    .from("categories")
    .upsert(rows, { onConflict: "code" });
  if (error)
    throw new Error(`No se pudieron guardar las categorías: ${error.message}`);
}

export async function runSeed(
  client: SupabaseClient,
  demoPassword: string,
): Promise<void> {
  const ids = await upsertUsers(client, demoPassword);
  await upsertProfiles(client, ids);
  await upsertCategories(client, ids);
}
