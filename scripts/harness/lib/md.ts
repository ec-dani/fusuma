// Parser mínimo de Markdown para los formatos estrictos de docs/HARNESS_SPEC.md §3.3.
import { HarnessError } from './util.ts';

export interface Frontmatter {
  data: Record<string, string>;
  body: string;
}

const FM_KEY = /^([a-z_][a-z0-9_]*):(?:\s(.*))?$/;

/** Frontmatter YAML plano: `clave: valor`, sin anidar ni listas. */
export function parseFrontmatter(text: string, what: string): Frontmatter {
  const lines = text.split('\n');
  if (lines[0] !== '---') throw new HarnessError(`${what}: falta el frontmatter (primera línea «---»).`, 'HC-19');
  const end = lines.indexOf('---', 1);
  if (end < 0) throw new HarnessError(`${what}: el frontmatter no se cierra con «---».`, 'HC-19');
  const data: Record<string, string> = {};
  for (let i = 1; i < end; i++) {
    const line = lines[i] as string;
    if (line.trim() === '' || line.trimStart().startsWith('#')) continue;
    const m = FM_KEY.exec(line);
    if (!m) throw new HarnessError(`${what}: línea ${i + 1} del frontmatter no es «clave: valor» plano: «${line}».`, 'HC-19');
    const key = m[1] as string;
    if (key in data) throw new HarnessError(`${what}: clave repetida en el frontmatter: ${key}.`, 'HC-19');
    data[key] = parseScalar((m[2] ?? '').trim(), what, key);
  }
  return { data, body: lines.slice(end + 1).join('\n') };
}

function parseScalar(raw: string, what: string, key: string): string {
  if (raw.startsWith('"')) {
    try {
      const v: unknown = JSON.parse(raw);
      if (typeof v === 'string') return v;
    } catch {
      // cae al error de abajo
    }
    throw new HarnessError(`${what}: valor entre comillas mal formado en «${key}».`, 'HC-19');
  }
  if (raw.startsWith("'")) {
    if (!raw.endsWith("'") || raw.length < 2) throw new HarnessError(`${what}: valor entre comillas simples mal formado en «${key}».`, 'HC-19');
    return raw.slice(1, -1).replace(/''/g, "'");
  }
  if (raw.startsWith('[') || raw.startsWith('{') || raw.startsWith('|') || raw.startsWith('>')) {
    throw new HarnessError(`${what}: «${key}» debe ser un valor plano (sin listas, objetos ni bloques).`, 'HC-19');
  }
  return raw;
}

const PLAIN_SAFE = /^(?:[A-Za-z0-9_./+@-]+|\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z)$/;

export function formatScalar(value: string): string {
  return PLAIN_SAFE.test(value) ? value : JSON.stringify(value);
}

export function serializeFrontmatter(data: Record<string, string>, order: readonly string[]): string {
  const keys = [...order.filter((k) => k in data), ...Object.keys(data).filter((k) => !order.includes(k))];
  return ['---', ...keys.map((k) => `${k}: ${formatScalar(data[k] ?? '')}`), '---'].join('\n');
}

/** Quita los comentarios HTML (`<!-- … -->`). */
export function stripComments(text: string): string {
  return text.replace(/<!--[\s\S]*?-->/g, '');
}

export interface Section {
  title: string;
  key: string;
  level: number;
  content: string;
  startLine: number;
}

export function normalizeTitle(title: string): string {
  return title
    .replace(/^\d+(?:\.\d+)*\.?\s+/, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

/** Divide por encabezados del nivel indicado, ignorando los que están dentro de bloques de código. */
export function splitSections(body: string, level = 2): Section[] {
  const lines = body.split('\n');
  const sections: Section[] = [];
  let current: Section | null = null;
  let buf: string[] = [];
  let fence: string | null = null;
  const prefix = '#'.repeat(level);
  const headingRe = new RegExp(`^${prefix}\\s+(.+?)\\s*#*\\s*$`);
  const higherRe = level > 1 ? new RegExp(`^#{1,${level - 1}}\\s+`) : null;
  const flush = (): void => {
    if (current) {
      current.content = buf.join('\n');
      sections.push(current);
    }
    buf = [];
  };
  lines.forEach((line, idx) => {
    const fm = /^\s*(`{3,}|~{3,})/.exec(line);
    if (fm) {
      const marker = (fm[1] as string).slice(0, 3);
      if (fence === null) fence = marker;
      else if (marker === fence) fence = null;
      buf.push(line);
      return;
    }
    if (fence === null) {
      const m = headingRe.exec(line);
      if (m && !line.startsWith(`${prefix}#`)) {
        flush();
        const title = (m[1] as string).trim();
        current = { title, key: normalizeTitle(title), level, content: '', startLine: idx + 1 };
        return;
      }
      if (higherRe && higherRe.test(line)) {
        flush();
        current = null;
        return;
      }
    }
    buf.push(line);
  });
  flush();
  return sections;
}

export function findSection(body: string, title: string, level = 2): Section | undefined {
  const key = normalizeTitle(title);
  return splitSections(body, level).find((s) => s.key === key);
}

/** Separa una fila de tabla por barras no escapadas. */
export function splitRow(line: string): string[] {
  const t = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  const cells: string[] = [];
  let cur = '';
  let inCode = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i] as string;
    if (c === '\\' && t[i + 1] === '|') {
      cur += '|';
      i++;
    } else if (c === '`') {
      inCode = !inCode;
      cur += c;
    } else if (c === '|' && !inCode) {
      cells.push(cur.trim());
      cur = '';
    } else {
      cur += c;
    }
  }
  cells.push(cur.trim());
  return cells;
}

export interface Table {
  header: string[];
  rows: string[][];
}

const SEPARATOR = /^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?\s*$/;

/** Primera tabla del texto (o todas con `all`). */
export function parseTables(text: string): Table[] {
  const lines = text.split('\n');
  const tables: Table[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = (lines[i] as string).trim();
    const next = (lines[i + 1] ?? '').trim();
    if (line.startsWith('|') && SEPARATOR.test(next)) {
      const header = splitRow(line);
      const rows: string[][] = [];
      i += 2;
      while (i < lines.length && (lines[i] as string).trim().startsWith('|')) {
        rows.push(splitRow(lines[i] as string));
        i++;
      }
      tables.push({ header, rows });
      continue;
    }
    i++;
  }
  return tables;
}

export function firstTable(text: string): Table | undefined {
  return parseTables(text)[0];
}

/** Contenidos de los spans de código en línea (`…`). */
export function codeSpans(text: string): string[] {
  const out: string[] = [];
  const re = /`([^`\n]+)`/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) out.push(m[1] as string);
  return out;
}
