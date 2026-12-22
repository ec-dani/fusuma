"use client";

// Error inesperado de una pantalla (T6-01, SEC-14): texto genérico en español. No se muestran el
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
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-4 px-6 py-16">
      <h1 className="text-2xl font-semibold">
        Algo ha ido mal. Inténtalo de nuevo.
      </h1>
      <button
        type="button"
        // Next 16 recomienda `retry` (vuelve a pedir el contenido); `reset` solo limpia el error.
        onClick={() => (retry ?? reset)()}
        className="w-fit rounded bg-blue-800 px-4 py-2 font-medium text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
      >
        Reintentar
      </button>
    </main>
  );
}
