import { afterEach, describe, expect, it, vi } from "vitest";

import { GENERIC_ERROR_MESSAGE, domainErrorMessage } from "@/domain/errors";
import { installDoubles, resetDoubles } from "./action-helpers";

// createManualTicket (T5-05, RF-05, RF-12, RF-23): alta manual del administrador. Crea el ticket
// con el cliente de usuario y después lo clasifica con el cliente de sistema (DD-4).
const NEW_ID = "0c9d0b4e-5a53-4a5f-8c3e-2f7d9a6b1c22";

const systemClient = { rpc: vi.fn() };
const createSystemClient = vi.fn(() => systemClient);
const classifier = { classify: vi.fn() };
const getClassifier = vi.fn(() => classifier);
const getConfig = vi.fn(() => ({ classifier: { concurrency: 3 } }));
const EMPTY_REPORT = {
  classified: 0,
  failed: 0,
  alreadyClassified: 0,
  notSaved: 0,
  notAttempted: 0,
  stoppedBy: null,
  durationMs: 0,
};
const classifyTickets = vi.fn(async () => ({
  ...EMPTY_REPORT,
  classified: 1,
}));

afterEach(() => {
  resetDoubles();
  for (const fn of [
    createSystemClient,
    getClassifier,
    getConfig,
    classifyTickets,
  ])
    fn.mockClear();
  for (const name of [
    "@/server/supabase/system-client",
    "@/server/classifier",
    "@/server/config",
    "@/server/tickets/classify-tickets",
  ])
    vi.doUnmock(name);
});

async function load() {
  vi.doMock("@/server/supabase/system-client", () => ({ createSystemClient }));
  vi.doMock("@/server/classifier", () => ({ getClassifier }));
  vi.doMock("@/server/config", () => ({ getConfig }));
  vi.doMock("@/server/tickets/classify-tickets", () => ({ classifyTickets }));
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

describe("createManualTicket: rol y validación", () => {
  it("TP-10 createManualTicket sin sesión o con un responsable devuelve forbidden sin validar, sin crear ningún cliente ni llamar al clasificador", async () => {
    for (const who of ["none", "owner"] as const) {
      const d = installDoubles({ who });
      const { createManualTicket } = await load();

      // Formulario inválido a propósito: sin permiso no se llega a validar.
      for (const form of [validForm(), validForm({ fromEmail: "mal" })]) {
        const result = await createManualTicket(null, form);
        expect(result).toEqual({
          ok: false,
          error: "forbidden",
          message: domainErrorMessage("forbidden"),
        });
      }

      expect(d.createUserClient).not.toHaveBeenCalled();
      expect(d.rpc).not.toHaveBeenCalled();
      expect(createSystemClient).not.toHaveBeenCalled();
      expect(d.revalidatePath).not.toHaveBeenCalled();
      resetDoubles();
    }
  });

  it("AT-26 createManualTicket con nombre, email, asunto o cuerpo fuera de límites devuelve invalid_input con fieldErrors fromName, fromEmail, subject y body, sin ticket y sin clasificador", async () => {
    const d = installDoubles({ who: "admin" });
    const { createManualTicket } = await load();
    const cases: Array<[string, Record<string, string>, string]> = [
      ["nombre vacío", { fromName: "" }, "fromName"],
      ["nombre de espacios", { fromName: "   " }, "fromName"],
      ["nombre de 121", { fromName: "a".repeat(121) }, "fromName"],
      ["email sin formato", { fromEmail: "no-es-un-email" }, "fromEmail"],
      [
        "email de 255",
        { fromEmail: `${"a".repeat(243)}@example.com` },
        "fromEmail",
      ],
      ["asunto vacío", { subject: "" }, "subject"],
      ["asunto de tabuladores", { subject: "\t\t" }, "subject"],
      ["asunto de 201", { subject: "a".repeat(201) }, "subject"],
      ["cuerpo vacío", { body: "" }, "body"],
      ["cuerpo de saltos de línea", { body: "\n\n" }, "body"],
      ["cuerpo de 10001", { body: "a".repeat(10001) }, "body"],
    ];

    for (const [label, overrides, field] of cases) {
      const result = await createManualTicket(null, validForm(overrides));
      expect(result, label).toMatchObject({
        ok: false,
        error: "invalid_input",
        message: domainErrorMessage("invalid_input"),
      });
      if (!result.ok) {
        expect(Object.keys(result.fieldErrors ?? {}), label).toEqual([field]);
      }
    }

    const missing = new FormData();
    const result = await createManualTicket(null, missing);
    expect(result).toMatchObject({ ok: false, error: "invalid_input" });
    if (!result.ok) {
      expect(Object.keys(result.fieldErrors ?? {}).sort()).toEqual([
        "body",
        "fromEmail",
        "fromName",
        "subject",
      ]);
    }

    expect(d.createUserClient).not.toHaveBeenCalled();
    expect(d.rpc).not.toHaveBeenCalled();
    expect(createSystemClient).not.toHaveBeenCalled();
  });

  it("AT-26 un campo category y los $ACTION_ del formulario se ignoran y no llegan a la función", async () => {
    const d = installDoubles({
      who: "admin",
      rpcResult: { data: NEW_ID, error: null },
    });
    const { createManualTicket } = await load();
    const form = validForm({
      category: "facturacion",
      $ACTION_ID_abc: "x",
      $ACTION_REF_1: "y",
    });

    const result = await createManualTicket(null, form);

    expect(result).toMatchObject({ ok: true });
    expect(d.rpc).toHaveBeenCalledTimes(1);
    const [, args] = d.rpc.mock.calls[0] as [string, Record<string, unknown>];
    expect(Object.keys(args).sort()).toEqual([
      "p_body",
      "p_from_email",
      "p_from_name",
      "p_subject",
    ]);
  });

  it("AT-26 createManualTicket pasa a la función los valores recortados", async () => {
    const d = installDoubles({
      who: "admin",
      rpcResult: { data: NEW_ID, error: null },
    });
    const { createManualTicket } = await load();

    await createManualTicket(
      null,
      validForm({
        fromName: "  Ana Pérez \n",
        fromEmail: " ana.perez@example.com\t",
        subject: "\tAsunto  ",
        body: "\n Cuerpo  \n",
      }),
    );

    expect(d.rpc).toHaveBeenCalledWith("create_manual_ticket", {
      p_from_name: "Ana Pérez",
      p_from_email: "ana.perez@example.com",
      p_subject: "Asunto",
      p_body: "Cuerpo",
    });
  });
});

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

describe("createManualTicket: clasificación", () => {
  it("AT-12 createManualTicket crea el cliente de sistema solo tras crear el ticket, clasifica con el clasificador y la concurrencia de la configuración y devuelve classified si el informe tiene classified igual a 1", async () => {
    const d = installDoubles({
      who: "admin",
      rpcResult: { data: NEW_ID, error: null },
    });
    const { createManualTicket } = await load();

    const result = await createManualTicket(null, validForm());

    expect(result).toEqual({
      ok: true,
      data: { ticketId: NEW_ID, classification: "classified" },
    });
    expect(createSystemClient).toHaveBeenCalledTimes(1);
    expect(d.rpc.mock.invocationCallOrder[0]).toBeLessThan(
      createSystemClient.mock.invocationCallOrder[0] ?? 0,
    );
    expect(classifyTickets).toHaveBeenCalledTimes(1);
    expect(classifyTickets).toHaveBeenCalledWith(
      { db: systemClient, classifier, concurrency: 3 },
      [
        {
          id: NEW_ID,
          subject: "No puedo acceder a mi cuenta",
          body: "Desde ayer no consigo iniciar sesión.",
        },
      ],
    );
    expect(d.revalidatePath).toHaveBeenCalledWith("/", "layout");
  });

  it("AT-12 si el informe no tiene classified igual a 1 o el servicio lanza, devuelve ok con unclassified y conserva el ticket", async () => {
    const reports = [
      { ...EMPTY_REPORT, failed: 1 },
      { ...EMPTY_REPORT, notSaved: 1 },
      { ...EMPTY_REPORT, alreadyClassified: 1 },
      { ...EMPTY_REPORT, notAttempted: 1, stoppedBy: "config" },
    ];
    for (const report of reports) {
      const d = installDoubles({
        who: "admin",
        rpcResult: { data: NEW_ID, error: null },
      });
      classifyTickets.mockResolvedValueOnce(report as never);
      const { createManualTicket } = await load();

      const result = await createManualTicket(null, validForm());

      expect(result).toEqual({
        ok: true,
        data: { ticketId: NEW_ID, classification: "unclassified" },
      });
      expect(d.revalidatePath).toHaveBeenCalledTimes(1);
      resetDoubles();
    }

    // El servicio lanza, o falla la configuración o el cliente de sistema: el ticket ya existe.
    const breakers: Array<() => void> = [
      () => classifyTickets.mockRejectedValueOnce(new Error("modelo caído")),
      () =>
        getConfig.mockImplementationOnce(() => {
          throw new Error("configuración inválida");
        }),
      () =>
        createSystemClient.mockImplementationOnce(() => {
          throw new Error("sin clave");
        }),
    ];
    for (const breakIt of breakers) {
      const d = installDoubles({
        who: "admin",
        rpcResult: { data: NEW_ID, error: null },
      });
      breakIt();
      const { createManualTicket } = await load();

      const result = await createManualTicket(null, validForm());

      expect(result).toEqual({
        ok: true,
        data: { ticketId: NEW_ID, classification: "unclassified" },
      });
      expect(d.revalidatePath).toHaveBeenCalledTimes(1);
      resetDoubles();
    }
  });

  it("TP-10 con valores centinela en los cuatro campos y fallos forzados, ninguna llamada a console.error, warn o log los contiene", async () => {
    const sentinels = {
      fromName: "CENTINELA_NOMBRE",
      fromEmail: "centinela_correo@example.com",
      subject: "CENTINELA_ASUNTO",
      body: "CENTINELA_CUERPO",
    };
    const spies = [
      vi.spyOn(console, "warn").mockImplementation(() => {}),
      vi.spyOn(console, "log").mockImplementation(() => {}),
    ];

    // 1) La función de Postgres falla con un texto que repite el contenido.
    const first = installDoubles({
      who: "admin",
      rpcResult: {
        data: null,
        error: { message: `fallo con ${sentinels.body} ${sentinels.subject}` },
      },
    });
    const { createManualTicket } = await load();
    await createManualTicket(null, validForm(sentinels));
    const calls = [...first.consoleError.mock.calls];
    resetDoubles();

    // 2) El ticket se crea y la clasificación lanza con el contenido en el mensaje.
    const second = installDoubles({
      who: "admin",
      rpcResult: { data: NEW_ID, error: null },
    });
    classifyTickets.mockRejectedValueOnce(
      new Error(`modelo: ${sentinels.fromName} ${sentinels.fromEmail}`),
    );
    const reloaded = await load();
    await reloaded.createManualTicket(null, validForm(sentinels));
    calls.push(...second.consoleError.mock.calls);

    const logged = JSON.stringify([
      ...calls,
      ...spies.flatMap((spy) => spy.mock.calls),
    ]);
    expect(calls.length).toBeGreaterThan(0);
    for (const value of Object.values(sentinels)) {
      expect(logged).not.toContain(value);
    }
  });
});

describe("createManualTicket: respuesta de la función", () => {
  it("AT-12 createManualTicket con una función que no devuelve un id de ticket da internal_error, no crea el cliente de sistema y no clasifica", async () => {
    for (const data of [null, undefined, 42, true, { id: NEW_ID }, ""]) {
      const d = installDoubles({
        who: "admin",
        rpcResult: { data, error: null },
      });
      const { createManualTicket } = await load();

      const result = await createManualTicket(null, validForm());

      expect(result).toEqual({
        ok: false,
        error: "internal_error",
        message: GENERIC_ERROR_MESSAGE,
      });
      expect(createSystemClient).not.toHaveBeenCalled();
      expect(classifyTickets).not.toHaveBeenCalled();
      expect(JSON.stringify(d.consoleError.mock.calls)).toContain(
        "[actions] createManualTicket falló: internal_error",
      );
      resetDoubles();
      createSystemClient.mockClear();
    }
  });
});
