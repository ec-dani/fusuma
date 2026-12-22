// Pantallas autenticadas (T6-01, DD-1): el layout solo delega en la estructura común.
import type { ReactNode } from "react";

import { AuthenticatedShell } from "@/components/authenticated-shell";

export default function TicketsLayout({ children }: { children: ReactNode }) {
  return <AuthenticatedShell>{children}</AuthenticatedShell>;
}
