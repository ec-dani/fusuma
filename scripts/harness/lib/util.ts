// Utilidades sin dependencias para el CLI del harness (docs/HARNESS_SPEC.md §6).
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync, mkdirSync, renameSync } from 'node:fs';
import { dirname } from 'node:path';

/** Error esperado: se muestra al usuario sin traza. `hc` cita la comprobación o regla. */
export class HarnessError extends Error {
  hc: string | undefined;
  constructor(message: string, hc?: string) {
    super(message);
    this.name = 'HarnessError';
    this.hc = hc;
  }
}

/** UTF-8 sin BOM, fines de línea LF y un único salto final (§3.3.8). */
export function normalizeText(text: string): string {
  let t = text.startsWith('\uFEFF') ? text.slice(1) : text;
  t = t.replace(/\r\n?/g, '\n');
  t = t.replace(/\n+$/, '');
  return `${t}\n`;
}

export function sha256(text: string): string {
  return createHash('sha256').update(text, 'utf8').digest('hex');
}

/** Fecha ISO 8601 UTC sin milisegundos. `HARNESS_NOW` la fija en pruebas. */
export function nowIso(): string {
  const fixed = process.env.HARNESS_NOW;
  if (fixed) return fixed;
  return new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
}

export function readText(path: string): string {
  return normalizeText(readFileSync(path, 'utf8'));
}

export function readTextIfExists(path: string): string | null {
  return existsSync(path) ? readText(path) : null;
}

/** Escritura atómica (fichero temporal y renombrado) con texto normalizado. */
export function writeText(path: string, text: string): void {
  mkdirSync(dirname(path), { recursive: true });
  const tmp = `${path}.harness-tmp-${process.pid}`;
  writeFileSync(tmp, normalizeText(text), 'utf8');
  renameSync(tmp, path);
}

export function toPosix(p: string): string {
  return p.replace(/\\/g, '/');
}

const globCache = new Map<string, RegExp>();

/** Glob a expresión regular: `**`, `*`, `?` y `{a,b}`. Rutas con `/`. */
export function globToRegExp(glob: string): RegExp {
  const cached = globCache.get(glob);
  if (cached) return cached;
  let re = '';
  let i = 0;
  let braceDepth = 0;
  const g = toPosix(glob.trim()).replace(/^\.\//, '');
  while (i < g.length) {
    const c = g[i] as string;
    if (c === '*') {
      if (g[i + 1] === '*') {
        const atSegmentStart = i === 0 || g[i - 1] === '/';
        if (g[i + 2] === '/' && atSegmentStart) {
          re += '(?:[^/]+/)*';
          i += 3;
          continue;
        }
        re += '.*';
        i += 2;
        continue;
      }
      re += '[^/]*';
    } else if (c === '?') {
      re += '[^/]';
    } else if (c === '{') {
      braceDepth++;
      re += '(?:';
    } else if (c === '}' && braceDepth > 0) {
      braceDepth--;
      re += ')';
    } else if (c === ',' && braceDepth > 0) {
      re += '|';
    } else if ('\\^$.|+()[]'.includes(c)) {
      re += `\\${c}`;
    } else {
      re += c;
    }
    i++;
  }
  const out = new RegExp(`^${re}$`);
  globCache.set(glob, out);
  return out;
}

export function matchesGlob(path: string, glob: string): boolean {
  const p = toPosix(path).replace(/^\.\//, '');
  const g = toPosix(glob.trim()).replace(/^\.\//, '');
  if (g.endsWith('/')) return p.startsWith(g);
  return globToRegExp(g).test(p);
}

export function matchesAny(path: string, globs: readonly string[]): boolean {
  return globs.some((g) => matchesGlob(path, g));
}

export interface RunResult {
  status: number;
  stdout: string;
  stderr: string;
  durationMs: number;
}

/** Ejecuta un programa sin shell. */
export function run(cmd: string, args: readonly string[], opts: { cwd: string; input?: string; env?: NodeJS.ProcessEnv } = { cwd: process.cwd() }): RunResult {
  const start = Date.now();
  const r = spawnSync(cmd, args as string[], {
    cwd: opts.cwd,
    input: opts.input,
    env: opts.env ?? process.env,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    windowsHide: true,
  });
  return {
    status: r.status ?? (r.error ? 127 : 1),
    stdout: r.stdout ?? '',
    stderr: r.stderr ?? (r.error ? String(r.error.message) : ''),
    durationMs: Date.now() - start,
  };
}

/** Ejecuta una línea de comando con la shell del sistema (comandos del plan y gates). */
export function runShell(command: string, cwd: string, env?: NodeJS.ProcessEnv): RunResult {
  const start = Date.now();
  const r = spawnSync(command, {
    cwd,
    shell: true,
    env: env ?? process.env,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    windowsHide: true,
  });
  return {
    status: r.status ?? 1,
    stdout: r.stdout ?? '',
    stderr: r.stderr ?? '',
    durationMs: Date.now() - start,
  };
}

export function unique<T>(items: Iterable<T>): T[] {
  return [...new Set(items)];
}

export function truncate(text: string, max: number): string {
  return text.length <= max ? text : `${text.slice(0, Math.max(0, max - 1))}…`;
}

/** Escapa barras verticales para una celda de tabla Markdown. */
export function cell(text: string): string {
  return text.replace(/\|/g, '\\|').replace(/\n/g, ' ');
}
