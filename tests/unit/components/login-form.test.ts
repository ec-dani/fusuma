import { readdirSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { LOGIN_ERROR_MESSAGE } from "@/domain/auth";

// Formulario de inicio de sesión (T6-02, RF-27, RNF-11, SEC-14): la vista es pura y se prueba por
// su marcado; el envoltorio de cliente solo une `useActionState` con `signIn` (DD-5).
beforeEach(() => {
  vi.resetModules();
  vi.doMock("@/server/actions/auth", () => ({ signIn: vi.fn() }));
});

afterEach(() => {
  vi.doUnmock("@/server/actions/auth");
});

async function render(
  props: { error?: string | null; pending?: boolean } = {},
): Promise<string> {
  const { LoginFormView } = await import("@/components/login-form");
  return renderToStaticMarkup(
    createElement(LoginFormView, {
      error: props.error ?? null,
      pending: props.pending ?? false,
      formAction: () => {},
    }),
  );
}

describe("LoginFormView", () => {
  it("AT-30 el formulario tiene correo y contraseña con label asociado, tipo y autocomplete correctos, y botón Entrar de tipo submit dentro del form", async () => {
    const html = await render();

    expect(html).toMatch(/<form[\s\S]*<\/form>/);
    expect(html).toMatch(/<label[^>]*for="email"[^>]*>[^<]*Correo/i);
    expect(html).toMatch(/<label[^>]*for="password"[^>]*>[^<]*Contraseña/i);
    expect(html).toMatch(/<input[^>]*id="email"/);
    expect(html).toMatch(/<input[^>]*name="email"/);
    expect(html).toMatch(/<input[^>]*type="email"/);
    expect(html).toMatch(/<input[^>]*autocomplete="username"/i);
    expect(html).toMatch(/<input[^>]*id="password"/);
    expect(html).toMatch(/<input[^>]*name="password"/);
    expect(html).toMatch(/<input[^>]*type="password"/);
    expect(html).toMatch(/<input[^>]*autocomplete="current-password"/i);
    expect(html).toMatch(/<button[^>]*type="submit"[^>]*>Entrar<\/button>/);
    expect(html.indexOf("<button")).toBeLessThan(html.indexOf("</form>"));
  });

  it("AT-30 el formulario no tiene enlace ni texto de registro", async () => {
    for (const html of [await render(), await render({ error: "x" })]) {
      expect(html).not.toMatch(/<a[\s>]/);
      expect(html).not.toMatch(/regist|crear (una )?cuenta|sign ?-?up|olvid/i);
    }
  });

  it("AT-30 no existe ninguna ruta de registro en src/app", () => {
    const names: string[] = [];
    const walk = (dir: string) => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        if (!entry.isDirectory()) continue;
        names.push(entry.name);
        walk(join(dir, entry.name));
      }
    };
    walk(join(process.cwd(), "src", "app"));
    for (const name of names) {
      expect(name).not.toMatch(
        /^(register|registro|registrar|signup|sign-up)$/i,
      );
    }
  });

  it("AT-30 el error se muestra con role alert y el texto único de login", async () => {
    const html = await render({ error: LOGIN_ERROR_MESSAGE });
    expect(html).toContain('role="alert"');
    expect(html).toContain(LOGIN_ERROR_MESSAGE);
    expect(await render()).not.toContain('role="alert"');
  });

  it("AT-30 con el envío en curso el botón está deshabilitado", async () => {
    expect(await render({ pending: true })).toMatch(
      /<button[^>]*\sdisabled=""/,
    );
    expect(await render({ pending: false })).not.toMatch(
      /<button[^>]*\sdisabled=""/,
    );
  });
});

describe("LoginFormView rediseñado", () => {
  it("TP-26 los campos tienen altura táctil y Entrar ocupa todo el ancho", async () => {
    const html = await render();
    for (const id of ["email", "password"])
      expect(html).toMatch(
        new RegExp(`<input[^>]*id="${id}"[^>]*class="[^"]*\\bh-11\\b`),
      );
    expect(html).toMatch(
      /<button[^>]*type="submit"[^>]*class="[^"]*\bw-full\b/,
    );
  });

  it("TP-26 con el envío en curso el botón muestra un indicador decorativo y Entrando…", async () => {
    const html = await render({ pending: true });
    expect(html).toMatch(
      /<svg[^>]*aria-hidden="true"[^>]*class="[^"]*animate-spin/,
    );
    expect(html).toContain("Entrando…");
    expect(await render()).not.toContain("animate-spin");
  });
});
