// Tipos enumerados de DATA_MODEL §2, en su orden. Cada tupla es la única fuente
// de sus valores; el tipo se deriva de ella (C-04).

export const USER_ROLES = ["admin", "owner"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const TICKET_SOURCES = ["email", "manual_entry"] as const;
export type TicketSource = (typeof TICKET_SOURCES)[number];

export const CLASSIFICATION_STATUSES = [
  "pending",
  "classified",
  "failed",
] as const;
export type ClassificationStatus = (typeof CLASSIFICATION_STATUSES)[number];

export const CLASSIFICATION_SOURCES = ["llm", "manual_assignment"] as const;
export type ClassificationSource = (typeof CLASSIFICATION_SOURCES)[number];

export const TICKET_STATUSES = [
  "new",
  "in_progress",
  "waiting_customer",
  "resolved",
] as const;
export type TicketStatus = (typeof TICKET_STATUSES)[number];

export const TICKET_EVENT_TYPES = [
  "created",
  "classified",
  "classification_failed",
  "category_assigned",
  "category_corrected",
  "classification_confirmed",
  "status_changed",
] as const;
export type TicketEventType = (typeof TICKET_EVENT_TYPES)[number];

export const RESOLVED_CORRECTION_ACTIONS = [
  "keep_resolved",
  "reopen_in_progress",
  "reopen_new",
] as const;
export type ResolvedCorrectionAction =
  (typeof RESOLVED_CORRECTION_ACTIONS)[number];
