// Ruta o recurso inexistente (T6-01, CHG-016): mensaje genérico en español y vuelta al inicio,
// en una tarjeta como la del login.
import Link from "next/link";

export default function NotFoundPage() {
  return (
    <main className="flex w-full flex-1 items-center justify-center px-4 py-10 sm:py-16">
      <div className="flex w-full max-w-md flex-col items-center gap-4 rounded-2xl border border-border bg-surface p-6 text-center shadow-sm sm:p-8">
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="size-10 text-fg-subtle"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-4-4M8.5 8.5l5 5m0-5-5 5" />
        </svg>
        <h1 className="text-2xl font-semibold tracking-tight text-fg">
          Página no encontrada
        </h1>
        <p className="text-sm text-fg-muted">
          La dirección no existe o no tienes acceso a ella.
        </p>
        <Link
          href="/"
          className="inline-flex min-h-10 items-center justify-center rounded-md bg-accent px-4 text-sm font-semibold text-on-accent shadow-xs transition-colors hover:bg-accent-hover"
        >
          Volver al inicio
        </Link>
      </div>
    </main>
  );
}
