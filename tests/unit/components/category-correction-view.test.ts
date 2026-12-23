import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import {
  CategoryCorrectionView,
  DEFAULT_RESOLVED_ACTION,
  correctionReducer,
  initialCorrectionState,
  needsResolvedAction,
  runCorrection,
  type CorrectionState,
} from "@/components/category-correction-view";
import { GENERIC_ERROR_MESSAGE } from "@/domain/errors";

// Corrección de categoría del administrador (T6-08, RF-24, RF-33, RF-34, CA-9 a CA-11). Lógica y
// vista puras: el `<dialog>` real (foco, Escape) se prueba en E2E (DD-5, DD-6).
type ViewProps = Parameters<typeof CategoryCorrectionView>[0];

function render(overrides: Partial<ViewProps> = {}): string {
  return renderToStaticMarkup(
    createElement(CategoryCorrectionView, {
      current: "reservas",
      selected: "reservas",
      resolvedAction: DEFAULT_RESOLVED_ACTION,
      pending: false,
      error: null,
      onSelect: () => {},
      onSubmit: () => {},
      onResolvedAction: () => {},
      onConfirm: () => {},
      onCancel: () => {},
      ...overrides,
    }),
  );
}

describe("CategoryCorrectionView", () => {
  it("AT-15 el selector lista las cuatro categorías con la vigente preseleccionada y el botón deshabilitado mientras no cambie", () => {
    const html = render();

    expect((html.match(/<option/g) ?? []).length).toBe(4);
    for (const name of [
      "Reservas y modificaciones",
      "Facturación y pagos",
      "Incidencias en destino",
      "Acceso y soporte técnico",
    ]) {
      expect(html).toContain(name);
    }
    expect(html).toMatch(/<option[^>]*value="reservas"[^>]*selected/);
    expect(html).toMatch(/<label[^>]*for="[^"]+"[^>]*>Corregir categoría/);
    expect(html).toMatch(/<button[^>]*type="submit"[^>]*disabled=""/);

    const changed = render({ selected: "facturacion" });
    expect(changed).not.toMatch(/<button[^>]*type="submit"[^>]*\sdisabled=""/);
  });

  it("AT-15 el botón queda deshabilitado mientras la petición está en curso", () => {
    const html = render({ selected: "facturacion", pending: true });
    expect(html).toMatch(/<button[^>]*type="submit"[^>]*disabled=""/);
  });

  it("AT-15 un fallo se muestra en un aviso con role alert", () => {
    const html = render({ error: GENERIC_ERROR_MESSAGE });
    expect(html).toContain('role="alert"');
    expect(html).toContain(GENERIC_ERROR_MESSAGE);
    expect(render()).not.toContain('role="alert"');
  });

  it("AT-16 el modal es un dialog con título asociado, tres opciones y Reabrir en Nuevo preseleccionada", () => {
    const html = render({ selected: "facturacion" });

    expect(html).toMatch(/<dialog[^>]*aria-labelledby="([^"]+)"/);
    const id = /<dialog[^>]*aria-labelledby="([^"]+)"/.exec(html)?.[1] ?? "";
    expect(html).toMatch(new RegExp(`<h2[^>]*id="${id}"[^>]*>`));
    expect(html).toContain("<fieldset");
    expect((html.match(/type="radio"/g) ?? []).length).toBe(3);
    expect(html).toContain("Mantener en Resuelto");
    expect(html).toContain("Reabrir en En curso");
    expect(html).toContain("Reabrir en Nuevo");
    const radios = html.match(/<input[^>]*type="radio"[^>]*>/g) ?? [];
    const checked = radios.filter((tag) => /\schecked=""/.test(tag));
    expect(checked).toHaveLength(1);
    expect(checked[0]).toContain('value="reopen_new"');
    expect(html).toMatch(/<button[^>]*type="button"[^>]*>Confirmar<\/button>/);
  });

  it("AT-16 Cancelar es un botón de tipo button que no envía el formulario", () => {
    const html = render();
    expect(html).toMatch(/<button[^>]*type="button"[^>]*>Cancelar<\/button>/);
    expect(html).not.toMatch(/<button[^>]*type="submit"[^>]*>Cancelar/);
  });

  it("AT-16 Confirmar se deshabilita mientras la petición está en curso", () => {
    const html = render({ pending: true });
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>Confirmar<\/button>/);
  });
});

describe("lógica de la corrección", () => {
  it("AT-16 un ticket Resuelto necesita opción y uno no Resuelto no", () => {
    expect(needsResolvedAction("resolved")).toBe(true);
    for (const status of [
      "new",
      "in_progress",
      "waiting_customer",
      null,
    ] as const) {
      expect(needsResolvedAction(status)).toBe(false);
    }
    expect(DEFAULT_RESOLVED_ACTION).toBe("reopen_new");
  });

  it("AT-15 runCorrection(action, input) llama a la acción inyectada sin opción de Resuelto y devuelve el mensaje del fallo", async () => {
    const ok = vi.fn().mockResolvedValue({ ok: true, data: true });
    expect(
      await runCorrection(ok, { ticketId: "t1", category: "facturacion" }),
    ).toEqual({ ok: true });
    expect(ok).toHaveBeenCalledWith({
      ticketId: "t1",
      category: "facturacion",
    });

    const failing = vi.fn().mockResolvedValue({
      ok: false,
      error: "forbidden",
      message: "No tienes permiso para esta acción.",
    });
    expect(
      await runCorrection(failing, { ticketId: "t1", category: "acceso" }),
    ).toEqual({ ok: false, message: "No tienes permiso para esta acción." });

    const throwing = vi.fn().mockRejectedValue(new Error("red caída"));
    expect(
      await runCorrection(throwing, { ticketId: "t1", category: "acceso" }),
    ).toEqual({ ok: false, message: GENERIC_ERROR_MESSAGE });
  });

  it("AT-16 runCorrection envía la opción elegida en un Resuelto", async () => {
    const action = vi.fn().mockResolvedValue({ ok: true, data: true });
    await runCorrection(action, {
      ticketId: "t1",
      category: "acceso",
      resolvedAction: "keep_resolved",
    });
    expect(action).toHaveBeenCalledWith({
      ticketId: "t1",
      category: "acceso",
      resolvedAction: "keep_resolved",
    });
  });

  it("AT-16 cancelar con la petición en curso no cambia el estado y el botón Cancelar queda deshabilitado", () => {
    let state: CorrectionState = initialCorrectionState;
    state = correctionReducer(state, { type: "open_modal" });
    state = correctionReducer(state, { type: "start" });

    expect(correctionReducer(state, { type: "cancel" })).toEqual(state);

    const html = render({ pending: true });
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>Cancelar<\/button>/);
  });

  it("AT-16 el reductor abre el modal en un Resuelto, lo cierra al cancelar sin enviar y tras un fallo deja el mensaje y el modal cerrado", () => {
    let state: CorrectionState = initialCorrectionState;

    state = correctionReducer(state, { type: "open_modal" });
    expect(state).toMatchObject({ modalOpen: true, pending: false });

    state = correctionReducer(state, { type: "cancel" });
    expect(state).toEqual(initialCorrectionState);

    state = correctionReducer(state, { type: "open_modal" });
    state = correctionReducer(state, { type: "start" });
    expect(state).toMatchObject({
      modalOpen: true,
      pending: true,
      error: null,
    });

    state = correctionReducer(state, { type: "fail", message: "Mensaje" });
    expect(state).toEqual({
      modalOpen: false,
      pending: false,
      error: "Mensaje",
    });

    state = correctionReducer(state, { type: "start" });
    state = correctionReducer(state, { type: "done" });
    expect(state).toEqual(initialCorrectionState);
  });
});

describe("CategoryCorrectionView rediseñada", () => {
  it("TP-26 el modal tiene ancho responsive y las opciones son tarjetas seleccionables", () => {
    const html = render({ current: "reservas", selected: "facturacion" });
    expect(html).toMatch(
      /<dialog[^>]*class="[^"]*w-\[calc\(100%-2rem\)\][^"]*max-w-md/,
    );
    const labels =
      html.match(
        /<label[^>]*class="[^"]*has-\[:checked\]:border-accent[^"]*"[^>]*>[\s\S]*?<input[^>]*type="radio"/g,
      ) ?? [];
    expect(labels).toHaveLength(3);
  });

  it("TP-26 el selector y el botón ocupan el ancho del panel lateral", () => {
    const html = render();
    expect(html).toMatch(
      /<select[^>]*id="correct-category"[^>]*class="[^"]*\bw-full\b/,
    );
    expect(html).toMatch(
      /<button[^>]*type="submit"[^>]*class="[^"]*\bw-full\b/,
    );
  });
});
