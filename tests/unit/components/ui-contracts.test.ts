import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// Contratos de la interfaz rediseñada (CHG-016, TP-26, TP-15): sin HTML crudo, sin fuentes
// remotas y con los tokens de diseño definidos para el modo claro y el oscuro.
const ROOT = process.cwd();

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sources(path);
    return /\.(ts|tsx)$/.test(name) ? [path] : [];
  });
}

const read = (path: string) => readFileSync(join(ROOT, path), "utf8");

const TOKENS = [
  "app",
  "surface",
  "surface-muted",
  "border",
  "border-strong",
  "fg",
  "fg-muted",
  "fg-subtle",
  "accent",
  "accent-hover",
  "accent-soft",
  "accent-fg",
  "status-new",
  "status-in-progress",
  "status-waiting",
  "status-resolved",
  "warning",
  "warning-soft",
  "danger",
  "danger-soft",
  "success",
  "success-soft",
];

describe("contratos de la interfaz", () => {
  it("TP-26 ningún componente ni página usa dangerouslySetInnerHTML", () => {
    const files = [
      ...sources(join(ROOT, "src/components")),
      ...sources(join(ROOT, "src/app")),
    ];
    expect(files.length).toBeGreaterThan(10);
    for (const file of files) {
      const code = readFileSync(file, "utf8").replace(/\/\/.*$/gm, "");
      expect(code, file).not.toContain("dangerouslySetInnerHTML");
    }
  });

  it("TP-26 el título de la pestaña lleva la marca Nomadia Travel", () => {
    const layout = read("src/app/layout.tsx");
    expect(layout).toContain('title: "Nomadia Travel · Mesa de soporte"');
    expect(layout).not.toContain("Fusuma");
  });

  it("TP-15 el layout raíz no carga fuentes remotas", () => {
    expect(read("src/app/layout.tsx")).not.toContain("next/font");
    const css = read("src/app/globals.css");
    expect(css).not.toMatch(/@import\s+url\(/);
    expect(css).not.toMatch(/fonts\.(googleapis|gstatic)/);
    expect(css).toMatch(/font-family:[^;]*system-ui/);
  });

  it("TP-26 globals.css define los tokens de diseño en @theme y los redefine en modo oscuro", () => {
    const css = read("src/app/globals.css");
    const theme = /@theme inline\s*\{([\s\S]*?)\}/.exec(css)?.[1] ?? "";
    for (const token of TOKENS)
      expect(theme, token).toMatch(
        new RegExp(`--color-${token}:\\s*var\\(--${token}\\)`),
      );

    const dark =
      /@media \(prefers-color-scheme: dark\)\s*\{\s*:root\s*\{([\s\S]*?)\}/.exec(
        css,
      )?.[1] ?? "";
    for (const token of TOKENS)
      expect(dark, `oscuro ${token}`).toMatch(new RegExp(`--${token}:`));
  });
});
