// Alta manual de un ticket (T6-12, RF-23). Solo el administrador: el layout solo exige sesión y el
// rol lo comprueba cada página (ARCHITECTURE §6). La página aloja `createManualTicket`, que
// clasifica el ticket con el LLM, así que fija `maxDuration` (CA-7).
import Link from "next/link";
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
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-5">
      <Link
        href="/admin"
        className="inline-flex min-h-10 w-fit items-center gap-1.5 rounded-md text-sm font-medium text-fg-muted before:content-['←'] hover:text-fg"
      >
        Volver a Administración
      </Link>
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-fg">
          Nuevo ticket
        </h1>
        <p className="mt-1 text-sm text-fg-muted">
          La categoría la asigna automáticamente el clasificador al crear el
          ticket.
        </p>
      </div>
      <div className="rounded-xl border border-border bg-surface p-4 shadow-xs sm:p-6">
        <ManualTicketForm />
      </div>
    </div>
  );
}
