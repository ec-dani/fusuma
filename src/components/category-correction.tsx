"use client";

// Envoltorio de cliente de la corrección de categoría (T6-08, RF-24, RF-33, RF-34): une la vista pura
// con `correctTicketCategory`, el refresco del detalle y el `<dialog>` nativo. La lógica con estado
// vive en `correctionReducer` y `runCorrection` (probados en U); aquí solo queda el pegamento con el DOM.
import { useRouter } from "next/navigation";
import { useEffect, useReducer, useRef, useState } from "react";

import type { CategoryCode } from "@/domain/categories";
import type { ResolvedCorrectionAction, TicketStatus } from "@/domain/enums";
import { correctTicketCategory } from "@/server/actions/correct-category";

import {
  CategoryCorrectionView,
  DEFAULT_RESOLVED_ACTION,
  correctionReducer,
  initialCorrectionState,
  needsResolvedAction,
  runCorrection,
} from "./category-correction-view";

export function CategoryCorrection({
  ticketId,
  current,
  status,
}: {
  ticketId: string;
  current: CategoryCode;
  status: TicketStatus | null;
}) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState<CategoryCode>(current);
  const [resolvedAction, setResolvedAction] =
    useState<ResolvedCorrectionAction>(DEFAULT_RESOLVED_ACTION);
  const [state, dispatch] = useReducer(
    correctionReducer,
    initialCorrectionState,
  );

  // El navegador atrapa el foco, cierra con Escape y devuelve el foco al botón (DD-5).
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (state.modalOpen && !dialog.open) dialog.showModal();
    if (!state.modalOpen && dialog.open) dialog.close();
  }, [state.modalOpen]);

  async function send(withAction: boolean) {
    dispatch({ type: "start" });
    const outcome = await runCorrection(correctTicketCategory, {
      ticketId,
      category: selected,
      ...(withAction ? { resolvedAction } : {}),
    });
    if (outcome.ok) {
      dispatch({ type: "done" });
      router.refresh();
    } else {
      dispatch({ type: "fail", message: outcome.message });
    }
  }

  return (
    <section aria-label="Corrección de categoría">
      <CategoryCorrectionView
        current={current}
        selected={selected}
        resolvedAction={resolvedAction}
        pending={state.pending}
        error={state.error}
        dialogRef={dialogRef}
        onSelect={setSelected}
        onSubmit={() => {
          if (needsResolvedAction(status)) dispatch({ type: "open_modal" });
          else void send(false);
        }}
        onResolvedAction={setResolvedAction}
        onConfirm={() => void send(true)}
        onCancel={() => dispatch({ type: "cancel" })}
      />
    </section>
  );
}
