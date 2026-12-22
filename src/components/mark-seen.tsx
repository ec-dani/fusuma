"use client";

// Quita la marca «Reasignado» al abrir el ticket (T6-06, RF-36, IR-07). Se hace desde el cliente, al
// montar: un render de servidor, y con él una precarga del enlace, nunca debe escribir. La acción
// es idempotente (devuelve `false` si no había nada que quitar), así que el doble efecto del modo de
// desarrollo no daña.
import { useRouter } from "next/navigation";
import { useEffect } from "react";

import type { ActionResult } from "@/domain/action-result";
import { markTicketSeen } from "@/server/actions/move-ticket";

type SeenAction = (input: {
  ticketId: string;
}) => Promise<ActionResult<boolean>>;

/** La acción se inyecta para probarla sin importar un módulo `use server`. */
export async function runMarkSeen(
  action: SeenAction,
  refresh: () => void,
  ticketId: string,
): Promise<void> {
  try {
    const result = await action({ ticketId });
    if (result.ok && result.data) refresh();
  } catch {
    // La marca es un aviso: si falla, el responsable sigue viendo el ticket y se reintenta al volver.
  }
}

export function MarkSeen({ ticketId }: { ticketId: string }) {
  const router = useRouter();
  useEffect(() => {
    void runMarkSeen(markTicketSeen, () => router.refresh(), ticketId);
  }, [ticketId, router]);
  return null;
}
