/** Indicador giratorio decorativo de un envío en curso (CHG-016); el texto del botón lo explica. */
export function Spinner() {
  return (
    <svg
      viewBox="0 0 20 20"
      aria-hidden="true"
      className="size-4 animate-spin"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M10 2a8 8 0 1 1-8 8" strokeLinecap="round" />
    </svg>
  );
}
