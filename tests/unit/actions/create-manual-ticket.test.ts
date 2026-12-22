import { afterEach, describe, expect, it, vi } from "vitest";

import { GENERIC_ERROR_MESSAGE, domainErrorMessage } from "@/domain/errors";
import { installDoubles, resetDoubles } from "./action-helpers";

// createManualTicket (T5-05, RF-05, RF-12, RF-23): alta manual del administrador. Crea el ticket
// con el cliente de usuario y después lo clasifica con el cliente de sistema (DD-4).
const NEW_ID = "0c9d0b4e-5a53-4a5f-8c3e-2f7d9a6b1c22";

const createSystemClient = vi.fn(() => ({ rpc: vi.fn() }));

afterEach(() => {
  resetDoubles();
  createSystemClient.mockClear();
  vi.doUnmock("@/server/supabase/system-client");
});

async function load() {
  vi.doMock("@/server/supabase/system-client", () => ({ createSystemClient }));
  return import("@/server/actions/create-manual-ticket");
}

export function validForm(overrides: Record<string, string> = {}): FormData {
  const form = new FormData();
  const values: Record<string, string> = {
    fromName: "Ana Pérez",
    fromEmail: "ana.perez@example.com",
    subject: "No puedo acceder a mi cuenta",
    body: "Desde ayer no consigo iniciar sesión.",
    ...overrides,
  };
  for (const [key, value] of Object.entries(values)) form.set(key, value);
  return form;
}

describe("createManualTicket: creación", () => {
  it("AT-12 createManualTicket llama a create_manual_ticket con el cliente de usuario y devuelve el id", async () => {
    const d = installDoubles({
      who: "admin",
      rpcResult: { data: NEW_ID, error: null },
    });
    const { createManualTicket } = await load();

    const result = await createManualTicket(null, validForm());

    expect(d.rpc).toHaveBeenCalledWith("create_manual_ticket", {
      p_from_name: "Ana Pérez",
      p_from_email: "ana.perez@example.com",
      p_subject: "No puedo acceder a mi cuenta",
      p_body: "Desde ayer no consigo iniciar sesión.",
    });
    expect(result).toMatchObject({ ok: true, data: { ticketId: NEW_ID } });
    expect(d.revalidatePath).toHaveBeenCalledWith("/", "layout");
  });

  it("TP-10 createManualTicket traduce un error de la función sin crear el cliente de sistema", async () => {
    for (const code of ["forbidden", "invalid_input"] as const) {
      const d = installDoubles({
        who: "admin",
        rpcResult: { data: null, error: { message: code, code: "P0001" } },
      });
      const { createManualTicket } = await load();

      const result = await createManualTicket(null, validForm());

      expect(result).toEqual({
        ok: false,
        error: code,
        message: domainErrorMessage(code),
      });
      expect(createSystemClient).not.toHaveBeenCalled();
      expect(d.revalidatePath).not.toHaveBeenCalled();
      resetDoubles();
    }
  });

  it("TP-10 createManualTicket con un error desconocido da internal_error y el mensaje genérico", async () => {
    const d = installDoubles({
      who: "admin",
      rpcResult: { data: null, error: { message: "connection reset" } },
    });
    const { createManualTicket } = await load();

    const result = await createManualTicket(null, validForm());

    expect(result).toEqual({
      ok: false,
      error: "internal_error",
      message: GENERIC_ERROR_MESSAGE,
    });
    expect(createSystemClient).not.toHaveBeenCalled();
    expect(d.revalidatePath).not.toHaveBeenCalled();
  });
});
