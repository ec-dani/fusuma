// Inicio de sesión (T6-02, RF-27, RF-39). Con sesión válida lleva a la pantalla del rol; sin
// sesión, o con una sesión sin perfil válido, muestra el formulario: no redirige en ese caso para
// evitar un bucle con `/` (DD-3 de T6-01).
import { redirect } from "next/navigation";

import { LoginForm } from "@/components/login-form";
import { destinationForRole } from "@/domain/auth";
import { getCurrentUser } from "@/server/supabase/current-user";

export default async function LoginPage() {
  const user = await getCurrentUser();
  if (user) redirect(destinationForRole(user.role));

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 px-6 py-16">
      <h1 className="text-2xl font-semibold">Iniciar sesión</h1>
      <LoginForm />
    </main>
  );
}
