import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { MoveMenuView } from "../../../../src/components/board/move-menu";
import { BOARD_COLUMNS } from "../../../../src/domain/board";
import type { TicketStatus } from "../../../../src/domain/enums";
import { TICKET_STATUS_LABELS } from "../../../../src/domain/labels";

const render = (
  current: TicketStatus,
  props: { open?: boolean; pending?: boolean } = {},
) =>
  renderToStaticMarkup(
    createElement(MoveMenuView, {
      menuId: "menu-1",
      current,
      open: props.open ?? true,
      pending: props.pending ?? false,
      onToggle: vi.fn(),
      onChoose: vi.fn(),
      onKeyDown: vi.fn(),
    }),
  );

const optionLabels = (html: string) =>
  [
    ...html.matchAll(/<button[^>]*data-status="[^"]+"[^>]*>([^<]*)<\/button>/g),
  ].map((m) => m[1]);

describe("MoveMenuView", () => {
  it("AT-21 el menú ofrece los otros tres estados con su etiqueta y nunca el actual", () => {
    const html = render("new");

    expect(optionLabels(html)).toEqual([
      TICKET_STATUS_LABELS.in_progress,
      TICKET_STATUS_LABELS.waiting_customer,
      TICKET_STATUS_LABELS.resolved,
    ]);
    expect(html).not.toContain('data-status="new"');
  });

  it("AT-21 desde Resuelto se puede mover a cualquier otro estado", () => {
    const html = render("resolved");

    expect(optionLabels(html)).toEqual(
      BOARD_COLUMNS.filter((s) => s !== "resolved").map(
        (s) => TICKET_STATUS_LABELS[s],
      ),
    );
  });

  it("AT-21 el botón abre y cierra el menú con aria-expanded y tiene contorno de foco visible", () => {
    const open = render("new", { open: true });
    const closed = render("new", { open: false });

    expect(open).toContain('aria-expanded="true"');
    expect(open).toContain('aria-controls="menu-1"');
    expect(closed).toContain('aria-expanded="false"');
    expect(closed).not.toContain("data-status=");
    expect(open).toContain("Mover a…");
    expect(open).toMatch(/focus-visible:outline-2/);
    // Cada opción es un botón alcanzable con Tab, no un elemento con tabindex negativo.
    expect(open).not.toContain('tabindex="-1"');
  });

  it("AT-21 mientras hay un movimiento en curso el menú no deja lanzar otro", () => {
    const html = render("new", { open: true, pending: true });

    expect(html).toMatch(/<button[^>]*aria-expanded="true"[^>]*disabled=""/);
    for (const match of html.matchAll(
      /<button[^>]*data-status="[^"]+"[^>]*>/g,
    )) {
      expect(match[0]).toContain('disabled=""');
    }
  });
});
