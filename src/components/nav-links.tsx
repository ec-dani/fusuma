"use client";

// Envoltorio de cliente de la navegación (CHG-016): solo lee la ruta actual para marcar el
// enlace activo. Toda la presentación está en `NavLinksView`.
import { usePathname } from "next/navigation";

import type { UserRole } from "../domain/enums";
import { NavLinksView, navLinksFor } from "./nav-links-view";

export function NavLinks({ role }: { role: UserRole }) {
  return <NavLinksView links={navLinksFor(role)} pathname={usePathname()} />;
}
