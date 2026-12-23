// Inicio de sesión (T6-02, RF-27, RF-39). Con sesión válida lleva a la pantalla del rol; sin
// sesión, o con una sesión sin perfil válido, muestra el formulario: no redirige en ese caso para
// evitar un bucle con `/` (DD-3 de T6-01).
import { redirect } from "next/navigation";

import { BrandMark } from "@/components/brand";
import { LoginForm } from "@/components/login-form";
import { destinationForRole } from "@/domain/auth";
import { getCurrentUser } from "@/server/supabase/current-user";

export default async function LoginPage() {
  const user = await getCurrentUser();
  if (user) redirect(destinationForRole(user.role));

  return (
    <main className="flex w-full flex-1 items-center justify-center px-4 py-10 sm:py-16">
      <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8">
        <div className="mb-6 flex flex-col items-center gap-3 text-center">
          <BrandMark className="size-10" />
          <p className="text-sm font-medium text-fg-muted">
            <span className="font-semibold text-fg">Nomadia Travel</span> · Mesa
            de soporte
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-fg">
            Iniciar sesión
          </h1>
          <p className="text-sm text-fg-muted">
            Accede con tu cuenta para gestionar los tickets.
          </p>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
