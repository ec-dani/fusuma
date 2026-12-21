import { describe, expect, it } from "vitest";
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
});
