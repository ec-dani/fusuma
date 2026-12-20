// Especificadores de `import … from`, `import "…"`, `export … from` e `import(…)`.
const IMPORT_SPECIFIER =
  /(?:\bfrom\s*|\bimport\s*\(?\s*)["']([^"']+)["']/g;

// Devuelve, en orden, los módulos importados que no son relativos a la misma
// carpeta (`./`). En src/domain solo se admiten esos (CA-8 de T3-01).
export function forbiddenImports(source: string): string[] {
  return [...source.matchAll(IMPORT_SPECIFIER)]
    .map((match) => match[1])
    .filter((specifier) => !specifier.startsWith("./"));
}
