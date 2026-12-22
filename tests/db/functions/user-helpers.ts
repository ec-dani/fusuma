// Ayudas de las pruebas de las funciones de usuario (T3-02): clientes por rol, ids del seed y llamadas RPC.
import type { SupabaseClient } from "@supabase/supabase-js";
import { clientFor, secretClient } from "../harness/clients";

export const EMAILS = {
  admin: "admin@nomadia.example",
  lucia: "lucia.ferrer@nomadia.example",
  marc: "marc.oliver@nomadia.example",
  irene: "irene.salas@nomadia.example",
} as const;

export type Who = keyof typeof EMAILS;

export function as(who: Who): Promise<SupabaseClient> {
  return clientFor(EMAILS[who]);
}

let ids: Promise<Record<Who, string>> | undefined;

/** Ids de los perfiles del seed, por quién son. */
export function userIds(): Promise<Record<Who, string>> {
  ids ??= (async () => {
    const { data, error } = await secretClient()
      .from("profiles")
      .select("id, full_name, role");
    if (error) {
      throw new Error(`No se pudieron leer los perfiles: ${error.message}`);
    }
    const byName = (name: string) => {
      const row = data.find((p) => p.full_name === name);
      if (!row) throw new Error(`Falta el perfil ${name}`);
      return row.id as string;
    };
    const admin = data.find((p) => p.role === "admin");
    if (!admin) throw new Error("Falta el administrador");
    return {
      admin: admin.id as string,
      lucia: byName("Lucía Ferrer"),
      marc: byName("Marc Oliver"),
      irene: byName("Irene Salas"),
    };
  })();
  return ids;
}

export async function moveTicket(who: Who, ticketId: string, status: string) {
  return (await as(who)).rpc("move_ticket", {
    p_ticket_id: ticketId,
    p_status: status,
  });
}
