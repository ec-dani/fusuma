import { describe, expect, it } from "vitest";
import { toPlaywrightCookies } from "../../e2e-db/harness/session";

const NOW = 1_800_000_000;

describe("toPlaywrightCookies", () => {
  it("TP-20 convierte nombre, valor, dominio y ruta", () => {
    expect(
      toPlaywrightCookies(
        [{ name: "sb-local-auth-token", value: "valor" }],
        "localhost",
        NOW,
      ),
    ).toEqual([
      {
        name: "sb-local-auth-token",
        value: "valor",
        domain: "localhost",
        path: "/",
        expires: -1,
        httpOnly: false,
        secure: false,
        sameSite: "Lax",
      },
    ]);
  });

  it("TP-20 convierte maxAge en una caducidad absoluta en segundos", () => {
    const [cookie] = toPlaywrightCookies(
      [{ name: "a", value: "b", options: { maxAge: 400 } }],
      "localhost",
      NOW,
    );
    expect(cookie?.expires).toBe(NOW + 400);
  });

  it("TP-20 respeta ruta, httpOnly, secure y sameSite", () => {
    const [cookie] = toPlaywrightCookies(
      [
        {
          name: "a",
          value: "b",
          options: {
            path: "/x",
            httpOnly: true,
            secure: true,
            sameSite: "strict",
          },
        },
      ],
      "localhost",
      NOW,
    );
    expect(cookie).toMatchObject({
      path: "/x",
      httpOnly: true,
      secure: true,
      sameSite: "Strict",
    });
  });

  it.each([
    ["lax", "Lax"],
    ["none", "None"],
    [true, "Strict"],
    [undefined, "Lax"],
  ] as const)("TP-20 sameSite %s se convierte en %s", (input, expected) => {
    const [cookie] = toPlaywrightCookies(
      [{ name: "a", value: "b", options: { sameSite: input } }],
      "localhost",
      NOW,
    );
    expect(cookie?.sameSite).toBe(expected);
  });

  it("TP-20 conserva las cookies troceadas en su orden", () => {
    const cookies = toPlaywrightCookies(
      [
        { name: "sb-local-auth-token.0", value: "uno" },
        { name: "sb-local-auth-token.1", value: "dos" },
      ],
      "localhost",
      NOW,
    );
    expect(cookies.map((cookie) => cookie.name)).toEqual([
      "sb-local-auth-token.0",
      "sb-local-auth-token.1",
    ]);
  });

  it("TP-20 descarta las cookies que el cliente borra (valor vacío o maxAge 0)", () => {
    expect(
      toPlaywrightCookies(
        [
          { name: "a", value: "" },
          { name: "b", value: "x", options: { maxAge: 0 } },
          { name: "c", value: "y" },
        ],
        "localhost",
        NOW,
      ).map((cookie) => cookie.name),
    ).toEqual(["c"]);
  });
});
