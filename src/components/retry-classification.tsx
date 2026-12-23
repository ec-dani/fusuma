"use client";

// Envoltorio de cliente del reintento (T6-07, RF-25): une la vista pura con `retryClassification` y
// refresca el detalle al terminar. La barrera real es `requireAdmin` en la acción (SEC-06).
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { retryClassification } from "@/server/actions/ingest";

import {
  RetryClassificationView,
  type RetryNotice,
  runRetry,
} from "./retry-classification-view";

export function RetryClassification({ ticketId }: { ticketId: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [notice, setNotice] = useState<RetryNotice | null>(null);

  function onRetry() {
    setNotice(null);
    startTransition(async () => {
      const outcome = await runRetry(retryClassification, ticketId);
      if (outcome.kind === "done") {
        router.refresh();
      } else {
        setNotice({ kind: outcome.kind, message: outcome.message });
      }
    });
  }

  return (
    <RetryClassificationView
      pending={pending}
      notice={notice}
      onRetry={onRetry}
    />
  );
}
