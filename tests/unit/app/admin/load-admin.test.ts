import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { AdminView } from "../../../../src/components/admin/admin-view";
import {
  loadAdmin,
  type AdminDeps,
} from "../../../../src/app/admin/load-admin";
import { ReadError } from "../../../../src/server/tickets/read/errors";
import type {
  FilterOptions,
  SummaryTable,
  TicketListItem,
} from "../../../../src/server/tickets/read/types";

const CLIENT = { tag: "user-client" };
const OPTIONS: FilterOptions = { categories: [], assignees: [] };
const SUMMARY: SummaryTable = {
  rows: [],
  unclassified: 0,
  totalsByStatus: { new: 0, in_progress: 0, waiting_customer: 0, resolved: 0 },
  total: 0,
};
const ITEMS: TicketListItem[] = [];

class Redirected extends Error {
  constructor(readonly path: string) {
    super(path);
  }
}

function deps(role: "admin" | "owner" | null = "admin") {
  const listTickets = vi.fn().mockResolvedValue(ITEMS);
  const getFilterOptions = vi.fn().mockResolvedValue(OPTIONS);
  const getSummary = vi.fn().mockResolvedValue(SUMMARY);
  const value = {
    getCurrentUser: vi
      .fn()
      .mockResolvedValue(
        role === null ? null : { userId: "u", fullName: "N", role },
      ),
    createClient: vi.fn().mockResolvedValue(CLIENT),
    threshold: () => 0.7,
    reads: { listTickets, getFilterOptions, getSummary },
    redirect: (path: string): never => {
      throw new Redirected(path);
    },
  };
  return {
    value: value as unknown as AdminDeps,
    listTickets,
    getFilterOptions,
    getSummary,
  };
}

const render = (
  data: Awaited<ReturnType<typeof loadAdmin>>,
  importSlot?: React.ReactNode,
) => renderToStaticMarkup(createElement(AdminView, { data, importSlot }));

describe("loadAdmin", () => {
  it("AT-23 sin sesión redirige a /login y el responsable a /board sin llamar a ninguna lectura", async () => {
    const anon = deps(null);
    await expect(loadAdmin({}, anon.value)).rejects.toMatchObject({
      path: "/login",
    });

    const owner = deps("owner");
    await expect(loadAdmin({}, owner.value)).rejects.toMatchObject({
      path: "/board",
    });

    for (const d of [anon, owner]) {
      expect(d.listTickets).not.toHaveBeenCalled();
      expect(d.getFilterOptions).not.toHaveBeenCalled();
      expect(d.getSummary).not.toHaveBeenCalled();
    }
  });

  it("AT-24 el administrador llama a listTickets con los filtros parseados y el umbral de la configuración, y a getFilterOptions y getSummary", async () => {
    const d = deps();

    const data = await loadAdmin(
      { status: "new", lowConfidence: "on" },
      d.value,
    );

    expect(d.listTickets).toHaveBeenCalledWith(
      CLIENT,
      { status: "new", lowConfidence: true },
      0.7,
    );
    expect(d.getFilterOptions).toHaveBeenCalledWith(CLIENT);
    expect(d.getSummary).toHaveBeenCalledWith(CLIENT);
    expect(data.filters).toEqual({ status: "new", lowConfidence: true });
    expect(data.ignored).toEqual([]);
  });

  it("AT-24 un filtro ignorado se avisa con el nombre del parámetro escapado y la lista sale sin ese filtro", async () => {
    const d = deps();

    const data = await loadAdmin({ status: "archivado" }, d.value);
    const html = render(data);

    expect(d.listTickets).toHaveBeenCalledWith(CLIENT, {}, 0.7);
    expect(html).toContain('role="status"');
    expect(html).toContain("Se han ignorado filtros no válidos");
    expect(html).toContain("status");
    const escaped = render({ ...data, ignored: ["<b>x</b>"] });
    expect(escaped).toContain("&lt;b&gt;x&lt;/b&gt;");
    expect(render({ ...data, ignored: [] })).not.toContain(
      "filtros no válidos",
    );
  });

  it.each([
    { status: "new" },
    { category: "reservas" },
    { assignee: "00000000-0000-4000-8000-000000000001" },
    { lowConfidence: "on" },
  ])(
    "AT-24 Sin clasificar con %j muestra el aviso de lista vacía",
    async (extra) => {
      const d = deps();

      const data = await loadAdmin({ unclassified: "on", ...extra }, d.value);

      expect(data.unclassifiedConflict).toBe(true);
      const html = render(data);
      expect(html).toContain('role="status"');
      expect(html).toContain("Los tickets sin clasificar aún no tienen");
    },
  );

  it("AT-24 Sin clasificar solo, o cualquier otro filtro sin él, no muestra el aviso", async () => {
    for (const params of [{ unclassified: "on" }, { status: "new" }, {}]) {
      const data = await loadAdmin(params, deps().value);
      expect(data.unclassifiedConflict).toBe(false);
      expect(render(data)).not.toContain(
        "Los tickets sin clasificar aún no tienen",
      );
    }
  });

  it("AT-23 el resumen, el nodo de importación y la lista se pintan en ese orden, y sin nodo no aparece nada", async () => {
    const data = await loadAdmin({}, deps().value);

    const html = render(data, createElement("p", { id: "slot" }, "IMPORTAR"));

    const summary = html.indexOf("Tickets por responsable y estado");
    const slot = html.indexOf("IMPORTAR");
    const list = html.indexOf("No hay tickets con estos filtros");
    expect(summary).toBeGreaterThan(-1);
    expect(slot).toBeGreaterThan(summary);
    expect(list).toBeGreaterThan(slot);
    expect(render(data)).not.toContain("IMPORTAR");
  });

  it("AT-23 una ReadError se propaga sin capturarla (SEC-14)", async () => {
    const d = deps();
    const error = new ReadError("read_failed");
    d.listTickets.mockRejectedValue(error);

    await expect(loadAdmin({}, d.value)).rejects.toBe(error);
  });
});
