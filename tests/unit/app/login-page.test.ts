import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Página `/login` (T6-02, RF-39): con sesión válida lleva a la pantalla del rol; sin sesión, o con
// una sesión sin perfil válido (DD-3, sin bucle), muestra el formulario.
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
  vi.doMock("@/server/actions/auth", () => ({ signIn: vi.fn() }));
});

afterEach(() => {
  for (const name of [
    "server-only",
    "next/navigation",
    "@/server/supabase/current-user",
    "@/server/actions/auth",
  ])
    vi.doUnmock(name);
});

async function visit() {
  const { default: LoginPage } = await import("@/app/login/page");
  return LoginPage();
}

describe("página /login", () => {
  it("AT-30 /login con sesión válida redirige a la pantalla del rol", async () => {
    getCurrentUser.mockResolvedValue({
      userId: "u1",
      fullName: "Lucía Admin",
      role: "admin",
    });
    await expect(visit()).rejects.toThrow("REDIRECT:/admin");

    vi.resetModules();
    vi.doMock("next/navigation", () => ({ redirect }));
    getCurrentUser.mockResolvedValue({
      userId: "u2",
      fullName: "Marc Responsable",
      role: "owner",
    });
    await expect(visit()).rejects.toThrow("REDIRECT:/board");
  });

  it("AT-30 /login sin sesión muestra el formulario", async () => {
    getCurrentUser.mockResolvedValue(null);

    const html = renderToStaticMarkup(await visit());

    expect(redirect).not.toHaveBeenCalled();
    expect(html).toContain("<h1");
    expect(html).toContain("Iniciar sesión");
    expect(html).toMatch(/<form/);
    expect(html).toMatch(/<button[^>]*type="submit"[^>]*>Entrar<\/button>/);
  });

  it("AT-30 /login con sesión sin perfil válido muestra el formulario sin redirigir", async () => {
    // `getCurrentUser` da null si hay sesión pero el perfil falta o su rol no se conoce.
    getCurrentUser.mockResolvedValue(null);

    const html = renderToStaticMarkup(await visit());

    expect(redirect).not.toHaveBeenCalled();
    expect(html).toMatch(/<form/);
  });
});

describe("página /login rediseñada", () => {
  it("TP-26 el formulario va en una tarjeta centrada con la marca Nomadia Travel · Mesa de soporte", async () => {
    getCurrentUser.mockResolvedValue(null);
    const html = renderToStaticMarkup(await visit());
    expect(html).toMatch(/class="[^"]*\brounded-2xl\b[^"]*"/);
    expect(html).toMatch(/<svg[^>]*aria-hidden="true"/);
    expect(html).toContain("Nomadia Travel");
    expect(html).not.toContain("Fusuma");
    expect(html).toContain("Mesa de soporte");
  });
});
