import { redirect } from "next/navigation";
import { AdminView } from "@/components/admin/admin-view";
import { getConfig } from "@/server/config";
import { getCurrentUser } from "@/server/supabase/current-user";
import { createUserClient } from "@/server/supabase/user-client";
import { getFilterOptions } from "@/server/tickets/read/options";
import { listTickets } from "@/server/tickets/read/list";
import { getSummary } from "@/server/tickets/read/summary";
import { loadAdmin } from "./load-admin";
import type { SearchParams } from "./parse-filters";

// Página fina: la lógica y su prueba están en `load-admin.ts` (T6-04, DD-1).
export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const data = await loadAdmin(await searchParams, {
    getCurrentUser,
    createClient: createUserClient,
    threshold: () => getConfig().classifier.lowConfidenceThreshold,
    reads: { listTickets, getFilterOptions, getSummary },
    redirect,
  });
  return <AdminView data={data} />;
}
