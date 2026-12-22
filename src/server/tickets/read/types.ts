/**
 * Forma de los datos de lectura (contrato C-08, DATA_MODEL §4). Las lecturas de
 * este módulo devuelven solo estos tipos: las pantallas no conocen las tablas.
 * Las fechas son texto ISO 8601; su presentación en hora de Madrid es de la
 * interfaz (RNF-12).
 */
import type { CategoryCode } from "../../../domain/categories";
import type {
  ClassificationSource,
  ClassificationStatus,
  TicketEventType,
  TicketSource,
  TicketStatus,
} from "../../../domain/enums";

export type PersonRef = { id: string; name: string };

export type TicketCard = {
  id: string;
  subject: string;
  fromName: string;
  receivedAt: string;
  categoryCode: CategoryCode | null;
  status: TicketStatus | null;
  reassignedUnseen: boolean;
};

export type BoardColumn = { status: TicketStatus; tickets: TicketCard[] };

export type TicketListItem = {
  id: string;
  subject: string;
  fromName: string;
  fromEmail: string;
  receivedAt: string;
  categoryCode: CategoryCode | null;
  status: TicketStatus | null;
  assignee: PersonRef | null;
  classificationStatus: ClassificationStatus;
  unclassified: boolean;
  lowConfidence: boolean;
  reassignedUnseen: boolean;
};

export type TicketFilters = {
  status?: TicketStatus;
  categoryCode?: CategoryCode;
  assigneeId?: string;
  unclassified?: boolean;
  lowConfidence?: boolean;
};

export type TicketDetail = {
  id: string;
  source: TicketSource;
  fromName: string;
  fromEmail: string;
  subject: string;
  body: string;
  receivedAt: string;
  classificationStatus: ClassificationStatus;
  classificationSource: ClassificationSource | null;
  categoryCode: CategoryCode | null;
  status: TicketStatus | null;
  assignee: PersonRef | null;
  modelCategoryCode: CategoryCode | null;
  modelConfidence: number | null;
  modelReason: string | null;
  modelId: string | null;
  promptVersion: string | null;
  classifiedAt: string | null;
  reviewedBy: PersonRef | null;
  reviewedAt: string | null;
  reassignedUnseen: boolean;
  lowConfidence: boolean;
  unclassified: boolean;
};

export type TicketEventView = {
  id: number;
  type: TicketEventType;
  /** `null` = sistema. */
  actor: PersonRef | null;
  fromStatus: TicketStatus | null;
  toStatus: TicketStatus | null;
  fromCategoryCode: CategoryCode | null;
  toCategoryCode: CategoryCode | null;
  fromAssignee: PersonRef | null;
  toAssignee: PersonRef | null;
  details: Record<string, unknown> | null;
  createdAt: string;
};

export type SummaryRow = {
  assignee: PersonRef;
  byStatus: Record<TicketStatus, number>;
  total: number;
};

export type SummaryTable = {
  rows: SummaryRow[];
  unclassified: number;
  totalsByStatus: Record<TicketStatus, number>;
  total: number;
};

export type FilterOptions = {
  categories: { code: CategoryCode; name: string }[];
  assignees: PersonRef[];
};

/** Resultado de `getTicketDetail`: el ticket y su historial cronológico. */
export type TicketDetailView = {
  ticket: TicketDetail;
  events: TicketEventView[];
};
