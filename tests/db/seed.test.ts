import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";
import { runSeed } from "../../scripts/seed/seed";
import { getEnv } from "./harness/env";

const DEMO_USERS = [
  ["admin@nomadia.example", "Administración Soporte", "admin"],
  ["lucia.ferrer@nomadia.example", "Lucía Ferrer", "owner"],
  ["marc.oliver@nomadia.example", "Marc Oliver", "owner"],
  ["irene.salas@nomadia.example", "Irene Salas", "owner"],
  ["dani.pons@nomadia.example", "Dani Pons", "owner"],
] as const;

const CATEGORY_OWNERS = [
  ["reservas", "lucia.ferrer@nomadia.example", 1],
  ["facturacion", "marc.oliver@nomadia.example", 2],
  ["incidencias", "irene.salas@nomadia.example", 3],
  ["acceso", "dani.pons@nomadia.example", 4],
] as const;

function systemClient(): SupabaseClient {
  const env = getEnv();
  return createClient(env.url, env.secretKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

async function authUsers(client: SupabaseClient) {
  const { data, error } = await client.auth.admin.listUsers({
    page: 1,
    perPage: 1000,
  });
  if (error) throw error;
  return data.users;
}

describe("Seed de usuarios demo y categorías", () => {
  it("AT-41 tras el seed hay 5 usuarios, 5 perfiles y 4 categorías", async () => {
    const client = systemClient();
    await runSeed(client, getEnv().demoPassword);

    const users = await authUsers(client);
    expect(users.map((user) => user.email).sort()).toEqual(
      DEMO_USERS.map(([email]) => email).sort(),
    );
    expect(users.every((user) => user.email_confirmed_at)).toBe(true);

    const profiles = await client
      .from("profiles")
      .select("id, full_name, role");
    expect(profiles.error).toBeNull();
    for (const [email, fullName, role] of DEMO_USERS) {
      const user = users.find((candidate) => candidate.email === email);
      expect(profiles.data).toContainEqual({
        id: user?.id,
        full_name: fullName,
        role,
      });
    }
    expect(profiles.data).toHaveLength(5);

    const categories = await client
      .from("categories")
      .select("code, owner_id, sort_order")
      .order("sort_order");
    expect(categories.error).toBeNull();
    expect(
      categories.data?.map((row) => [
        row.code,
        users.find((user) => user.id === row.owner_id)?.email,
        row.sort_order,
      ]),
    ).toEqual(CATEGORY_OWNERS.map((row) => [...row]));
  });

  it("AT-41 una segunda ejecución con otra contraseña no duplica nada", async () => {
    const client = systemClient();
    const before = await authUsers(client);

    await runSeed(client, "otra-contraseña-demo-2026");
    const after = await authUsers(client);

    expect(after.map((user) => user.id).sort()).toEqual(
      before.map((user) => user.id).sort(),
    );
    const profiles = await client.from("profiles").select("id");
    const categories = await client.from("categories").select("code");
    expect(profiles.data).toHaveLength(5);
    expect(categories.data).toHaveLength(4);

    const env = getEnv();
    const anon = createClient(env.url, env.publishableKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const signIn = await anon.auth.signInWithPassword({
      email: "admin@nomadia.example",
      password: "otra-contraseña-demo-2026",
    });
    expect(signIn.error).toBeNull();

    // Se restablece la contraseña del arnés para las pruebas siguientes.
    await runSeed(client, env.demoPassword);
  });

  it("AT-30 los cinco usuarios inician sesión con la contraseña demo", async () => {
    const env = getEnv();
    await runSeed(systemClient(), env.demoPassword);

    for (const [email] of DEMO_USERS) {
      const client = createClient(env.url, env.publishableKey, {
        auth: { autoRefreshToken: false, persistSession: false },
      });
      const ok = await client.auth.signInWithPassword({
        email,
        password: env.demoPassword,
      });
      expect(ok.error, email).toBeNull();
      expect(ok.data.user?.email).toBe(email);

      const bad = await client.auth.signInWithPassword({
        email,
        password: `${env.demoPassword}-incorrecta`,
      });
      expect(bad.error, email).not.toBeNull();
    }
  });
});
