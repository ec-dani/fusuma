import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Estructura de las pantallas autenticadas (T6-01, DD-1, DD-7): el shell exige sesión, pone la
// cabecera y un `main` con enlace «Saltar al contenido»; los tres layouts solo delegan en él.
const getCurrentUser = vi.fn();
const redirect = vi.fn((to: string) => {
  throw new Error(`REDIRECT:${to}`);
});
const signOut = vi.fn();

beforeEach(() => {
  vi.resetModules();
  vi.clearAllMocks();
  vi.doMock("server-only", () => ({}));
  vi.doMock("next/navigation", () => ({
    redirect,
    usePathname: () => "/admin",
  }));
  vi.doMock("@/server/supabase/current-user", () => ({ getCurrentUser }));
  vi.doMock("@/server/actions/auth", () => ({ signOut }));
});

afterEach(() => {
  for (const name of [
    "server-only",
    "next/navigation",
    "@/server/supabase/current-user",
    "@/server/actions/auth",
    "@/components/authenticated-shell",
  ])
    vi.doUnmock(name);
});

describe("AuthenticatedShell", () => {
  it("AT-30 el shell sin sesión redirige a /login", async () => {
    getCurrentUser.mockResolvedValue(null);
    const { AuthenticatedShell } =
      await import("@/components/authenticated-shell");

    await expect(
      AuthenticatedShell({ children: createElement("p", null, "secreto") }),
    ).rejects.toThrow("REDIRECT:/login");
  });

  it("AT-30 el shell con sesión muestra la cabecera, el enlace Saltar al contenido y el contenido en main con ese id", async () => {
    getCurrentUser.mockResolvedValue({
      userId: "u1",
      fullName: "Lucía Admin",
      role: "admin",
    });
    const { AuthenticatedShell } =
      await import("@/components/authenticated-shell");

    const html = renderToStaticMarkup(
      await AuthenticatedShell({
        children: createElement("p", null, "contenido de la página"),
      }),
    );

    expect(html).toContain("Lucía Admin");
    expect(html).toContain("Cerrar sesión");
    expect(html).toMatch(
      /<a[^>]*href="#contenido"[^>]*>Saltar al contenido<\/a>/,
    );
    expect(html).toMatch(
      /<main[^>]*id="contenido"[^>]*>[\s\S]*contenido de la página[\s\S]*<\/main>/,
    );
    expect(redirect).not.toHaveBeenCalled();
  });
});

describe("layouts de las pantallas autenticadas", () => {
  it("AT-30 los tres layouts delegan en el shell", async () => {
    const AuthenticatedShell = vi.fn();
    vi.doMock("@/components/authenticated-shell", () => ({
      AuthenticatedShell,
    }));
    const child = createElement("p", null, "hijo");

    for (const path of [
      "@/app/board/layout",
      "@/app/admin/layout",
      "@/app/tickets/layout",
    ]) {
      const { default: Layout } = (await import(path)) as {
        default: (props: { children: unknown }) => {
          type: unknown;
          props: { children: unknown };
        };
      };
      const element = Layout({ children: child });
      expect(element.type, path).toBe(AuthenticatedShell);
      expect(element.props.children, path).toBe(child);
    }
  });
});
