import { describe, expect, it } from "vitest";
import { anonClient, clientFor, secretClient } from "./clients";
import { getEnv } from "./env";
import { query } from "./sql";

describe("Arnés de pruebas DB (C-02)", () => {
  it("TP-20 el arnés recrea la base y expone el entorno local", () => {
    const env = getEnv();

    // CA-6: la URL y las claves vienen de `supabase status`, no de un fichero .env*.
    expect(env.url).toMatch(/^http:\/\/(127\.0\.0\.1|localhost):\d+$/);
    expect(env.publishableKey.length).toBeGreaterThan(20);
    expect(env.secretKey.length).toBeGreaterThan(20);
    expect(env.secretKey).not.toBe(env.publishableKey);

    // La base existe con las migraciones aplicadas por `db reset`.
    const rows = query(
      "select count(*)::int as n from supabase_migrations.schema_migrations",
    );
    expect(Number(rows[0]?.n)).toBeGreaterThanOrEqual(5);
  });

  it("TP-20 tras el arranque están los cinco usuarios demo", async () => {
    // Sin ejecutar `runSeed` en la prueba: lo hace el arranque del arnés (CA-6).
    const { data, error } = await secretClient().auth.admin.listUsers({
      page: 1,
      perPage: 1000,
    });
    expect(error).toBeNull();
    expect(data?.users.map((user) => user.email).sort()).toEqual([
      "admin@nomadia.example",
      "dani.pons@nomadia.example",
      "irene.salas@nomadia.example",
      "lucia.ferrer@nomadia.example",
      "marc.oliver@nomadia.example",
    ]);
  });

  it("TP-20 cada cliente actúa con su rol", async () => {
    const lucia = await clientFor("lucia.ferrer@nomadia.example");
    const own = await lucia.from("profiles").select("full_name");
    expect(own.error).toBeNull();
    expect(own.data?.map((row) => row.full_name)).toContain("Lucía Ferrer");

    // `anon` no tiene ningún privilegio de tabla (DA-5 de T2-04).
    const denied = await anonClient().from("profiles").select("id");
    expect(denied.error?.code).toBe("42501");

    const all = await secretClient().from("profiles").select("id");
    expect(all.error).toBeNull();
    expect(all.data).toHaveLength(5);
  });
});
