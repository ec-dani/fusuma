import { describe, expect, it } from "vitest";
import nextConfig from "../../../next.config";

// Cabeceras de SECURITY_SPEC §7 (SEC-12). Valores exactos de CA-1 de T1-07.
const EXPECTED = [
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  {
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  {
    key: "Permissions-Policy",
    value:
      "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()",
  },
];

async function resolveHeaders() {
  expect(nextConfig.headers).toBeTypeOf("function");
  return nextConfig.headers!();
}

describe("TP-03 next.config.ts: cabeceras de seguridad", () => {
  it("TP-03 CA-1 una sola entrada para todas las rutas con las cuatro cabeceras exactas", async () => {
    const entries = await resolveHeaders();

    expect(entries).toHaveLength(1);
    expect(entries[0]?.source).toBe("/:path*");
    expect(entries[0]?.headers).toEqual(EXPECTED);
  });

  it("TP-03 CA-1 la entrada no usa condiciones que excluyan rutas", async () => {
    const [entry] = await resolveHeaders();

    expect(entry).not.toHaveProperty("has");
    expect(entry).not.toHaveProperty("missing");
  });

  it("TP-03 CA-3 la CSP es solo frame-ancestors 'none'", async () => {
    const [entry] = await resolveHeaders();
    const csp = entry?.headers.find(
      (header) => header.key === "Content-Security-Policy",
    );

    expect(csp?.value).toBe("frame-ancestors 'none'");
    expect(csp?.value).not.toMatch(/default-src|script-src|style-src/);
  });

  it("TP-03 CA-1 cada cabecera aparece una sola vez", async () => {
    const [entry] = await resolveHeaders();
    const keys = entry?.headers.map((header) => header.key) ?? [];

    expect(new Set(keys).size).toBe(keys.length);
    expect(keys).toHaveLength(4);
  });
});
