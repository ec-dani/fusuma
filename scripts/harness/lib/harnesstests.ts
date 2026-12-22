// Selección de las pruebas del harness que `verify` ejecuta en local (docs/HARNESS_SPEC.md §6.3).
// Función pura: depende solo de los ficheros cambiados, de la lista de pruebas y del lector de texto.
import { matchesAny } from './util.ts';

/** Pruebas ligeras: no lanzan el CLI por caso y corren siempre que la rama toca el harness. */
export const LIGHT_TESTS: readonly string[] = ['units.test.ts', 'suite.test.ts', 'ci-quality.test.ts'];

/** Rutas que activan el gate: el harness y los workflows que sus pruebas leen. */
export const HARNESS_TRIGGERS: readonly string[] = ['scripts/harness/**', '.github/workflows/**'];

export interface HarnessSelection {
  /** Ficheros de prueba que se ejecutan en local, ordenados. */
  run: string[];
  /** Ficheros de prueba existentes que se omiten en local y ejecuta la CI, ordenados. */
  omitted: string[];
}

const IMPORT_RE = /(?:from|import)\s*\(?\s*['"](\.{1,2}\/[^'"]+)['"]/g;

function resolveRelative(from: string, spec: string): string {
  const parts = from.split('/').slice(0, -1);
  for (const seg of spec.split('/')) {
    if (seg === '.' || seg === '') continue;
    if (seg === '..') parts.pop();
    else parts.push(seg);
  }
  return parts.join('/');
}

/** Ficheros que importa `file`, directa o transitivamente, por rutas relativas. */
function dependencies(file: string, readText: (path: string) => string | null): Set<string> {
  const seen = new Set<string>();
  const queue = [file];
  while (queue.length) {
    const current = queue.pop() as string;
    const text = readText(current);
    if (text === null) continue;
    for (const m of text.matchAll(IMPORT_RE)) {
      const dep = resolveRelative(current, m[1] as string);
      if (!seen.has(dep)) {
        seen.add(dep);
        queue.push(dep);
      }
    }
  }
  return seen;
}

export function selectHarnessTests(
  changed: readonly string[],
  testFiles: readonly string[],
  readText: (path: string) => string | null,
  full = false,
): HarnessSelection {
  const existing = [...new Set(testFiles)].filter((p) => readText(p) !== null).sort();
  if (full) return { run: existing, omitted: [] };
  if (!changed.some((p) => matchesAny(p, HARNESS_TRIGGERS))) return { run: [], omitted: [] };
  const changedSet = new Set(changed);
  const run: string[] = [];
  const omitted: string[] = [];
  for (const file of existing) {
    const name = file.split('/').pop() as string;
    const affected = LIGHT_TESTS.includes(name) || changedSet.has(file) || [...dependencies(file, readText)].some((d) => changedSet.has(d));
    (affected ? run : omitted).push(file);
  }
  return { run, omitted };
}
