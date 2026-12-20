import type {
  ClassificationSource,
  ClassificationStatus,
  ResolvedCorrectionAction,
  TicketEventType,
  TicketSource,
  TicketStatus,
  UserRole,
} from "./enums";

// Etiquetas de interfaz de DATA_MODEL §2 (RNF-12). Las de los eventos no están en
// DATA_MODEL ni en DOMAIN_MODEL §7: las fija la DA-5 de T3-01.

export const USER_ROLE_LABELS: Readonly<Record<UserRole, string>> = {
  admin: "Administrador",
  owner: "Responsable",
};

export const TICKET_SOURCE_LABELS: Readonly<Record<TicketSource, string>> = {
  email: "Correo importado",
  manual_entry: "Alta manual",
};

// Un ticket clasificado no muestra etiqueta de clasificación (DA-4 de T3-01).
export const CLASSIFICATION_STATUS_LABELS: Readonly<
  Record<ClassificationStatus, string | null>
> = {
  pending: "Sin clasificar",
  classified: null,
  failed: "Sin clasificar",
};

export const CLASSIFICATION_SOURCE_LABELS: Readonly<
  Record<ClassificationSource, string>
> = {
  llm: "Modelo",
  manual_assignment: "Asignación manual",
};

export const TICKET_STATUS_LABELS: Readonly<Record<TicketStatus, string>> = {
  new: "Nuevo",
  in_progress: "En curso",
  waiting_customer: "Esperando al cliente",
  resolved: "Resuelto",
};

export const TICKET_EVENT_TYPE_LABELS: Readonly<
  Record<TicketEventType, string>
> = {
  created: "Creado",
  classified: "Clasificado",
  classification_failed: "Clasificación fallida",
  category_assigned: "Categoría asignada",
  category_corrected: "Categoría corregida",
  classification_confirmed: "Clasificación confirmada",
  status_changed: "Cambio de estado",
};

export const RESOLVED_CORRECTION_ACTION_LABELS: Readonly<
  Record<ResolvedCorrectionAction, string>
> = {
  keep_resolved: "Mantener en Resuelto",
  reopen_in_progress: "Reabrir en En curso",
  reopen_new: "Reabrir en Nuevo",
};
