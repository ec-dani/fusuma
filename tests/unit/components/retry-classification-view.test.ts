import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import {
  NOT_CLASSIFIED_MESSAGE,
  RetryClassificationView,
  canRetry,
  runRetry,
} from "../../../src/components/retry-classification-view";
import { GENERIC_ERROR_MESSAGE } from "../../../src/domain/errors";

const ID = "11111111-1111-4111-8111-111111111111";

const report = (classified: number) => ({
  classified,
  failed: 0,
  alreadyClassified: 0,
  notSaved: 0,
  notAttempted: 0,
  stoppedBy: null,
  durationMs: 5,
});

const view = (props: {
  pending?: boolean;
  notice?: { kind: "info" | "error"; message: string } | null;
}) =>
  renderToStaticMarkup(
    createElement(RetryClassificationView, {
      pending: props.pending ?? false,
      notice: props.notice ?? null,
      onRetry: vi.fn(),
    }),
  );

describe("canRetry", () => {
  it("AT-10 el botón solo se pinta al administrador en un ticket pendiente o fallido", () => {
    for (const status of ["pending", "failed"] as const) {
      expect(
        canRetry({ classificationStatus: status, unclassified: true }, "admin"),
      ).toBe(true);
      expect(
        canRetry({ classificationStatus: status, unclassified: true }, "owner"),
      ).toBe(false);
    }
    expect(
      canRetry(
        { classificationStatus: "classified", unclassified: false },
        "admin",
      ),
    ).toBe(false);
  });
});

describe("RetryClassificationView", () => {
  it("AT-10 el botón dice «Reintentar clasificación» y no lleva aviso al principio", () => {
    const html = view({});

    expect(html).toContain("Reintentar clasificación");
    expect(html).not.toContain('disabled=""');
    expect(html).not.toContain('role="alert"');
  });

  it("AT-10 mientras reintenta el botón está deshabilitado con texto y aria-busy", () => {
    const html = view({ pending: true });

    expect(html).toContain("Reintentando…");
    expect(html).toContain('aria-busy="true"');
    expect(html).toMatch(/<button[^>]*disabled=""/);
  });

  it("AT-10 los avisos se pintan con su tipo y el de error es un alert", () => {
    expect(
      view({
        notice: { kind: "error", message: "No se ha encontrado el ticket." },
      }),
    ).toContain('role="alert"');
    const info = view({
      notice: { kind: "info", message: NOT_CLASSIFIED_MESSAGE },
    });
    expect(info).toContain(NOT_CLASSIFIED_MESSAGE);
    expect(info).not.toContain('role="alert"');
  });
});

describe("runRetry", () => {
  it("AT-10 una respuesta con clasificados no deja aviso y llama con el id", async () => {
    const action = vi.fn().mockResolvedValue({ ok: true, report: report(1) });

    expect(await runRetry(action, ID)).toEqual({ kind: "done" });
    expect(action).toHaveBeenCalledWith(ID);
  });

  it("AT-10 una respuesta sin clasificados avisa sin motivos internos", async () => {
    const action = vi.fn().mockResolvedValue({
      ok: true,
      report: { ...report(0), failed: 1, stoppedBy: "config_error" },
    });

    const outcome = await runRetry(action, ID);

    expect(outcome).toEqual({ kind: "info", message: NOT_CLASSIFIED_MESSAGE });
    expect(JSON.stringify(outcome)).not.toMatch(/config_error|failed/);
  });

  it("AT-10 un rechazo o una excepción dan el mensaje del catálogo o el genérico, sin ids", async () => {
    const rejected = vi.fn().mockResolvedValue({
      ok: false,
      error: "forbidden",
      message: "No tienes permiso para esta acción.",
    });
    const thrown = vi.fn().mockRejectedValue(new Error(`fallo con ${ID}`));

    expect(await runRetry(rejected, ID)).toEqual({
      kind: "error",
      message: "No tienes permiso para esta acción.",
    });
    const outcome = await runRetry(thrown, ID);
    expect(outcome).toEqual({ kind: "error", message: GENERIC_ERROR_MESSAGE });
    expect(JSON.stringify(outcome)).not.toContain(ID);
  });
});

describe("RetryClassificationView rediseñada", () => {
  it("TP-26 mientras reintenta muestra un indicador giratorio decorativo, y no antes", () => {
    expect(view({ pending: true })).toMatch(
      /<svg[^>]*aria-hidden="true"[^>]*class="[^"]*animate-spin/,
    );
    expect(view({})).not.toContain("animate-spin");
  });
});
