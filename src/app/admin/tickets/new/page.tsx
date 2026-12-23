// Alta manual de un ticket (T6-12, RF-23). Solo el administrador: el layout solo exige sesión y el
// rol lo comprueba cada página (ARCHITECTURE §6). La página aloja `createManualTicket`, que
// clasifica el ticket con el LLM, así que fija `maxDuration` (CA-7).
import { redirect } from "next/navigation";

import { ManualTicketForm } from "@/components/manual-ticket-form";
import { destinationForRole } from "@/domain/auth";
import { getCurrentUser } from "@/server/supabase/current-user";

// Literal igual a `INGEST_MAX_DURATION_SECONDS` (lo comprueba una prueba): Next no admite aquí una
// constante importada.
export const maxDuration = 300;

export default async function NewTicketPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "admin") redirect(destinationForRole(user.role));

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Nuevo ticket</h1>
      <ManualTicketForm />
    </div>
  );
}
