import { describe, expect, it, vi } from "vitest";
import {
  loadBoard,
  type BoardDeps,
} from "../../../../src/app/board/load-board";
import { ReadError } from "../../../../src/server/tickets/read/errors";
import type { BoardColumn } from "../../../../src/server/tickets/read/types";

const CLIENT = { tag: "user-client" };
const COLUMNS: BoardColumn[] = [{ status: "new", tickets: [] }];

class Redirected extends Error {
  constructor(readonly path: string) {
    super(path);
  }
}

function deps(user: { role: string } | null) {
  const getBoard = vi.fn().mockResolvedValue(COLUMNS);
  const createClient = vi.fn().mockResolvedValue(CLIENT);
  const value = {
    getCurrentUser: vi.fn().mockResolvedValue(user),
    createClient,
    getBoard,
    redirect: (path: string): never => {
      throw new Redirected(path);
    },
  };
  return { value: value as unknown as BoardDeps, getBoard, createClient };
}

describe("loadBoard", () => {
  it("AT-19 sin sesión redirige a /login", async () => {
    const d = deps(null);

    await expect(loadBoard(d.value)).rejects.toMatchObject({ path: "/login" });
    expect(d.getBoard).not.toHaveBeenCalled();
  });

  it("AT-19 el administrador redirige a /admin y no llama a getBoard", async () => {
    const d = deps({ role: "admin" });

    await expect(loadBoard(d.value)).rejects.toMatchObject({ path: "/admin" });
    expect(d.getBoard).not.toHaveBeenCalled();
    expect(d.createClient).not.toHaveBeenCalled();
  });

  it("AT-19 el responsable llama a getBoard con el cliente de usuario y recibe el tablero", async () => {
    const d = deps({ role: "owner" });

    await expect(loadBoard(d.value)).resolves.toBe(COLUMNS);
    expect(d.getBoard).toHaveBeenCalledWith(CLIENT);
  });

  it("AT-19 un rol desconocido redirige a /login sin leer", async () => {
    const d = deps({ role: "superuser" });

    await expect(loadBoard(d.value)).rejects.toMatchObject({ path: "/login" });
    expect(d.getBoard).not.toHaveBeenCalled();
    expect(d.createClient).not.toHaveBeenCalled();
  });

  it("AT-19 una ReadError se propaga sin capturarla (SEC-14)", async () => {
    const d = deps({ role: "owner" });
    const error = new ReadError("read_failed");
    d.getBoard.mockRejectedValue(error);

    await expect(loadBoard(d.value)).rejects.toBe(error);
  });
});
