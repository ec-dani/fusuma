import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import {
  NavLinksView,
  initials,
  navLinksFor,
} from "@/components/nav-links-view";

// Navegación de la cabecera por rol (CHG-016, TP-26, RNF-11): enlaces según el rol y el
// activo marcado con `aria-current`, no solo con color.
const render = (role: "admin" | "owner", pathname: string | null) =>
  renderToStaticMarkup(
    createElement(NavLinksView, { links: navLinksFor(role), pathname }),
  );

describe("NavLinksView", () => {
  it("TP-26 el administrador ve Administración y Nuevo ticket; el responsable, Tablero", () => {
    const admin = render("admin", "/admin");
    expect(admin).toMatch(/<a[^>]*href="\/admin"[^>]*>[\s\S]*Administración/);
    expect(admin).toMatch(
      /<a[^>]*href="\/admin\/tickets\/new"[^>]*>[\s\S]*Nuevo ticket/,
    );
    expect(admin).not.toContain('href="/board"');

    const owner = render("owner", "/board");
    expect(owner).toMatch(/<a[^>]*href="\/board"[^>]*>[\s\S]*Tablero/);
    expect(owner).not.toContain('href="/admin"');
  });

  it("TP-26 la navegación es un nav con nombre y marca el enlace activo con aria-current", () => {
    const html = render("admin", "/admin/tickets/new");
    expect(html).toMatch(/<nav[^>]*aria-label="Principal"/);
    expect(html).toMatch(
      /<a[^>]*href="\/admin\/tickets\/new"[^>]*aria-current="page"/,
    );
    expect(html).not.toMatch(/<a[^>]*href="\/admin"[^>]*aria-current/);

    expect(render("owner", "/tickets/x")).not.toContain("aria-current");
  });

  it("TP-26 initials toma la inicial de las dos primeras palabras del nombre", () => {
    expect(initials("Lucía Admin")).toBe("LA");
    expect(initials("  marc  ")).toBe("M");
    expect(initials("Ana María Ruiz")).toBe("AM");
    expect(initials("")).toBe("?");
  });
});
