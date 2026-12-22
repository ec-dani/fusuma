import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { authorizeAdmin, authorizeUser } from "@/server/supabase/guards";

import { getEnv } from "../harness/env";
import { clientFor, secretClient } from "../harness/clients";

// TP-12 (SECURITY_SPEC §3.1): un usuario con `user_metadata.role = 'admin'` pero `owner` en
// `profiles` no es administrador. Se prueba el núcleo de la guarda con sesiones reales de la
// pila local.
const PASSWORD = "tp-12-prueba-local-2026";
const EMAIL = `tp12-${Date.now()}@example.test`;

let impostorId: string | undefined;
let impostor: SupabaseClient;

beforeAll(async () => {
  const system = secretClient();
  const created = await system.auth.admin.createUser({
    email: EMAIL,
    password: PASSWORD,
    email_confirm: true,
    user_metadata: { role: "admin" },
    app_metadata: { role: "admin" },
  });
  if (created.error || !created.data.user) {
    throw new Error(`No se pudo crear el usuario de prueba de TP-12`);
  }
  impostorId = created.data.user.id;
  const profile = await system
    .from("profiles")
    .insert({ id: impostorId, full_name: "Prueba TP-12", role: "owner" });
  if (profile.error) throw new Error("No se pudo crear el perfil de TP-12");

  const env = getEnv();
  impostor = createClient(env.url, env.publishableKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const signedIn = await impostor.auth.signInWithPassword({
    email: EMAIL,
    password: PASSWORD,
  });
  if (signedIn.error) throw new Error("No se pudo iniciar sesión en TP-12");
});

afterAll(async () => {
  // Borrar el usuario borra su perfil en cascada. También si la prueba falla.
  if (impostorId) await secretClient().auth.admin.deleteUser(impostorId);
});

describe("guarda de administrador contra la base real", () => {
  it("TP-12 user_metadata.role admin con rol owner en profiles recibe forbidden", async () => {
    const metadata = (await impostor.auth.getUser()).data.user?.user_metadata;
    expect(metadata).toMatchObject({ role: "admin" });
    expect(await authorizeAdmin(impostor)).toEqual({
      ok: false,
      code: "forbidden",
    });
  });

  it("TP-12 el mismo usuario sí es un usuario válido con rol owner", async () => {
    expect(await authorizeUser(impostor)).toEqual({
      ok: true,
      session: { userId: impostorId, role: "owner" },
    });
  });

  it("TP-12 el administrador real recibe éxito", async () => {
    const admin = await clientFor("admin@nomadia.example");
    const result = await authorizeAdmin(admin);
    expect(result.ok).toBe(true);
  });
});
