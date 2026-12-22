/**
 * Puertos del cliente de sistema para el servicio de importación (T5-02, DD-1).
 *
 * Adapta un cliente de Supabase con la clave secreta a los puertos que usan los servicios: llamar a
 * las funciones de sistema y leer los tickets sin clasificar. Sin Next ni `server-only`.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import type { TicketToClassify } from "./classify-tickets";
import type { ImportDb } from "./import-emails";

export function createImportDb(client: SupabaseClient): ImportDb {
  return {
    rpc: (name, args) => client.rpc(name, args),
    listPendingEmailTickets: async () => {
      const { data, error } = await client
        .from("tickets")
        .select("id, subject, body")
        .eq("source", "email")
        .eq("classification_status", "pending")
        .order("received_at");
      return { data: data as TicketToClassify[] | null, error };
    },
  };
}
