import { describe, expect, it } from "vitest";

import { destinationForRole, LOGIN_ERROR_MESSAGE } from "@/domain/auth";

// Dominio del acceso (T2-13, CA-6 y CA-7): un solo texto de error y el destino por rol (RF-39, SEC-14).
describe("mensaje genérico del login", () => {
  it("TP-18 es un único texto que no revela si el usuario existe", () => {
    expect(typeof LOGIN_ERROR_MESSAGE).toBe("string");
    expect(LOGIN_ERROR_MESSAGE.length).toBeGreaterThan(0);
    expect(LOGIN_ERROR_MESSAGE).not.toMatch(
      /no existe|inexistente|contraseña incorrecta|usuario incorrecto|not found/i,
    );
  });
});

describe("destino tras el login", () => {
  it("TP-18 el administrador va a /admin", () => {
    expect(destinationForRole("admin")).toBe("/admin");
  });

  it("TP-18 el responsable va a /board", () => {
    expect(destinationForRole("owner")).toBe("/board");
  });
});
