// Lector de la tabla «Clasificación esperada por correo» de analisis/06-revision-emails.md (§3).
// Lo usa la prueba de pool-expected.json y quien genere el fichero: la referencia no se escribe a mano.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { CategoryCode } from "../../../../src/domain/categories";

const LETTERS: Record<string, CategoryCode> = {
  R: "reservas",
  F: "facturacion",
  I: "incidencias",
  A: "acceso",
};

const SOURCE = "analisis/06-revision-emails.md";

/** Categoría esperada por id de correo, en el orden de la tabla. */
export function readPoolTable(
  root = process.cwd(),
): Record<string, CategoryCode> {
  const text = readFileSync(resolve(root, SOURCE), "utf8");
  const start = text.indexOf("## 3. Clasificación esperada por correo");
  if (start === -1) {
    throw new Error(
      `${SOURCE}: no se encuentra la sección «3. Clasificación esperada por correo»`,
    );
  }
  const end = text.indexOf("\n## 4.", start);
  const section = text.slice(start, end === -1 ? undefined : end);
  const result: Record<string, CategoryCode> = {};
  for (const line of section.split("\n")) {
    const match =
      /^\| (MAIL-\d{3}) \|.*\| ([RFIA]) \| (?:Alta|Media|Baja) \|/.exec(line);
    if (match === null) continue;
    const [, id, letter] = match;
    if (id === undefined || letter === undefined) continue;
    const category = LETTERS[letter];
    if (category === undefined) {
      throw new Error(
        `${SOURCE}: la fila de ${id} tiene una letra desconocida`,
      );
    }
    result[id] = category;
  }
  return result;
}
