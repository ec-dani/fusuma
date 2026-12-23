import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { fail } from "@/domain/action-result";

// Formulario de alta manual (T6-12, RF-12, RF-23, RNF-11): la vista es pura y se prueba por su
// marcado; el envoltorio de cliente solo une `useActionState` con `createManualTicket`.
beforeEach(() => {
  vi.resetModules();
  vi.doMock("@/server/actions/create-manual-ticket", () => ({
    createManualTicket: vi.fn(),
  }));
  vi.doMock("next/navigation", () => ({
    useRouter: () => ({ push: vi.fn() }),
  }));
});

afterEach(() => {
  vi.doUnmock("@/server/actions/create-manual-ticket");
  vi.doUnmock("next/navigation");
});

type State = Parameters<
  typeof import("@/components/manual-ticket-form").ManualTicketFormView
>[0]["state"];

async function render(
  props: {
    state?: State;
    pending?: boolean;
    values?: Record<string, string>;
  } = {},
): Promise<string> {
  const { ManualTicketFormView } =
    await import("@/components/manual-ticket-form");
  return renderToStaticMarkup(
    createElement(ManualTicketFormView, {
      state: props.state ?? null,
      pending: props.pending ?? false,
      values: props.values ?? {},
      formAction: () => {},
    }),
  );
}

const TICKET_ID = "3f1c2d4e-0000-4000-8000-000000000001";

describe("ManualTicketFormView", () => {
  it("AT-12 el formulario tiene los cuatro campos con label asociado y los límites de RF-23", async () => {
    const html = await render();

    expect(html).toMatch(/<form[\s\S]*<\/form>/);
    for (const [id, label] of [
      ["fromName", "Nombre del remitente"],
      ["fromEmail", "Email"],
      ["subject", "Asunto"],
      ["body", "Cuerpo"],
    ] as const) {
      expect(html).toMatch(
        new RegExp(`<label[^>]*for="${id}"[^>]*>[^<]*${label}`),
      );
      expect(html).toMatch(new RegExp(`<(input|textarea)[^>]*id="${id}"`));
      expect(html).toMatch(new RegExp(`<(input|textarea)[^>]*name="${id}"`));
    }
    expect(html).toMatch(/<input[^>]*id="fromName"[^>]*maxlength="120"/i);
    expect(html).toMatch(/<input[^>]*id="fromEmail"[^>]*type="email"/i);
    expect(html).toMatch(/<input[^>]*id="fromEmail"[^>]*maxlength="254"/i);
    expect(html).toMatch(/<input[^>]*id="subject"[^>]*maxlength="200"/i);
    expect(html).toMatch(/<textarea[^>]*id="body"[^>]*maxlength="10000"/i);
    expect(html).toMatch(
      /<button[^>]*type="submit"[^>]*>Crear ticket<\/button>/,
    );
    expect(html.indexOf("<button")).toBeLessThan(html.indexOf("</form>"));
  });

  it("AT-12 el formulario no tiene selector, lista ni campo de categoría", async () => {
    const html = await render();

    expect(html).not.toMatch(/<select|<datalist|categor/i);
  });

  it("AT-26 un error de validación se muestra junto a su campo, asociado y con role alert", async () => {
    const html = await render({
      state: fail("invalid_input", {
        fromEmail: ["Email no válido"],
        subject: ["Obligatorio"],
      }),
    });

    expect(html).toMatch(
      /<input[^>]*id="fromEmail"[^>]*aria-invalid="true"[^>]*aria-describedby="fromEmail-error"|<input[^>]*id="fromEmail"[^>]*aria-describedby="fromEmail-error"[^>]*aria-invalid="true"/,
    );
    expect(html).toMatch(
      /<p[^>]*id="fromEmail-error"[^>]*role="alert"[^>]*>[^<]*Email no válido/,
    );
    expect(html).toMatch(
      /<p[^>]*id="subject-error"[^>]*role="alert"[^>]*>[^<]*Obligatorio/,
    );
    expect(html).not.toMatch(/id="fromName-error"/);
    expect(html).not.toMatch(/<input[^>]*id="fromName"[^>]*aria-invalid/);
  });

  it("AT-26 un error de validación conserva lo escrito en los campos", async () => {
    const html = await render({
      state: fail("invalid_input", { fromEmail: ["Email no válido"] }),
      values: {
        fromName: "Lucía Ferrer",
        fromEmail: "no-es-email",
        subject: "Factura <duplicada>",
        body: "Texto del cuerpo",
      },
    });

    expect(html).toMatch(/<input[^>]*id="fromName"[^>]*value="Lucía Ferrer"/);
    expect(html).toMatch(/<input[^>]*id="fromEmail"[^>]*value="no-es-email"/);
    expect(html).toContain("Factura &lt;duplicada&gt;");
    expect(html).not.toContain("<duplicada>");
    expect(html).toMatch(/<textarea[^>]*id="body"[^>]*>Texto del cuerpo</);
  });

  it("AT-26 un fallo sin errores por campo muestra solo el mensaje genérico de la acción", async () => {
    for (const code of [
      "forbidden",
      "ticket_not_found",
      "internal_error",
    ] as const) {
      const state = fail(code);
      const html = await render({ state });

      expect(html).toMatch(/role="alert"/);
      expect(html).toContain(
        state.ok === false ? state.message : "mensaje esperado",
      );
      expect(html).not.toMatch(/aria-invalid/);
    }
  });

  it("AT-12 un alta sin clasificar avisa con un aviso informativo y un enlace al ticket", async () => {
    const html = await render({
      state: {
        ok: true,
        data: { ticketId: TICKET_ID, classification: "unclassified" },
      },
    });

    expect(html).toMatch(/role="status"/);
    expect(html).toContain("Ticket creado, pendiente de clasificar");
    expect(html).toMatch(
      new RegExp(`<a[^>]*href="/tickets/${TICKET_ID}"[^>]*>Ver ticket</a>`),
    );
  });

  it("AT-12 un alta clasificada no muestra el aviso de pendiente de clasificar", async () => {
    const html = await render({
      state: {
        ok: true,
        data: { ticketId: TICKET_ID, classification: "classified" },
      },
    });

    expect(html).not.toContain("pendiente de clasificar");
  });

  it("AT-26 mientras el envío está en curso el botón queda deshabilitado", async () => {
    expect(await render({ pending: true })).toMatch(
      /<button[^>]*type="submit"[^>]*\sdisabled=""/,
    );
    expect(await render({ pending: false })).not.toMatch(
      /<button[^>]*\sdisabled=""/,
    );
  });

  it("AT-26 los campos son nativos y se alcanzan con teclado, sin tabindex negativo ni foco anulado", async () => {
    const html = await render();

    expect(html).not.toMatch(/tabindex="-/i);
    expect(html).not.toMatch(/outline-none|outline:\s*none/);
    expect(html).toMatch(/focus-visible:outline/);
  });
});

describe("ManualTicketFormView rediseñado", () => {
  it("TP-26 nombre y email comparten fila desde sm y el cuerpo se redimensiona en vertical", async () => {
    const html = await render();
    expect(html).toMatch(
      /<div[^>]*class="[^"]*\bsm:grid-cols-2\b[^"]*"[^>]*>[\s\S]*?id="fromName"[\s\S]*?id="fromEmail"/,
    );
    expect(html).toMatch(
      /<textarea[^>]*id="body"[^>]*class="[^"]*\bresize-y\b/,
    );
  });

  it("TP-26 un campo inválido se pinta en rojo y cada campo indica su límite", async () => {
    const html = await render();
    expect(html).toMatch(
      /<input[^>]*id="subject"[^>]*class="[^"]*aria-\[invalid=true\]:border-danger/,
    );
    for (const limit of ["120", "254", "200", "10.000"])
      expect(html).toContain(`Máximo ${limit} caracteres`);
  });

  it("TP-26 Crear ticket ocupa todo el ancho en móvil y muestra un indicador mientras se envía", async () => {
    expect(await render()).toMatch(
      /<button[^>]*type="submit"[^>]*class="[^"]*\bw-full\b[^"]*\bsm:w-auto\b/,
    );
    expect(await render({ pending: true })).toMatch(
      /<svg[^>]*aria-hidden="true"[^>]*class="[^"]*animate-spin/,
    );
    expect(await render()).not.toContain("animate-spin");
  });
});
