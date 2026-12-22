// Ruta o recurso inexistente (T6-01): mensaje genérico en español y vuelta al inicio.
import Link from "next/link";

export default function NotFoundPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-4 px-6 py-16">
      <h1 className="text-2xl font-semibold">Página no encontrada</h1>
      <Link
        href="/"
        className="w-fit underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
      >
        Volver al inicio
      </Link>
    </main>
  );
}
