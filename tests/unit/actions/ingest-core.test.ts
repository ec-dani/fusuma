import { afterEach, describe, expect, it, vi } from "vitest";
import { GENERIC_ERROR_MESSAGE } from "../../../src/domain/errors";
import { createIngestActions } from "../../../src/server/actions/ingest-core";
import { poolEmail } from "../tickets/import-doubles";
import { classifierFrom, fakeDb, success } from "../tickets/doubles";

const TICKET_ID = "5b0c7a6e-1d6f-4f6e-9a39-0c1c4b1d2e3f";

function setup(
  options: {
    authorized?: boolean;
    authorizeThrows?: boolean;
    pool?: unknown;
    rpcError?: boolean;
    ticketState?: {
      id: string;
      subject: string;
      body: string;
      classification_status: "pending" | "failed" | "classified";
    } | null;
  } = {},
) {
  const { classifier, classify } = classifierFrom(() => success());
  const order: string[] = [];
  const { db: rpcDb } = fakeDb((name) => ({
    data: name === "import_email_tickets" ? [] : true,
    error: options.rpcError ? { message: "secreto-interno" } : null,
  }));
  const db = {
    rpc: rpcDb.rpc,
    listPendingEmailTickets: () => Promise.resolve({ data: [], error: null }),
    getTicketState: () =>
      Promise.resolve({
        data: options.ticketState === undefined ? null : options.ticketState,
        error: null,
      }),
  };
  const createDb = vi.fn(() => {
    order.push("db");
    return db;
  });
  const createClassifier = vi.fn(() => {
    order.push("classifier");
    return classifier;
  });
  const authorize = vi.fn(() => {
    order.push("authorize");
    if (options.authorizeThrows) return Promise.reject(new Error("boom"));
    return Promise.resolve(
      options.authorized === false
        ? ({ ok: false, code: "forbidden" } as const)
        : ({ ok: true } as const),
    );
  });
  const actions = createIngestActions({
    authorize,
    createDb,
    createClassifier,
    loadPool: () => options.pool ?? [poolEmail(1)],
    concurrency: 2,
  });
  return { actions, authorize, createDb, createClassifier, classify, order };
}

afterEach(() => vi.restoreAllMocks());

describe("acciones de ingesta (núcleo)", () => {
  it("AT-04 acciones: sin sesión o con un responsable no se crea el cliente de sistema ni el clasificador", async () => {
    const denied = setup({ authorized: false });

    const imported = await denied.actions.importEmails();
    const retried = await denied.actions.retryClassification(TICKET_ID);

    for (const result of [imported, retried]) {
      expect(result).toMatchObject({ ok: false, error: "forbidden" });
    }
    expect(denied.createDb).not.toHaveBeenCalled();
    expect(denied.createClassifier).not.toHaveBeenCalled();
    expect(denied.classify).not.toHaveBeenCalled();

    const broken = setup({ authorizeThrows: true });
    expect(await broken.actions.importEmails()).toMatchObject({
      ok: false,
      error: "forbidden",
    });
    expect(broken.createDb).not.toHaveBeenCalled();
  });

  it("AT-04 acciones: el administrador importa y recibe el informe tras la guarda", async () => {
    const admin = setup();

    const result = await admin.actions.importEmails();

    expect(result).toMatchObject({
      ok: true,
      report: { read: 1, created: 0, skipped: 0, classified: 0 },
    });
    expect(admin.order.slice(0, 2)).toEqual(["authorize", "db"]);
    expect(admin.order).toContain("classifier");
  });

  it("TP-10 acciones: un id de ticket que no es uuid se rechaza antes de crear nada", async () => {
    const admin = setup();

    const result = await admin.actions.retryClassification("no-es-un-uuid");

    expect(result).toMatchObject({ ok: false, error: "invalid_input" });
    expect(admin.createDb).not.toHaveBeenCalled();
    expect(admin.createClassifier).not.toHaveBeenCalled();
  });

  it("TP-10 acciones: un error interno devuelve el mensaje genérico sin detalles", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const admin = setup({
      rpcError: true,
      pool: [
        poolEmail(1, { subject: "Asunto privado", body: "Cuerpo privado" }),
      ],
    });

    const result = await admin.actions.importEmails();

    expect(result).toEqual({
      ok: false,
      error: "internal_error",
      message: GENERIC_ERROR_MESSAGE,
    });
    expect(JSON.stringify(result)).not.toMatch(/secreto-interno|privado/);
    const logged = JSON.stringify(spy.mock.calls);
    expect(logged).not.toMatch(/Asunto privado|Cuerpo privado/);
  });

  it("AT-04 acciones: reintentar con un administrador crea el cliente y el clasificador solo tras la guarda", async () => {
    const admin = setup({
      ticketState: {
        id: TICKET_ID,
        subject: "Asunto",
        body: "Cuerpo",
        classification_status: "failed",
      },
    });

    const result = await admin.actions.retryClassification(TICKET_ID);

    expect(result).toMatchObject({
      ok: true,
      report: { classified: 1, failed: 0 },
    });
    expect(admin.order.slice(0, 2)).toEqual(["authorize", "db"]);
    expect(admin.classify).toHaveBeenCalledTimes(1);

    const classified = setup({
      ticketState: {
        id: TICKET_ID,
        subject: "a",
        body: "b",
        classification_status: "classified",
      },
    });
    expect(
      await classified.actions.retryClassification(TICKET_ID),
    ).toMatchObject({
      ok: false,
      error: "ticket_already_classified",
    });
    expect(classified.classify).not.toHaveBeenCalled();
  });

  it("TP-10 acciones: un error de la base al reintentar o una excepción inesperada devuelven el mensaje genérico sin asunto, cuerpo ni ids", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const secret = `Asunto privado Cuerpo privado ${TICKET_ID} secreto-interno`;
    const failing = setup();
    const throwing = createIngestActions({
      authorize: () => Promise.resolve({ ok: true }),
      createDb: () => {
        throw new Error(secret);
      },
      createClassifier: () => failing.createClassifier(),
      loadPool: () => [poolEmail(1, { subject: "Asunto privado" })],
      concurrency: 1,
    });
    const stateError = createIngestActions({
      authorize: () => Promise.resolve({ ok: true }),
      createDb: () => ({
        rpc: () => Promise.resolve({ data: true, error: null }),
        listPendingEmailTickets: () =>
          Promise.resolve({ data: [], error: null }),
        getTicketState: () =>
          Promise.resolve({ data: null, error: { message: secret } }),
      }),
      createClassifier: () => failing.createClassifier(),
      loadPool: () => [],
      concurrency: 1,
    });

    const results = [
      await throwing.importEmails(),
      await throwing.retryClassification(TICKET_ID),
      await stateError.retryClassification(TICKET_ID),
    ];

    for (const result of results) {
      expect(result).toEqual({
        ok: false,
        error: "internal_error",
        message: GENERIC_ERROR_MESSAGE,
      });
    }
    const exposed = JSON.stringify([results, spy.mock.calls]);
    expect(exposed).not.toMatch(/privado|secreto-interno|5b0c7a6e/);
  });
});
