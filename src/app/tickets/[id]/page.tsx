// Detalle de un ticket (T6-06, RF-09, RF-19). Lee con el cliente de usuario: RLS decide qué ve cada
// rol, y un id inválido, ausente o ajeno es el mismo 404 para no revelar si existe (SEC-06, CA-5).
// Cualquier otro fallo de lectura se propaga a `error.tsx`.
import { notFound, redirect } from "next/navigation";

import { TicketDetailView } from "@/components/ticket-detail-view";
import { getConfig } from "@/server/config";
import { getCurrentUser } from "@/server/supabase/current-user";
import { createUserClient } from "@/server/supabase/user-client";
import { ReadError, getTicketDetail } from "@/server/tickets/read";

export default async function TicketPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  let view;
  try {
    const client = await createUserClient();
    view = await getTicketDetail(
      client,
      id,
      getConfig().classifier.lowConfidenceThreshold,
    );
  } catch (error) {
    if (error instanceof ReadError && error.code === "invalid_input")
      notFound();
    throw error;
  }
  if (view === null) notFound();

  return <TicketDetailView view={view} role={user.role} />;
}
