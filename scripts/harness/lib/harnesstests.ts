// Selección de las pruebas del harness que `verify` ejecuta en local (docs/HARNESS_SPEC.md §6.3).
// Función pura: depende solo de los ficheros cambiados, de la lista de pruebas y del lector de texto.
import { statSync } from 'node:fs';
import { matchesAny, readTextIfExists } from './util.ts';

/** Lector de ficheros para la selección: un directorio (import `@/server/config` → `config/index.ts`) no es un fichero y devuelve `null`. */
export function readFileIfFile(path: string): string | null {
  try {
    return statSync(path).isFile() ? readTextIfExists(path) : null;
  } catch {
    return null;
  }
}

/** Pruebas ligeras: no lanzan el CLI por caso y corren siempre que la rama toca el harness. */
export const LIGHT_TESTS: readonly string[] = ['units.test.ts', 'suite.test.ts', 'ci-quality.test.ts', 'ci-db.test.ts'];

/** Rutas que activan el gate: el harness y los workflows que sus pruebas leen. */
export const HARNESS_TRIGGERS: readonly string[] = ['scripts/harness/**', '.github/workflows/**'];

export interface HarnessSelection {
  /** Ficheros de prueba que se ejecutan en local, ordenados. */
  run: string[];
  /** Ficheros de prueba existentes que se omiten en local y ejecuta la CI, ordenados. */
  omitted: string[];
}

const IMPORT_RE = /(?:from|import)\s*\(?\s*['"](\.{1,2}\/[^'"]+|@\/[^'"]+)['"]/g;

/** Extensiones y ficheros índice que se prueban cuando el import no lleva extensión (`tests/db/**`, alias `@/`). */
const CANDIDATES: readonly string[] = ['', '.ts', '.tsx', '/index.ts', '/index.tsx'];

function resolveRelative(from: string, spec: string): string {
  if (spec.startsWith('@/')) return `src/${spec.slice(2)}`; // único alias de tsconfig.json (`@/*` → `src/*`)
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
  const resolveExisting = (base: string): string => CANDIDATES.map((c) => base + c).find((p) => readText(p) !== null) ?? base;
  const seen = new Set<string>();
  const queue = [file];
  while (queue.length) {
    const current = queue.pop() as string;
    const text = readText(current);
    if (text === null) continue;
    for (const m of text.matchAll(IMPORT_RE)) {
      const dep = resolveExisting(resolveRelative(current, m[1] as string));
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

/** Rutas que activan la suite completa de base de datos: un fallo ahí puede salir en pruebas ajenas a la tarea. */
export const DB_FULL_TRIGGERS: readonly string[] = [
  'supabase/**',
  'tests/db/harness/**',
  'scripts/seed.ts',
  'scripts/seed/**',
  'vitest.config.ts',
  'package.json',
  'package-lock.json',
  'tsconfig.json',
];

/**
 * Pruebas de base de datos que `verify` ejecuta en local (HARNESS_SPEC §6.2): cierre hacia atrás por imports
 * desde cualquier fichero cambiado, o la suite completa si se toca `DB_FULL_TRIGGERS` o se pide `full`.
 */
export function selectDbTests(
  changed: readonly string[],
  testFiles: readonly string[],
  readText: (path: string) => string | null,
  full = false,
): HarnessSelection {
  const existing = [...new Set(testFiles)].filter((p) => readText(p) !== null).sort();
  if (full || changed.some((p) => matchesAny(p, DB_FULL_TRIGGERS))) return { run: existing, omitted: [] };
  const changedSet = new Set(changed);
  const run: string[] = [];
  const omitted: string[] = [];
  for (const file of existing) {
    const affected = changedSet.has(file) || [...dependencies(file, readText)].some((d) => changedSet.has(d));
    (affected ? run : omitted).push(file);
  }
  return { run, omitted };
}
