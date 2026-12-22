import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Página `/` (T6-01, RF-39, DP-05): lleva a cada rol a su pantalla y, sin sesión o sin perfil
// válido, a `/login`. `redirect` lanza en Next; el doble lanza un centinela.
const getCurrentUser = vi.fn();
const redirect = vi.fn((to: string) => {
  throw new Error(`REDIRECT:${to}`);
});

beforeEach(() => {
  vi.resetModules();
  vi.clearAllMocks();
  vi.doMock("server-only", () => ({}));
  vi.doMock("next/navigation", () => ({ redirect }));
  vi.doMock("@/server/supabase/current-user", () => ({ getCurrentUser }));
});

afterEach(() => {
  for (const name of [
    "server-only",
    "next/navigation",
    "@/server/supabase/current-user",
  ])
    vi.doUnmock(name);
});

async function visit(): Promise<string> {
  const { default: Home } = await import("@/app/page");
  try {
    await Home();
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.startsWith("REDIRECT:")) return message.slice(9);
    throw error;
  }
  throw new Error("la página no redirigió");
}

describe("página /", () => {
  it("AT-30 / sin sesión redirige a /login", async () => {
    getCurrentUser.mockResolvedValue(null);
    expect(await visit()).toBe("/login");
  });

  it("AT-30 / con un perfil no válido redirige a /login", async () => {
    // `getCurrentUser` da null también si el perfil falta, no se lee o el rol no se conoce.
    getCurrentUser.mockResolvedValue(null);
    expect(await visit()).toBe("/login");
    expect(redirect).toHaveBeenCalledTimes(1);
  });

  it("AT-30 / lleva al administrador a /admin y al responsable a /board", async () => {
    getCurrentUser.mockResolvedValue({
      userId: "u1",
      fullName: "Lucía Admin",
      role: "admin",
    });
    expect(await visit()).toBe("/admin");

    vi.resetModules();
    vi.doMock("next/navigation", () => ({ redirect }));
    getCurrentUser.mockResolvedValue({
      userId: "u2",
      fullName: "Marc Responsable",
      role: "owner",
    });
    expect(await visit()).toBe("/board");
  });
});
