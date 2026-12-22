import { describe, expect, it } from "vitest";

import { isPublicPath } from "@/server/supabase/route-access";

// Qué rutas no exigen sesión (T2-12, CA-9, DA-3): solo `/login`, comparado exacto. Todo lo demás
// nace protegido; una variante extraña de `/login` no debe colarse como pública.
describe("isPublicPath", () => {
  it("TP-17 /login es la única ruta pública", () => {
    expect(isPublicPath("/login")).toBe(true);
  });

  it("TP-17 las rutas de la aplicación son protegidas", () => {
    for (const path of [
      "/",
      "/board",
      "/admin",
      "/tickets/3f2a",
      "/tickets",
      "/algo-que-no-existe",
    ]) {
      expect(isPublicPath(path), path).toBe(false);
    }
  });

  it("TP-17 las variantes de /login son protegidas", () => {
    for (const path of [
      "/login/",
      "/login/x",
      "/loginx",
      "//login",
      "/LOGIN",
      "/Login",
      "/login%2F",
      "/login?next=/admin",
      " /login",
      "/login ",
      "login",
      "",
    ]) {
      expect(isPublicPath(path), JSON.stringify(path)).toBe(false);
    }
  });
});
