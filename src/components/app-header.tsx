// Cabecera de las pantallas autenticadas (T6-01, RF-39, SEC-19, CHG-016): marca, navegación por
// rol, nombre, rol y «Cerrar sesión». El cierre es un formulario que llama a la Server Action
// `signOut`, así que funciona sin JavaScript. En móvil la navegación baja a una segunda fila y el
// nombre queda solo para lectores de pantalla.
import type { UserRole } from "@/domain/enums";
import { USER_ROLE_LABELS } from "@/domain/labels";
import { signOut } from "@/server/actions/auth";

import { Brand } from "./brand";
import { NavLinks } from "./nav-links";
import { initials } from "./nav-links-view";

export function AppHeader({
  fullName,
  role,
}: {
  fullName: string;
  role: UserRole;
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur supports-[backdrop-filter]:bg-surface/85">
      <div className="mx-auto flex min-h-14 w-full max-w-[1600px] flex-wrap items-center gap-x-6 gap-y-1 px-4 py-2 sm:px-6 lg:px-8 md:flex-nowrap md:py-0">
        <Brand subtitleClassName="hidden sm:inline" />
        <div className="order-last -mx-1 w-full md:order-none md:mx-0 md:w-auto md:flex-1">
          <NavLinks role={role} />
        </div>
        <div className="ml-auto flex min-w-0 items-center gap-3">
          <span
            aria-hidden="true"
            className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xs font-semibold text-accent-fg"
          >
            {initials(fullName)}
          </span>
          <p className="sr-only min-w-0 sm:not-sr-only sm:flex sm:flex-col sm:leading-tight">
            <span className="max-w-48 truncate text-sm font-medium text-fg">
              {fullName}
            </span>{" "}
            <span className="text-xs text-fg-subtle">
              {USER_ROLE_LABELS[role]}
            </span>
          </p>
          <form action={signOut}>
            <button
              type="submit"
              className="inline-flex min-h-10 items-center rounded-md border border-border-strong bg-surface px-3 text-sm font-medium text-fg shadow-xs transition-colors hover:bg-surface-muted"
            >
              Cerrar sesión
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
