// Catálogo de identificadores (docs/HARNESS_SPEC.md §3.4) para HC-03 y HC-04.
import { existsSync, readdirSync } from 'node:fs';
import { readTextIfExists } from './util.ts';
import { splitRow } from './md.ts';
import type { Repo } from './repo.ts';

export interface CatalogEntry {
  id: string;
  doc: string;
  /** Segunda columna de la fila que lo define (nivel de AT y TP). */
  second: string;
}

export interface Catalog {
  entries: Map<string, CatalogEntry>;
  /** Prefijo → documento que lo define. */
  sources: Map<string, string>;
  /** Documentos de definición que no existen en el repositorio. */
  missing: Set<string>;
}

const SOURCES: ReadonlyArray<[string[], string]> = [
  [['RF', 'RNF'], 'docs/FUNCTIONAL_REQUIREMENTS.md'],
  [['INV', 'RN'], 'docs/DOMAIN_MODEL.md'],
  [['AD'], 'docs/ARCHITECTURE.md'],
  [['SEC'], 'docs/SECURITY_SPEC.md'],
  [['AT'], 'docs/ACCEPTANCE_TESTS.md'],
  [['TP', 'VER', 'REV'], 'docs/TEST_PLAN.md'],
  [['C', 'DP', 'IC', 'IR'], 'docs/IMPLEMENTATION_PLAN.md'],
  [['T'], 'docs/TASK_BREAKDOWN.md'],
  [['D'], 'analisis/04-decisiones.md'],
  [['R'], 'analisis/05-riesgos.md'],
  [['A'], 'analisis/03-ambiguedades-y-supuestos.md'],
  [['HR', 'HC', 'HD', 'HT', 'HV'], 'docs/HARNESS_SPEC.md'],
];

export function prefixOf(id: string): string {
  if (/^T\d-\d{2}$/.test(id)) return 'T';
  if (/^CHG-\d{3}$/.test(id)) return 'CHG';
  return id.replace(/-\d+$/, '');
}

function idPattern(prefixes: readonly string[]): string {
  const parts = prefixes.map((p) => (p === 'T' ? 'T\\d-\\d{2}' : `${p}-\\d{1,3}`));
  return `(?:${parts.join('|')})`;
}

const cache = new Map<string, Catalog>();

export function buildCatalog(repo: Repo): Catalog {
  const hit = cache.get(repo.root);
  if (hit) return hit;
  const entries = new Map<string, CatalogEntry>();
  const sources = new Map<string, string>();
  const missing = new Set<string>();
  for (const [prefixes, doc] of SOURCES) {
    for (const p of prefixes) sources.set(p, doc);
    const text = readTextIfExists(repo.abs(doc));
    if (text === null) {
      missing.add(doc);
      continue;
    }
    const pat = idPattern(prefixes);
    const cellRe = new RegExp(`^\\**\`?(${pat})\`?\\**$`);
    const headRe = new RegExp(`^#{2,6}\\s+(${pat})(?![\\w-])`);
    const boldRe = new RegExp(`^(?:>\\s*)?\\*\\*(${pat})\\.?\\*\\*`);
    for (const line of text.split('\n')) {
      const t = line.trim();
      let id: string | undefined;
      let second = '';
      if (t.startsWith('|')) {
        const cells = splitRow(t);
        const m = cellRe.exec(cells[0] ?? '');
        if (m) {
          id = m[1];
          second = cells[1] ?? '';
        }
      } else {
        id = headRe.exec(t)?.[1] ?? boldRe.exec(t)?.[1];
      }
      if (id && !entries.has(id)) entries.set(id, { id, doc, second });
    }
  }
  const catalog = { entries, sources, missing };
  cache.set(repo.root, catalog);
  return catalog;
}

export function clearCatalogCache(): void {
  cache.clear();
}

/** Ids de cambio ya usados (carpetas en changes/). */
export function nextChgId(repo: Repo): string {
  const dir = repo.abs('changes');
  let max = 0;
  if (existsSync(dir)) {
    for (const name of readdirSync(dir)) {
      const m = /^CHG-(\d{3})-/.exec(name);
      if (m) max = Math.max(max, Number(m[1]));
    }
  }
  return `CHG-${String(max + 1).padStart(3, '0')}`;
}

/** Niveles de prueba de un AT o TP según su documento (U, DB, E2E…). */
export function catalogLevels(entry: CatalogEntry | undefined): string[] {
  if (!entry) return [];
  return entry.second.match(/\b(U|DB|E2E|EVAL|SMOKE|REV)\b/g) ?? [];
}
