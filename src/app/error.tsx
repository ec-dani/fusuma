"use client";

// Error inesperado de una pantalla (T6-01, SEC-14, CHG-016): texto genérico en español. No se muestran el
// mensaje ni el `digest` del error; el detalle queda en el registro del servidor.
export default function ErrorPage({
  reset,
  retry,
}: {
  error: Error & { digest?: string };
  reset: () => void;
  retry?: () => void;
}) {
  return (
    <main className="flex w-full flex-1 items-center justify-center px-4 py-10 sm:py-16">
      <div className="flex w-full max-w-md flex-col items-center gap-4 rounded-2xl border border-border bg-surface p-6 text-center shadow-sm sm:p-8">
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="size-10 text-danger"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        >
          <path d="M12 3 2 20h20L12 3Z" strokeLinejoin="round" />
          <path d="M12 10v4m0 3v.5" />
        </svg>
        <h1 className="text-xl font-semibold tracking-tight text-fg">
          Algo ha ido mal. Inténtalo de nuevo.
        </h1>
        <button
          type="button"
          // Next 16 recomienda `retry` (vuelve a pedir el contenido); `reset` solo limpia el error.
          onClick={() => (retry ?? reset)()}
          className="inline-flex min-h-10 items-center justify-center rounded-md bg-accent px-4 text-sm font-semibold text-on-accent shadow-xs transition-colors hover:bg-accent-hover"
        >
          Reintentar
        </button>
      </div>
    </main>
  );
}
