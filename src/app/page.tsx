// Entrada de la aplicación (RF-39, DP-05): cada rol va a su pantalla y quien no tiene sesión válida
// (o no tiene perfil legible) va a `/login`. El proxy no decide por rol: lo hace esta página.
import { redirect } from "next/navigation";

import { destinationForRole } from "@/domain/auth";
import { getCurrentUser } from "@/server/supabase/current-user";

export default async function Home(): Promise<never> {
  const user = await getCurrentUser();
  // `redirect` lanza: no hay nada que renderizar.
  redirect(user ? destinationForRole(user.role) : "/login");
}
