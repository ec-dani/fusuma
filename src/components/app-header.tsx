// Cabecera de las pantallas autenticadas (T6-01, RF-39, SEC-19): nombre, rol y «Cerrar sesión».
// El cierre es un formulario que llama a la Server Action `signOut`, así que funciona sin JavaScript.
import type { UserRole } from "@/domain/enums";
import { USER_ROLE_LABELS } from "@/domain/labels";
import { signOut } from "@/server/actions/auth";

export function AppHeader({
  fullName,
  role,
}: {
  fullName: string;
  role: UserRole;
}) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-300 px-6 py-3">
      <p className="font-semibold">Fusuma · Mesa de soporte</p>
      <div className="flex items-center gap-4">
        <p>
          <span className="font-medium">{fullName}</span>{" "}
          <span className="text-neutral-700">({USER_ROLE_LABELS[role]})</span>
        </p>
        <form action={signOut}>
          <button
            type="submit"
            className="rounded border border-neutral-500 px-3 py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            Cerrar sesión
          </button>
        </form>
      </div>
    </header>
  );
}
