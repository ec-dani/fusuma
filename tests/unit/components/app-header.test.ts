import { isValidElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { USER_ROLE_LABELS } from "@/domain/labels";

// Cabecera de las pantallas autenticadas (T6-01, SEC-19, RNF-12): nombre, rol y «Cerrar sesión».
const signOut = vi.fn();

beforeEach(() => {
  vi.resetModules();
  vi.doMock("@/server/actions/auth", () => ({ signOut }));
});

afterEach(() => {
  vi.doUnmock("@/server/actions/auth");
});

async function header(fullName: string, role: "admin" | "owner") {
  const { AppHeader } = await import("@/components/app-header");
  return AppHeader({ fullName, role });
}

type Found = { type: unknown; props: Record<string, unknown> };

/** Busca en el árbol de elementos (sin renderizar) los que cumplen el predicado. */
function find(node: ReactNode, test: (el: Found) => boolean): Found[] {
  const found: Found[] = [];
  const visit = (value: ReactNode) => {
    if (Array.isArray(value)) return value.forEach(visit);
    if (!isValidElement(value)) return;
    const el = value as unknown as Found;
    if (test(el)) found.push(el);
    visit(el.props.children as ReactNode);
  };
  visit(node);
  return found;
}

describe("AppHeader", () => {
  it("AT-30 la cabecera muestra el nombre y la etiqueta del rol", async () => {
    const html = renderToStaticMarkup(await header("Lucía Admin", "admin"));
    expect(html).toContain("Lucía Admin");
    expect(html).toContain(USER_ROLE_LABELS.admin);

    const owner = renderToStaticMarkup(
      await header("Marc Responsable", "owner"),
    );
    expect(owner).toContain(USER_ROLE_LABELS.owner);
    expect(owner).not.toContain(USER_ROLE_LABELS.admin);
  });

  it("AT-30 un nombre con HTML se muestra como texto escapado", async () => {
    const html = renderToStaticMarkup(
      await header("<img src=x onerror=alert(1)>", "owner"),
    );
    expect(html).toContain("&lt;img src=x onerror=alert(1)&gt;");
    expect(html).not.toContain("<img");
  });

  it("AT-30 Cerrar sesión es un botón dentro de un formulario cuya acción es signOut", async () => {
    const tree = await header("Lucía Admin", "admin");

    const forms = find(tree, (el) => el.type === "form");
    expect(forms).toHaveLength(1);
    const form = forms[0] as Found;
    expect(form.props.action).toBe(signOut);

    const buttons = find(
      form.props.children as ReactNode,
      (el) => el.type === "button",
    );
    expect(buttons).toHaveLength(1);
    expect((buttons[0] as Found).props.type).toBe("submit");
    expect(renderToStaticMarkup(tree)).toMatch(
      /<button[^>]*type="submit"[^>]*>Cerrar sesión<\/button>/,
    );
  });
});
