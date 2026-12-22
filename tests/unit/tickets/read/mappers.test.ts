import { describe, expect, it } from "vitest";
import {
  toCard,
  toDetail,
  toEventView,
  toListItem,
  type TicketDetailRow,
  type TicketEventRow,
  type TicketListRow,
} from "../../../../src/server/tickets/read/mappers";

const LUCIA = "00000000-0000-4000-8000-000000000001";
const MARC = "00000000-0000-4000-8000-000000000002";
const NAMES = new Map([
  [LUCIA, "Lucía"],
  [MARC, "Marc"],
]);

const LIST_ROW: TicketListRow = {
  id: "t-1",
  subject: "Asunto",
  from_name: "Cliente",
  from_email: "cliente@example.com",
  received_at: "2026-02-02T08:58:00+00:00",
  category_code: "reservas",
  status: "new",
  assignee_id: LUCIA,
  classification_status: "classified",
  classification_source: "llm",
  model_confidence: 0.69,
  reviewed_at: null,
  reassigned_unseen: false,
};

const DETAIL_ROW: TicketDetailRow = {
  id: "t-1",
  source: "email",
  from_name: "Cliente",
  from_email: "cliente@example.com",
  subject: "Asunto",
  body: "Primera línea\n\nSegunda línea",
  received_at: "2026-02-02T08:58:00+00:00",
  classification_status: "classified",
  classification_source: "llm",
  category_code: "facturacion",
  status: "in_progress",
  assignee_id: LUCIA,
  model_category_code: "reservas",
  model_confidence: "0.690",
  model_reason: "Habla de una reserva.",
  model_id: "openai/gpt-prueba",
  prompt_version: "clasificador-v1",
  classified_at: "2026-02-02T09:00:00+00:00",
  reviewed_by: MARC,
  reviewed_at: "2026-02-03T09:00:00+00:00",
  reassigned_unseen: true,
};

const EVENT_ROW: TicketEventRow = {
  id: 7,
  type: "category_corrected",
  actor_id: MARC,
  from_status: null,
  to_status: null,
  from_category_code: "reservas",
  to_category_code: "facturacion",
  from_assignee_id: LUCIA,
  to_assignee_id: MARC,
  details: { option: "keep_resolved" },
  created_at: "2026-02-03T09:00:00+00:00",
};

describe("toCard", () => {
  it("AT-19 la tarjeta tiene exactamente los campos de C-08 y nada del cuerpo ni del email", () => {
    const card = toCard({
      id: "t-1",
      subject: "Asunto",
      from_name: "Cliente",
      received_at: "2026-02-02T08:58:00+00:00",
      category_code: "reservas",
      status: "new",
      reassigned_unseen: true,
    });

    expect(card).toEqual({
      id: "t-1",
      subject: "Asunto",
      fromName: "Cliente",
      receivedAt: "2026-02-02T08:58:00+00:00",
      categoryCode: "reservas",
      status: "new",
      reassignedUnseen: true,
    });
    expect(Object.keys(card).sort()).toEqual([
      "categoryCode",
      "fromName",
      "id",
      "reassignedUnseen",
      "receivedAt",
      "status",
      "subject",
    ]);
  });
});

describe("toListItem", () => {
  it("AT-24 mapea la fila con el responsable y las marcas", () => {
    const item = toListItem(LIST_ROW, NAMES, 0.7);

    expect(item).toMatchObject({
      id: "t-1",
      fromName: "Cliente",
      fromEmail: "cliente@example.com",
      categoryCode: "reservas",
      status: "new",
      assignee: { id: LUCIA, name: "Lucía" },
      classificationStatus: "classified",
      unclassified: false,
      lowConfidence: true,
      reassignedUnseen: false,
    });
  });

  it("AT-28 la baja confianza usa el umbral recibido y se apaga al revisar", () => {
    const at = (confidence: number, threshold: number, reviewed = false) =>
      toListItem(
        {
          ...LIST_ROW,
          model_confidence: confidence,
          reviewed_at: reviewed ? "2026-02-03T09:00:00+00:00" : null,
        },
        NAMES,
        threshold,
      ).lowConfidence;

    expect(at(0.69, 0.7)).toBe(true);
    expect(at(0.7, 0.7)).toBe(false);
    expect(at(0.69, 0.7, true)).toBe(false);
    expect(at(0.75, 0.7)).toBe(false);
    expect(at(0.75, 0.8)).toBe(true);
    expect(
      toListItem(
        { ...LIST_ROW, classification_source: "manual_assignment" },
        NAMES,
        0.99,
      ).lowConfidence,
    ).toBe(false);
  });

  it("AT-24 un ticket pending o failed es sin clasificar, sin responsable ni categoría", () => {
    for (const classification_status of ["pending", "failed"] as const) {
      const item = toListItem(
        {
          ...LIST_ROW,
          classification_status,
          classification_source: null,
          category_code: null,
          status: null,
          assignee_id: null,
          model_confidence: null,
        },
        NAMES,
        0.7,
      );

      expect(item.unclassified).toBe(true);
      expect(item.lowConfidence).toBe(false);
      expect(item.assignee).toBeNull();
      expect(item.categoryCode).toBeNull();
      expect(item.status).toBeNull();
    }
  });
});

describe("toDetail", () => {
  it("AT-22 mapea el detalle con el cuerpo intacto, la confianza como número y las personas con nombre", () => {
    const detail = toDetail(DETAIL_ROW, NAMES, 0.7);

    expect(detail.body).toBe("Primera línea\n\nSegunda línea");
    expect(detail.modelConfidence).toBe(0.69);
    expect(detail.assignee).toEqual({ id: LUCIA, name: "Lucía" });
    expect(detail.reviewedBy).toEqual({ id: MARC, name: "Marc" });
    expect(detail.categoryCode).toBe("facturacion");
    expect(detail.modelCategoryCode).toBe("reservas");
    expect(detail.reassignedUnseen).toBe(true);
    expect(detail.lowConfidence).toBe(false);
    expect(detail.unclassified).toBe(false);
  });

  it("AT-22 un ticket sin clasificar deja a null los campos del modelo y de la revisión", () => {
    const detail = toDetail(
      {
        ...DETAIL_ROW,
        classification_status: "pending",
        classification_source: null,
        category_code: null,
        status: null,
        assignee_id: null,
        model_category_code: null,
        model_confidence: null,
        model_reason: null,
        model_id: null,
        prompt_version: null,
        classified_at: null,
        reviewed_by: null,
        reviewed_at: null,
      },
      NAMES,
      0.7,
    );

    expect(detail.unclassified).toBe(true);
    expect(detail.modelConfidence).toBeNull();
    expect(detail.assignee).toBeNull();
    expect(detail.reviewedBy).toBeNull();
    expect(detail.lowConfidence).toBe(false);
  });
});

describe("toEventView", () => {
  it("AT-22 mapea el evento con el actor y las personas con nombre", () => {
    expect(toEventView(EVENT_ROW, NAMES)).toEqual({
      id: 7,
      type: "category_corrected",
      actor: { id: MARC, name: "Marc" },
      fromStatus: null,
      toStatus: null,
      fromCategoryCode: "reservas",
      toCategoryCode: "facturacion",
      fromAssignee: { id: LUCIA, name: "Lucía" },
      toAssignee: { id: MARC, name: "Marc" },
      details: { option: "keep_resolved" },
      createdAt: "2026-02-03T09:00:00+00:00",
    });
  });

  it("AT-22 un evento del sistema no tiene actor", () => {
    const view = toEventView(
      { ...EVENT_ROW, actor_id: null, details: null },
      NAMES,
    );

    expect(view.actor).toBeNull();
    expect(view.details).toBeNull();
  });
});
