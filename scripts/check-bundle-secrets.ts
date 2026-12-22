// AT-36 (T2-14, SEC-08, RNF-05): ningún secreto llega al bundle del cliente. Las funciones son puras sobre
// el disco o sobre texto, para probarlas sin build; el job `bundle` las ejecuta sobre `.next/static`.
// Nunca devuelven ni imprimen el valor de un secreto, solo la ruta y el nombre de la variable.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

export type BundleLeak = { file: string; variable: string };

// Un centinela más corto daría falsos positivos (coincidiría por azar con código ajeno).
const MIN_SENTINEL_LENGTH = 16;
// Solo ficheros de texto: las fuentes y las imágenes no llevan variables de entorno.
const TEXT_EXTENSIONS = new Set([
  ".js",
  ".mjs",
  ".map",
  ".css",
  ".json",
  ".html",
  ".txt",
]);

function textFiles(root: string, current = root): string[] {
  const found: string[] = [];
  for (const entry of readdirSync(current, { withFileTypes: true })) {
    const path = join(current, entry.name);
    if (entry.isDirectory()) {
      found.push(...textFiles(root, path));
    } else if (entry.isFile()) {
      const dot = entry.name.lastIndexOf(".");
      const extension = dot < 0 ? "" : entry.name.slice(dot).toLowerCase();
      if (TEXT_EXTENSIONS.has(extension)) found.push(path);
    }
  }
  return found;
}

// Cada valor se busca tal cual y escapado como JSON (un `.map` o un `.json` lo escapan).
function needles(value: string): string[] {
  return [value, JSON.stringify(value).slice(1, -1)];
}

export function findBundleLeaks(
  directory: string,
  sentinels: Record<string, string | undefined>,
): BundleLeak[] {
  if (!existsSync(directory) || !statSync(directory).isDirectory()) {
    throw new Error(`El directorio del bundle no existe: ${directory}`);
  }
  const active = Object.entries(sentinels).flatMap(([variable, value]) =>
    value !== undefined && value.length >= MIN_SENTINEL_LENGTH
      ? [{ variable, searched: needles(value) }]
      : [],
  );
  const leaks: BundleLeak[] = [];
  for (const path of textFiles(directory)) {
    const content = readFileSync(path, "utf8");
    const file = relative(directory, path).split("\\").join("/");
    for (const { variable, searched } of active) {
      if (searched.some((needle) => content.includes(needle))) {
        leaks.push({ file, variable });
      }
    }
  }
  return leaks.sort(
    (a, b) =>
      a.file.localeCompare(b.file) || a.variable.localeCompare(b.variable),
  );
}
