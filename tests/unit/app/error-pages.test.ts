import { isValidElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import ErrorPage from "@/app/error";
import NotFoundPage from "@/app/not-found";

// Páginas de error (T6-01, DEFINITION_OF_DONE §3.4, SEC-14): texto genérico en español, sin el
// mensaje ni el identificador del error.
type Found = { type: unknown; props: Record<string, unknown> };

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

function failure(message: string, digest?: string) {
  return Object.assign(new Error(message), { digest });
}

describe("error.tsx", () => {
  it("TP-11 error muestra un texto genérico y un botón Reintentar que llama a reset", () => {
    const reset = vi.fn();
    const tree = ErrorPage({ error: failure("fallo interno"), reset });

    const html = renderToStaticMarkup(tree);
    expect(html).toContain("Algo ha ido mal. Inténtalo de nuevo.");
    expect(html).toMatch(/<button[^>]*type="button"[^>]*>Reintentar<\/button>/);

    const [button] = find(tree, (el) => el.type === "button");
    (button?.props.onClick as () => void)();
    expect(reset).toHaveBeenCalledTimes(1);
  });

  it("TP-11 error usa retry, que recomienda Next 16, cuando existe", () => {
    const reset = vi.fn();
    const retry = vi.fn();
    const tree = ErrorPage({ error: failure("x"), reset, retry });

    const [button] = find(tree, (el) => el.type === "button");
    (button?.props.onClick as () => void)();

    expect(retry).toHaveBeenCalledTimes(1);
    expect(reset).not.toHaveBeenCalled();
  });

  it("TP-11 error no muestra el mensaje ni el digest del error", () => {
    const html = renderToStaticMarkup(
      ErrorPage({
        error: failure("SECRETO: clave sk_live_123 en la consulta", "abc123"),
        reset: () => {},
      }),
    );
    expect(html).not.toContain("SECRETO");
    expect(html).not.toContain("sk_live_123");
    expect(html).not.toContain("abc123");
  });
});

describe("not-found.tsx", () => {
  it("TP-11 not-found muestra Página no encontrada y un enlace Volver al inicio a /", () => {
    const html = renderToStaticMarkup(NotFoundPage());
    expect(html).toContain("Página no encontrada");
    expect(html).toMatch(/<a[^>]*href="\/"[^>]*>Volver al inicio<\/a>/);
  });
});

describe("páginas de sistema rediseñadas", () => {
  it("TP-26 error y not-found son tarjetas centradas con un icono decorativo", () => {
    const pages = [
      renderToStaticMarkup(ErrorPage({ error: failure("x"), reset: vi.fn() })),
      renderToStaticMarkup(NotFoundPage()),
    ];
    for (const html of pages) {
      expect(html).toMatch(/class="[^"]*\brounded-2xl\b/);
      expect(html).toMatch(/<svg[^>]*aria-hidden="true"/);
    }
  });
});
