// Entorno local del arnés (C-02, DD-4). `globalSetup` lo rellena a partir de `supabase status`;
// ningún fichero `.env*` interviene y las claves nunca se imprimen.
export type HarnessEnv = {
  url: string;
  publishableKey: string;
  secretKey: string;
  demoPassword: string;
};

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Falta ${name}: el arnés de pruebas DB debe arrancar con su globalSetup`,
    );
  }
  return value;
}

export function getEnv(): HarnessEnv {
  return {
    url: required("NEXT_PUBLIC_SUPABASE_URL"),
    publishableKey: required("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"),
    secretKey: required("SUPABASE_SECRET_KEY"),
    demoPassword: required("DEMO_PASSWORD"),
  };
}
