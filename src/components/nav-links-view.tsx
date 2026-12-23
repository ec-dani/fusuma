/**
 * Navegación principal por rol (CHG-016, RNF-11): el administrador va a Administración y a
 * Nuevo ticket; el responsable, al Tablero. El enlace activo lleva `aria-current="page"`
 * además del color. Vista pura: la ruta actual llega como propiedad.
 */
import type { UserRole } from "../domain/enums";

export type NavLink = { href: string; label: string };

const LINKS: Readonly<Record<UserRole, readonly NavLink[]>> = {
  admin: [
    { href: "/admin", label: "Administración" },
    { href: "/admin/tickets/new", label: "Nuevo ticket" },
  ],
  owner: [{ href: "/board", label: "Tablero" }],
};

export function navLinksFor(role: UserRole): readonly NavLink[] {
  return LINKS[role];
}

/** El enlace activo es el de ruta más larga que coincide con la actual o la contiene. */
function activeHref(
  links: readonly NavLink[],
  pathname: string | null,
): string | null {
  if (pathname === null) return null;
  const matches = links
    .map((link) => link.href)
    .filter((href) => pathname === href || pathname.startsWith(`${href}/`));
  return matches.sort((a, b) => b.length - a.length)[0] ?? null;
}

/** Iniciales de las dos primeras palabras del nombre, o «?» si no hay nombre. */
export function initials(fullName: string): string {
  const letters = fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
  return letters === "" ? "?" : letters;
}

export function NavLinksView({
  links,
  pathname,
}: {
  links: readonly NavLink[];
  pathname: string | null;
}) {
  const active = activeHref(links, pathname);
  return (
    <nav aria-label="Principal" className="min-w-0">
      <ul className="flex items-center gap-1 overflow-x-auto">
        {links.map((link) => {
          const current = link.href === active;
          return (
            <li key={link.href} className="shrink-0">
              <a
                href={link.href}
                aria-current={current ? "page" : undefined}
                className={`inline-flex min-h-10 items-center rounded-md px-3 text-sm font-medium transition-colors ${
                  current
                    ? "bg-accent-soft text-accent-fg"
                    : "text-fg-muted hover:bg-surface-muted hover:text-fg"
                }`}
              >
                {link.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
