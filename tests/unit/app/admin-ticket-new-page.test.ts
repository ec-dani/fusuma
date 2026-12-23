import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { INGEST_MAX_DURATION_SECONDS } from "@/server/actions/ingest-config";

// Página `/admin/tickets/new` (T6-12, RF-23): solo el administrador ve el formulario (el layout solo
// exige sesión; el rol lo comprueba cada página, ARCHITECTURE §6) y aloja la acción, que clasifica.
const PAGE = "src/app/admin/tickets/new/page.tsx";
const getCurrentUser = vi.fn();
const redirect = vi.fn((to: string) => {
  throw new Error(`REDIRECT:${to}`);
});

beforeEach(() => {
  vi.resetModules();
  vi.clearAllMocks();
  vi.doMock("server-only", () => ({}));
  vi.doMock("next/navigation", () => ({
    redirect,
    useRouter: () => ({ push: vi.fn() }),
  }));
  vi.doMock("@/server/supabase/current-user", () => ({ getCurrentUser }));
  vi.doMock("@/server/actions/create-manual-ticket", () => ({
    createManualTicket: vi.fn(),
  }));
});

afterEach(() => {
  for (const name of [
    "server-only",
    "next/navigation",
    "@/server/supabase/current-user",
    "@/server/actions/create-manual-ticket",
  ])
    vi.doUnmock(name);
});

async function visit() {
  const { default: NewTicketPage } =
    await import("@/app/admin/tickets/new/page");
  return NewTicketPage();
}

describe("página /admin/tickets/new", () => {
  it("AT-12 un administrador ve el título y el formulario de alta", async () => {
    getCurrentUser.mockResolvedValue({
      userId: "u1",
      fullName: "Admin",
      role: "admin",
    });

    const html = renderToStaticMarkup(await visit());

    expect(redirect).not.toHaveBeenCalled();
    expect(html).toMatch(/<h1[^>]*>Nuevo ticket<\/h1>/);
    expect(html).toMatch(/<form[\s\S]*Crear ticket[\s\S]*<\/form>/);
  });

  it("AT-12 un responsable va a su tablero sin ver el formulario", async () => {
    getCurrentUser.mockResolvedValue({
      userId: "u2",
      fullName: "Responsable",
      role: "owner",
    });

    await expect(visit()).rejects.toThrow("REDIRECT:/board");
  });

  it("AT-12 sin sesión (o sin perfil válido) va a /login", async () => {
    getCurrentUser.mockResolvedValue(null);

    await expect(visit()).rejects.toThrow("REDIRECT:/login");
  });

  it("AT-12 maxDuration es un literal igual al de la ingesta, porque Next no admite una constante importada", () => {
    const source = readFileSync(join(process.cwd(), PAGE), "utf8");
    const match = /export const maxDuration = (\d+);/.exec(source);

    expect(match).not.toBeNull();
    expect(Number(match?.[1])).toBe(INGEST_MAX_DURATION_SECONDS);
  });
});

describe("página /admin/tickets/new rediseñada", () => {
  it("TP-26 tiene enlace de vuelta a /admin y la nota de que la categoría la asigna el clasificador", async () => {
    getCurrentUser.mockResolvedValue({
      userId: "u1",
      fullName: "Admin",
      role: "admin",
    });
    const html = renderToStaticMarkup(await visit());
    expect(html).toMatch(
      /<a[^>]*href="\/admin"[^>]*>Volver a Administración<\/a>/,
    );
    expect(html).toContain(
      "La categoría la asigna automáticamente el clasificador",
    );
    expect(html).toMatch(/class="[^"]*\bmax-w-2xl\b/);
  });
});
