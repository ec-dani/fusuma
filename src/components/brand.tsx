/**
 * Marca de Nomadia Travel (CHG-016): logotipo geométrico en SVG en línea, decorativo, y el nombre en
 * texto. Se usa en la cabecera, el login y las páginas de sistema.
 */
export function BrandMark({ className = "size-7" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      focusable="false"
      className={`${className} shrink-0`}
    >
      <rect width="32" height="32" rx="8" className="fill-accent" />
      <rect x="8" y="8" width="7" height="16" rx="2" fill="#ffffff" />
      <rect
        x="17"
        y="8"
        width="7"
        height="10"
        rx="2"
        fill="#ffffff"
        opacity="0.7"
      />
    </svg>
  );
}

export function Brand({
  subtitleClassName = "",
}: {
  subtitleClassName?: string;
}) {
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <BrandMark />
      <span className="flex min-w-0 items-baseline gap-2">
        <span className="truncate text-base font-semibold tracking-tight text-fg">
          Nomadia Travel
        </span>
        <span
          className={`truncate text-sm text-fg-subtle ${subtitleClassName}`}
        >
          Mesa de soporte
        </span>
      </span>
    </span>
  );
}
