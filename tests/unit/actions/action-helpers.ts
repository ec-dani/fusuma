import { vi } from "vitest";

// Dobles comunes de las pruebas de las acciones de usuario (DD-6): sesión, cliente de usuario,
// `next/cache` y el log. Ninguna prueba usa base de datos, modelo ni secretos reales.
export const TICKET_ID = "7b0f6c1e-3a52-4f6a-9a58-0c6b1a8d2e11";

export type RpcResult = {
  data: unknown;
  error: { message: string; code?: string } | null;
};

export type Doubles = {
  rpc: ReturnType<typeof vi.fn>;
  createUserClient: ReturnType<typeof vi.fn>;
  requireUser: ReturnType<typeof vi.fn>;
  requireAdmin: ReturnType<typeof vi.fn>;
  revalidatePath: ReturnType<typeof vi.fn>;
  consoleError: ReturnType<typeof vi.spyOn>;
};

const OWNER = { ok: true, session: { userId: "u-1", role: "owner" } };
const ADMIN = { ok: true, session: { userId: "a-1", role: "admin" } };
const FORBIDDEN = { ok: false, code: "forbidden" };

/** Registra los dobles; `rpcResult` es lo que devuelve la función de Postgres. */
export function installDoubles(
  options: {
    who?: "owner" | "admin" | "none";
    rpcResult?: RpcResult;
  } = {},
): Doubles {
  const who = options.who ?? "admin";
  const rpc = vi.fn(
    async () => options.rpcResult ?? { data: true, error: null },
  );
  const createUserClient = vi.fn(async () => ({ rpc }));
  const requireUser = vi.fn(async () =>
    who === "none" ? FORBIDDEN : who === "owner" ? OWNER : ADMIN,
  );
  const requireAdmin = vi.fn(async () => (who === "admin" ? ADMIN : FORBIDDEN));
  const revalidatePath = vi.fn();
  vi.doMock("server-only", () => ({}));
  vi.doMock("next/cache", () => ({ revalidatePath }));
  vi.doMock("@/server/supabase/user-client", () => ({ createUserClient }));
  vi.doMock("@/server/supabase/session", () => ({
    requireUser,
    requireAdmin,
  }));
  const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
  return {
    rpc,
    createUserClient,
    requireUser,
    requireAdmin,
    revalidatePath,
    consoleError,
  };
}

export function resetDoubles() {
  vi.restoreAllMocks();
  vi.resetModules();
  vi.doUnmock("server-only");
  vi.doUnmock("next/cache");
  vi.doUnmock("@/server/supabase/user-client");
  vi.doUnmock("@/server/supabase/session");
}
