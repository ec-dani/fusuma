/**
 * Conversión de las filas de la base (snake_case) a la forma de C-08. Puros: sin
 * red ni reloj. La marca de baja confianza usa la fórmula del dominio (INV-10).
 */
import type { CategoryCode } from "../../../domain/categories";
import type {
  ClassificationSource,
  ClassificationStatus,
  TicketEventType,
  TicketSource,
  TicketStatus,
} from "../../../domain/enums";
import { isLowConfidence } from "../../../domain/low-confidence";
import type {
  PersonRef,
  TicketCard,
  TicketDetail,
  TicketEventView,
  TicketListItem,
} from "./types";

export type TicketCardRow = {
  id: string;
  subject: string;
  from_name: string;
  received_at: string;
  category_code: CategoryCode | null;
  status: TicketStatus | null;
  reassigned_unseen: boolean;
};

/** Columnas que PostgREST puede devolver como número o como texto (`numeric`). */
type Numeric = number | string | null;

export type TicketListRow = TicketCardRow & {
  from_email: string;
  assignee_id: string | null;
  classification_status: ClassificationStatus;
  classification_source: ClassificationSource | null;
  model_confidence: Numeric;
  reviewed_at: string | null;
};

export type TicketDetailRow = {
  id: string;
  source: TicketSource;
  from_name: string;
  from_email: string;
  subject: string;
  body: string;
  received_at: string;
  classification_status: ClassificationStatus;
  classification_source: ClassificationSource | null;
  category_code: CategoryCode | null;
  status: TicketStatus | null;
  assignee_id: string | null;
  model_category_code: CategoryCode | null;
  model_confidence: Numeric;
  model_reason: string | null;
  model_id: string | null;
  prompt_version: string | null;
  classified_at: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  reassigned_unseen: boolean;
};

export type TicketEventRow = {
  id: number;
  type: TicketEventType;
  actor_id: string | null;
  from_status: TicketStatus | null;
  to_status: TicketStatus | null;
  from_category_code: CategoryCode | null;
  to_category_code: CategoryCode | null;
  from_assignee_id: string | null;
  to_assignee_id: string | null;
  details: Record<string, unknown> | null;
  created_at: string;
};

export type Names = ReadonlyMap<string, string>;

function toNumber(value: Numeric): number | null {
  if (value === null) return null;
  return typeof value === "number" ? value : Number(value);
}

function person(id: string | null, names: Names): PersonRef | null {
  if (id === null) return null;
  return { id, name: names.get(id) ?? "" };
}

function isUnclassified(status: ClassificationStatus): boolean {
  return status === "pending" || status === "failed";
}

export function toCard(row: TicketCardRow): TicketCard {
  return {
    id: row.id,
    subject: row.subject,
    fromName: row.from_name,
    receivedAt: row.received_at,
    categoryCode: row.category_code,
    status: row.status,
    reassignedUnseen: row.reassigned_unseen,
  };
}

export function toListItem(
  row: TicketListRow,
  names: Names,
  threshold: number,
): TicketListItem {
  return {
    id: row.id,
    subject: row.subject,
    fromName: row.from_name,
    fromEmail: row.from_email,
    receivedAt: row.received_at,
    categoryCode: row.category_code,
    status: row.status,
    assignee: person(row.assignee_id, names),
    classificationStatus: row.classification_status,
    unclassified: isUnclassified(row.classification_status),
    lowConfidence: isLowConfidence(
      {
        classificationSource: row.classification_source,
        modelConfidence: toNumber(row.model_confidence),
        reviewedAt: row.reviewed_at,
      },
      threshold,
    ),
    reassignedUnseen: row.reassigned_unseen,
  };
}

export function toDetail(
  row: TicketDetailRow,
  names: Names,
  threshold: number,
): TicketDetail {
  const modelConfidence = toNumber(row.model_confidence);
  return {
    id: row.id,
    source: row.source,
    fromName: row.from_name,
    fromEmail: row.from_email,
    subject: row.subject,
    body: row.body,
    receivedAt: row.received_at,
    classificationStatus: row.classification_status,
    classificationSource: row.classification_source,
    categoryCode: row.category_code,
    status: row.status,
    assignee: person(row.assignee_id, names),
    modelCategoryCode: row.model_category_code,
    modelConfidence,
    modelReason: row.model_reason,
    modelId: row.model_id,
    promptVersion: row.prompt_version,
    classifiedAt: row.classified_at,
    reviewedBy: person(row.reviewed_by, names),
    reviewedAt: row.reviewed_at,
    reassignedUnseen: row.reassigned_unseen,
    lowConfidence: isLowConfidence(
      {
        classificationSource: row.classification_source,
        modelConfidence,
        reviewedAt: row.reviewed_at,
      },
      threshold,
    ),
    unclassified: isUnclassified(row.classification_status),
  };
}

export function toEventView(
  row: TicketEventRow,
  names: Names,
): TicketEventView {
  return {
    id: row.id,
    type: row.type,
    actor: person(row.actor_id, names),
    fromStatus: row.from_status,
    toStatus: row.to_status,
    fromCategoryCode: row.from_category_code,
    toCategoryCode: row.to_category_code,
    fromAssignee: person(row.from_assignee_id, names),
    toAssignee: person(row.to_assignee_id, names),
    details: row.details,
    createdAt: row.created_at,
  };
}
