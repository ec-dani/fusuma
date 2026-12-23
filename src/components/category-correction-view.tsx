// Corrección de categoría del administrador (T6-08, RF-24, RF-33, RF-34): lógica y vista puras, sin
// `use client`, para probarlas sin navegador (DD-6). El envoltorio de cliente es `category-correction.tsx`.
// El modal usa el `<dialog>` nativo: el navegador atrapa el foco, cierra con Escape y devuelve el foco
// al botón que lo abrió (DD-5).
import type { Ref } from "react";

import type { ActionResult } from "@/domain/action-result";
import {
  CATEGORY_CODES,
  CATEGORY_NAMES,
  type CategoryCode,
} from "@/domain/categories";
import {
  RESOLVED_CORRECTION_ACTIONS,
  type ResolvedCorrectionAction,
  type TicketStatus,
} from "@/domain/enums";
import { GENERIC_ERROR_MESSAGE } from "@/domain/errors";
import { RESOLVED_CORRECTION_ACTION_LABELS } from "@/domain/labels";

import { Notice } from "./notice";

/** Opción preseleccionada del modal de Resuelto (RF-34). */
export const DEFAULT_RESOLVED_ACTION: ResolvedCorrectionAction = "reopen_new";

/** Solo un ticket Resuelto pide elegir qué hacer con su estado (RF-34). */
export function needsResolvedAction(status: TicketStatus | null): boolean {
  return status === "resolved";
}

export type CorrectionInput = {
  ticketId: string;
  category: string;
  resolvedAction?: ResolvedCorrectionAction;
};

/** La Server Action se inyecta: así las pruebas no importan un módulo `use server`. */
export type CorrectionAction = (
  input: CorrectionInput,
) => Promise<ActionResult<boolean>>;

export type CorrectionOutcome = { ok: true } | { ok: false; message: string };

export async function runCorrection(
  action: CorrectionAction,
  input: CorrectionInput,
): Promise<CorrectionOutcome> {
  try {
    const result = await action(input);
    return result.ok ? { ok: true } : { ok: false, message: result.message };
  } catch {
    return { ok: false, message: GENERIC_ERROR_MESSAGE };
  }
}

export type CorrectionState = {
  modalOpen: boolean;
  pending: boolean;
  error: string | null;
};

export type CorrectionEvent =
  | { type: "open_modal" }
  | { type: "cancel" }
  | { type: "start" }
  | { type: "fail"; message: string }
  | { type: "done" };

export const initialCorrectionState: CorrectionState = {
  modalOpen: false,
  pending: false,
  error: null,
};

export function correctionReducer(
  state: CorrectionState,
  event: CorrectionEvent,
): CorrectionState {
  switch (event.type) {
    case "open_modal":
      return { ...state, modalOpen: true, error: null };
    case "cancel":
      // Con la petición en curso no se puede cancelar: se volvería a habilitar el envío.
      return state.pending ? state : initialCorrectionState;
    case "start":
      return { ...state, pending: true, error: null };
    case "fail":
      return { modalOpen: false, pending: false, error: event.message };
    case "done":
      return initialCorrectionState;
  }
}

const BUTTON =
  "rounded px-4 py-2 font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:opacity-60";

export function CategoryCorrectionView({
  current,
  selected,
  resolvedAction,
  pending,
  error,
  dialogRef,
  onSelect,
  onSubmit,
  onResolvedAction,
  onConfirm,
  onCancel,
}: {
  current: CategoryCode;
  selected: CategoryCode;
  resolvedAction: ResolvedCorrectionAction;
  pending: boolean;
  error: string | null;
  dialogRef?: Ref<HTMLDialogElement>;
  onSelect: (category: CategoryCode) => void;
  onSubmit: () => void;
  onResolvedAction: (action: ResolvedCorrectionAction) => void;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="flex flex-col gap-3">
      <form
        className="flex flex-wrap items-end gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit();
        }}
      >
        <div className="flex flex-col gap-1">
          <label htmlFor="correct-category" className="font-medium">
            Corregir categoría
          </label>
          <select
            id="correct-category"
            value={selected}
            onChange={(event) => {
              const code = CATEGORY_CODES.find(
                (value) => value === event.target.value,
              );
              if (code) onSelect(code);
            }}
            className="rounded border border-neutral-500 px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            {CATEGORY_CODES.map((code) => (
              <option key={code} value={code}>
                {CATEGORY_NAMES[code]}
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          disabled={pending || selected === current}
          className={`${BUTTON} bg-blue-800 text-white`}
        >
          Corregir categoría
        </button>
      </form>
      {error ? <Notice kind="error">{error}</Notice> : null}

      <dialog
        ref={dialogRef}
        aria-labelledby="correct-category-title"
        onCancel={(event) => {
          event.preventDefault();
          onCancel();
        }}
        className="m-auto max-w-md rounded border border-neutral-500 p-6 backdrop:bg-black/40"
      >
        <h2 id="correct-category-title" className="text-lg font-semibold">
          Corregir categoría de un ticket Resuelto
        </h2>
        <fieldset className="mt-4 flex flex-col gap-2">
          <legend className="mb-1 font-medium">
            ¿Qué hacer con el ticket?
          </legend>
          {RESOLVED_CORRECTION_ACTIONS.map((action) => (
            <label key={action} className="flex items-center gap-2">
              <input
                type="radio"
                name="resolvedAction"
                value={action}
                checked={resolvedAction === action}
                onChange={() => onResolvedAction(action)}
              />
              {RESOLVED_CORRECTION_ACTION_LABELS[action]}
            </label>
          ))}
        </fieldset>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            disabled={pending}
            onClick={onCancel}
            className={`${BUTTON} border border-neutral-500`}
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={onConfirm}
            className={`${BUTTON} bg-blue-800 text-white`}
          >
            Confirmar
          </button>
        </div>
      </dialog>
    </div>
  );
}
