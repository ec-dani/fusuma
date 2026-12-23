import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { Notice } from "@/components/notice";

// Aviso accesible (RNF-11, T6-01): el rol lo anuncia a los lectores de pantalla y el prefijo de
// texto evita depender solo del color.
function render(kind: "error" | "info" | "success", text: string): string {
  return renderToStaticMarkup(createElement(Notice, { kind }, text));
}

describe("Notice", () => {
  it("TP-11 un aviso de error usa role alert y los demás role status", () => {
    expect(render("error", "Algo falló")).toContain('role="alert"');
    expect(render("info", "Dato")).toContain('role="status"');
    expect(render("success", "Hecho")).toContain('role="status"');
    expect(render("info", "Dato")).not.toContain('role="alert"');
  });

  it("TP-11 cada tipo lleva su prefijo de texto visible", () => {
    expect(render("error", "Algo falló")).toContain("Error");
    expect(render("info", "Dato")).toContain("Aviso");
    expect(render("success", "Guardado")).toContain("Hecho");
  });

  it("TP-26 el aviso lleva un icono decorativo oculto a los lectores de pantalla", () => {
    for (const kind of ["error", "info", "success"] as const)
      expect(render(kind, "Texto")).toMatch(/<svg[^>]*aria-hidden="true"/);
  });

  it("TP-11 el aviso muestra su texto escapado, nunca como HTML", () => {
    const html = render("error", "<script>alert(1)</script>");
    expect(html).toContain("&lt;script&gt;");
    expect(html).not.toContain("<script>");
  });
});
