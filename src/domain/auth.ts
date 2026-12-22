// Acceso (RF-27, RF-39, SEC-14): el texto único que ve quien falla al iniciar sesión, sea cual sea
// el motivo, y la pantalla de cada rol. Puro: sin Next ni Supabase.
import type { UserRole } from "./enums";

export const LOGIN_ERROR_MESSAGE = "Correo o contraseña incorrectos.";

const DESTINATIONS: Readonly<Record<UserRole, string>> = {
  admin: "/admin",
  owner: "/board",
};

export function destinationForRole(role: UserRole): string {
  return DESTINATIONS[role];
}
