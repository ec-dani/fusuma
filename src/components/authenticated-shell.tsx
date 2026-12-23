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
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-surface focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-fg focus:shadow-lg focus:ring-2 focus:ring-accent"
      >
        Saltar al contenido
      </a>
      <AppHeader fullName={user.fullName} role={user.role} />
      <main
        id="contenido"
        tabIndex={-1}
        className="w-full min-w-0 flex-1 px-4 py-5 focus:outline-none sm:px-6 sm:py-6 lg:px-8"
      >
        {children}
      </main>
    </>
  );
}
