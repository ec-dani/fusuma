// Acceso al repositorio git y a las carpetas de cambio.
import { existsSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve, isAbsolute } from 'node:path';
import { HarnessError, run, toPosix } from './util.ts';
import { DIR_RE, branchToId } from './model.ts';

export interface ChangeRef {
  id: string;
  slug: string;
  dirName: string;
  dir: string;
  rel: string;
}

export interface DiffEntry {
  status: string;
  path: string;
  oldPath?: string;
}

export class Repo {
  root: string;
  private branchCache: string | null = null;

  constructor(root: string) {
    this.root = root;
  }

  /** Raíz del repositorio (o del worktree) que contiene `cwd`. */
  static fromCwd(cwd: string): Repo {
    const r = run('git', ['rev-parse', '--show-toplevel'], { cwd });
    if (r.status !== 0) throw new HarnessError(`No es un repositorio git (${cwd}): ${r.stderr.trim()}`, 'HR-08');
    return new Repo(resolve(r.stdout.trim()));
  }

  git(args: readonly string[], input?: string): string {
    const r = run('git', args, { cwd: this.root, input });
    if (r.status !== 0) throw new HarnessError(`git ${args.join(' ')} falló: ${r.stderr.trim()}`);
    return r.stdout;
  }

  tryGit(args: readonly string[]): string | null {
    const r = run('git', args, { cwd: this.root });
    return r.status === 0 ? r.stdout : null;
  }

  abs(rel: string): string {
    return join(this.root, rel);
  }

  /** Ruta relativa con `/`, o null si queda fuera del repositorio. */
  relPath(p: string, cwd?: string): string | null {
    const absolute = isAbsolute(p) ? p : resolve(cwd ?? this.root, p);
    const rel = toPosix(relative(this.root, absolute));
    if (rel === '' || rel.startsWith('../') || rel === '..' || isAbsolute(rel)) return rel === '' ? '' : null;
    return rel;
  }

  /** Rama actual. `HARNESS_BRANCH` la fija en CI (checkout en HEAD separado). */
  branch(): string {
    if (this.branchCache !== null) return this.branchCache;
    const forced = process.env.HARNESS_BRANCH;
    if (forced) {
      this.branchCache = forced;
      return forced;
    }
    const out = this.tryGit(['symbolic-ref', '--quiet', '--short', 'HEAD']);
    this.branchCache = out ? out.trim() : 'HEAD';
    return this.branchCache;
  }

  changesDir(): string {
    return this.abs('changes');
  }

  listChanges(): ChangeRef[] {
    const dir = this.changesDir();
    if (!existsSync(dir)) return [];
    const out: ChangeRef[] = [];
    for (const name of readdirSync(dir).sort()) {
      const m = DIR_RE.exec(name);
      if (!m) continue;
      const full = join(dir, name);
      if (!statSync(full).isDirectory()) continue;
      out.push({ id: m[1] as string, slug: m[2] as string, dirName: name, dir: full, rel: `changes/${name}` });
    }
    return out;
  }

  findChange(id: string): ChangeRef | null {
    const matches = this.listChanges().filter((c) => c.id === id);
    if (matches.length > 1) throw new HarnessError(`Hay ${matches.length} carpetas para ${id} en changes/. Debe haber una.`, 'HC-01');
    return matches[0] ?? null;
  }

  /** Id del cambio de la rama actual, o null si la rama no es de un cambio. */
  activeId(): string | null {
    return branchToId(this.branch());
  }

  activeChange(): ChangeRef | null {
    const id = this.activeId();
    return id ? this.findChange(id) : null;
  }

  refExists(ref: string): boolean {
    return this.tryGit(['rev-parse', '--verify', '--quiet', `${ref}^{commit}`]) !== null;
  }

  /** Referencia base para los diffs: la indicada, `origin/main` o `main`. */
  baseRef(explicit?: string): string | null {
    if (explicit) {
      if (!this.refExists(explicit)) throw new HarnessError(`La referencia base «${explicit}» no existe. En CI hace falta fetch-depth: 0.`);
      return explicit;
    }
    for (const ref of ['origin/main', 'main']) if (this.refExists(ref)) return ref;
    return null;
  }

  mergeBase(base: string): string | null {
    const out = this.tryGit(['merge-base', base, 'HEAD']);
    return out ? out.trim() : null;
  }

  headShort(): string {
    return this.tryGit(['rev-parse', '--short', 'HEAD'])?.trim() ?? 'sin-commit';
  }

  head(): string | null {
    return this.tryGit(['rev-parse', 'HEAD'])?.trim() ?? null;
  }

  /** Líneas de `git status --porcelain` (incluye no versionados), opcionalmente limitadas a rutas. */
  status(paths?: readonly string[]): string[] {
    const args = ['status', '--porcelain', '--untracked-files=all'];
    if (paths && paths.length) args.push('--', ...paths);
    return this.git(args)
      .split('\n')
      .filter((l) => l.trim() !== '');
  }

  isClean(paths?: readonly string[]): boolean {
    return this.status(paths).length === 0;
  }

  parseNameStatus(out: string): DiffEntry[] {
    const entries: DiffEntry[] = [];
    for (const line of out.split('\n')) {
      if (!line.trim()) continue;
      const parts = line.split('\t');
      const status = (parts[0] as string).trim();
      if (status.startsWith('R') || status.startsWith('C')) {
        entries.push({ status: status[0] as string, oldPath: parts[1] as string, path: parts[2] as string });
      } else {
        entries.push({ status: status[0] as string, path: parts[1] as string });
      }
    }
    return entries;
  }

  /** Ficheros cambiados respecto a la base (commits de la rama y árbol de trabajo). */
  diffNames(base: string, opts: { staged?: boolean; workingTree?: boolean } = {}): DiffEntry[] {
    if (opts.staged) return this.parseNameStatus(this.git(['diff', '--cached', '--name-status', '-M', '--no-color']));
    const mb = this.mergeBase(base) ?? base;
    const args = opts.workingTree === false ? ['diff', '--name-status', '-M', '--no-color', mb, 'HEAD'] : ['diff', '--name-status', '-M', '--no-color', mb];
    return this.parseNameStatus(this.git(args));
  }

  /** Líneas añadidas por fichero, respecto a la base o en el índice. */
  addedLines(base: string, opts: { staged?: boolean } = {}): Map<string, string[]> {
    const args = opts.staged ? ['diff', '--cached', '-U0', '--no-color', '--no-ext-diff'] : ['diff', '-U0', '--no-color', '--no-ext-diff', this.mergeBase(base) ?? base];
    const out = this.git(args);
    const map = new Map<string, string[]>();
    let file: string | null = null;
    for (const line of out.split('\n')) {
      if (line.startsWith('+++ ')) {
        const p = line.slice(4).trim();
        file = p === '/dev/null' ? null : p.replace(/^b\//, '');
        if (file && !map.has(file)) map.set(file, []);
      } else if (file && line.startsWith('+') && !line.startsWith('+++')) {
        map.get(file)?.push(line.slice(1));
      }
    }
    return map;
  }

  /** Contenido de un fichero en una revisión, o null si no existe. */
  show(rev: string, path: string): string | null {
    const out = this.tryGit(['show', `${rev}:${path}`]);
    return out;
  }

  userName(): string {
    return this.tryGit(['config', 'user.name'])?.trim() ?? '';
  }
}
