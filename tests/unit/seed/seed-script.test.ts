import { describe, expect, it, vi } from "vitest";

// `server-only` y `next/*` fallan al importarse fuera de Next: si el seed los
// tocara, cargarlo rompería (CA-4).
vi.mock("server-only", () => {
  throw new Error("scripts/seed.ts no puede importar server-only");
});
vi.mock("next/headers", () => {
  throw new Error("scripts/seed.ts no puede importar next/*");
});

describe("Script de seed", () => {
  it("AT-41 el script carga sin server-only ni next y exige sus variables", async () => {
    const { main } = await import("../../../scripts/seed");
    const createClient = vi.fn();

    await expect(
      main(
        {
          NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:54321",
          NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "publicable",
          SUPABASE_SECRET_KEY: "secreta",
        },
        { createClient },
      ),
    ).rejects.toThrow(/DEMO_PASSWORD/);

    await expect(
      main({ DEMO_PASSWORD: "x" }, { createClient }),
    ).rejects.toThrow(/SUPABASE_SECRET_KEY|NEXT_PUBLIC_SUPABASE_URL/);

    // Con la configuración incompleta no se llega a construir ningún cliente.
    expect(createClient).not.toHaveBeenCalled();
  });
});
