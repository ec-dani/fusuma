// Estructura común de las pantallas autenticadas (T6-01, DD-1 y DD-7): exige sesión, pone la
// cabecera y envuelve la página en un `main`. Solo comprueba la sesión: el rol de cada pantalla lo
// comprueba su propia página, porque un layout no se vuelve a renderizar al navegar (ARCHITECTURE §6).
import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { getCurrentUser } from "@/server/supabase/current-user";

import { AppHeader } from "./app-header";

export async function AuthenticatedShell({
  children,
}: {
  children: ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <>
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:bg-white focus:px-3 focus:py-2"
      >
        Saltar al contenido
      </a>
      <AppHeader fullName={user.fullName} role={user.role} />
      <main id="contenido" className="flex-1 px-6 py-6">
        {children}
      </main>
    </>
  );
}
