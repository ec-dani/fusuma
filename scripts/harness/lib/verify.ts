// Gates de `verify` y bloque generado de 07-verification.md (docs/HARNESS_SPEC.md §3.3.7 y §6.2).
import { join } from 'node:path';
import { existsSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { HarnessError, readText, readTextIfExists, writeText, run, runShell, matchesAny } from './util.ts';
import { firstTable } from './md.ts';
import { extractGatesBlock, replaceGatesBlock, readTemplate, instantiate } from './artifacts.ts';
import { loadState } from './state.ts';
import { selectHarnessTests, selectDbTests, readFileIfFile } from './harnesstests.ts';
import type { Repo, ChangeRef } from './repo.ts';

export type GateResult = 'ok' | 'falla' | 'no disponible' | 'no aplica';

export interface GateSpec {
  gate: string;
  command: string;
  applies: boolean;
  available: boolean;
  /** Pruebas del harness que este gate omite en local y ejecuta la CI (§6.3). */
  omitted?: string[];
}

export interface GateRun {
  gate: string;
  command: string;
  result: GateResult;
  seconds: number;
}

const DB_GLOBS = ['supabase/**', 'src/server/**', 'scripts/**', 'tests/db/**'];
/** El harness no puede afectar a la base de datos: no activa el gate `db` (§6.2). */
const DB_EXCLUDED = ['scripts/harness/**'];
const E2E_GLOBS = ['src/app/**', 'src/components/**', 'src/proxy.ts', 'src/server/actions/**', 'tests/e2e/**'];

function scripts(repo: Repo): Record<string, string> {
  const pkg = readTextIfExists(repo.abs('package.json'));
  if (!pkg) return {};
  try {
    return (JSON.parse(pkg) as { scripts?: Record<string, string> }).scripts ?? {};
  } catch {
    return {};
  }
}

/** Gate `harness-tests` (§6.3): solo depende de los ficheros cambiados y, si se pide, de `full`. */
function harnessTestsGate(repo: Repo, changedFiles: readonly string[], full: boolean): GateSpec {
  const dir = 'scripts/harness/test';
  const testFiles = existsSync(repo.abs(dir)) ? readdirSync(repo.abs(dir)).filter((n) => n.endsWith('.test.ts')).map((n) => `${dir}/${n}`) : [];
  const sel = selectHarnessTests(changedFiles, testFiles, (p) => readFileIfFile(repo.abs(p)), full);
  const applies = sel.run.length > 0;
  return { gate: 'harness-tests', command: applies ? `node --test ${sel.run.join(' ')}` : 'node --test (sin pruebas afectadas)', applies, available: true, omitted: sel.omitted };
}

/** Ficheros `*.test.ts` bajo `dir`, con rutas relativas a la raíz del repositorio y con `/`. */
function listTests(repo: Repo, dir: string): string[] {
  if (!existsSync(repo.abs(dir))) return [];
  const out: string[] = [];
  for (const name of readdirSync(repo.abs(dir)).sort()) {
    const rel = `${dir}/${name}`;
    if (statSync(repo.abs(rel)).isDirectory()) out.push(...listTests(repo, rel));
    else if (name.endsWith('.test.ts')) out.push(rel);
  }
  return out;
}

/** Gate `db` (§6.2): en local solo las pruebas DB relacionadas con la rama; la suite completa es del job `db` de la CI. */
function dbGate(repo: Repo, changedFiles: readonly string[], available: boolean, fullDb: boolean): GateSpec {
  const triggered = changedFiles.some((f) => matchesAny(f, DB_GLOBS) && !matchesAny(f, DB_EXCLUDED));
  const sel = selectDbTests(changedFiles, listTests(repo, 'tests/db'), (p) => readFileIfFile(repo.abs(p)), fullDb);
  const applies = triggered && (fullDb || sel.run.length > 0);
  const command = !applies ? 'npm run test:db (sin pruebas relacionadas)' : sel.omitted.length === 0 ? 'npm run test:db' : `npm run test:db -- ${sel.run.join(' ')}`;
  return { gate: 'db', command, applies, available, omitted: applies ? sel.omitted : listTests(repo, 'tests/db') };
}

/** Gates de §6.2 con su aplicabilidad para la rama. */
export function gateSpecs(repo: Repo, change: ChangeRef, changedFiles: readonly string[], opts: { full?: boolean; fullDb?: boolean } = {}): GateSpec[] {
  const s = scripts(repo);
  const has = (name: string): boolean => typeof s[name] === 'string';
  const touches = (globs: readonly string[]): boolean => changedFiles.some((f) => matchesAny(f, globs));
  return [
    { gate: 'typecheck', command: 'npm run typecheck', applies: true, available: has('typecheck') },
    { gate: 'lint', command: 'npm run lint', applies: true, available: has('lint') },
    { gate: 'format', command: 'npm run format:check', applies: true, available: has('format:check') },
    { gate: 'unit', command: 'npm run test:unit', applies: true, available: has('test:unit') },
    dbGate(repo, changedFiles, has('test:db'), opts.fullDb === true),
    { gate: 'e2e', command: 'npm run test:e2e', applies: touches(E2E_GLOBS), available: has('test:e2e') },
    { gate: 'build', command: 'npm run build', applies: true, available: has('build') },
    { gate: 'audit', command: 'npm audit --audit-level=high', applies: true, available: existsSync(repo.abs('package-lock.json')) },
    harnessTestsGate(repo, changedFiles, opts.full === true),
    { gate: 'harness', command: `node scripts/harness/cli.ts check --change ${change.id}`, applies: true, available: true },
  ];
}

const CLI_PATH = fileURLToPath(new URL('../cli.ts', import.meta.url));

export function runGates(repo: Repo, change: ChangeRef, specs: readonly GateSpec[]): GateRun[] {
  const out: GateRun[] = [];
  for (const g of specs) {
    if (!g.applies) {
      out.push({ gate: g.gate, command: g.command, result: 'no aplica', seconds: 0 });
      continue;
    }
    if (!g.available) {
      out.push({ gate: g.gate, command: g.command, result: 'no disponible', seconds: 0 });
      continue;
    }
    const r = g.gate === 'harness' ? run(process.execPath, [CLI_PATH, 'check', '--change', change.id], { cwd: repo.root }) : runShell(g.command, repo.root);
    out.push({ gate: g.gate, command: g.command, result: r.status === 0 ? 'ok' : 'falla', seconds: Math.round(r.durationMs / 100) / 10 });
  }
  return out;
}

export function renderBlock(runs: readonly GateRun[], commit: string, clean: boolean, at: string): string {
  return [
    '| Gate | Comando | Resultado | Duración (s) |',
    '| --- | --- | --- | --- |',
    ...runs.map((r) => `| ${r.gate} | \`${r.command}\` | ${r.result} | ${r.seconds} |`),
    '',
    `Commit verificado: \`${commit}\` · Árbol limpio: ${clean ? 'sí' : 'no'} · Fecha (UTC): ${at}`,
  ].join('\n');
}

export interface ParsedBlock {
  runs: GateRun[];
  commit: string;
  clean: boolean;
  at: string;
}

export function parseBlock(text: string): ParsedBlock | null {
  const block = extractGatesBlock(text);
  if (block === null || block.trim() === '') return null;
  const table = firstTable(block);
  const meta = /Commit verificado:\s*`([0-9a-f]{7,40})`\s*·\s*Árbol limpio:\s*(sí|no)\s*·\s*Fecha \(UTC\):\s*(\S+)/.exec(block);
  if (!table || !meta) throw new HarnessError('07-verification.md: el bloque generado no tiene el formato del CLI. Vuelve a ejecutar `verify`.', 'HC-19');
  const runs = table.rows.map((r) => ({
    gate: r[0] ?? '',
    command: (r[1] ?? '').replace(/`/g, ''),
    result: (r[2] ?? '') as GateResult,
    seconds: Number(r[3] ?? 0),
  }));
  for (const r of runs) if (!['ok', 'falla', 'no disponible', 'no aplica'].includes(r.result)) throw new HarnessError(`07-verification.md: resultado «${r.result}» no válido en el gate ${r.gate}.`, 'HC-19');
  return { runs, commit: meta[1] as string, clean: meta[2] === 'sí', at: meta[3] as string };
}

/** Árbol limpio fuera de changes/ (verify escribe en la carpeta del cambio). */
export function cleanOutsideChanges(repo: Repo): boolean {
  return repo.status().every((l) => /^.. "?changes\//.test(l));
}

export function verify(repo: Repo, change: ChangeRef, base: string | null, now: string, opts: { full?: boolean; fullDb?: boolean } = {}): { ok: boolean; message: string } {
  const state = loadState(change.dir);
  if (state.fm.phase !== 'verification') throw new HarnessError(`${change.id} está en «${state.fm.phase}»; \`verify\` se ejecuta en verification.`, 'HC-09');
  const clean = cleanOutsideChanges(repo);
  const commit = repo.head();
  if (!commit) throw new HarnessError('El repositorio no tiene commits.', 'HC-09');
  const changed = base ? repo.diffNames(base).map((d) => d.path) : [];
  const specs = gateSpecs(repo, change, changed, opts);
  const runs = runGates(repo, change, specs);
  const p = join(change.dir, '07-verification.md');
  const text = existsSync(p) ? readText(p) : instantiate(readTemplate(repo, '07-verification.md'), change.id, state.fm.title ?? '');
  writeText(p, replaceGatesBlock(text, renderBlock(runs, commit.slice(0, 12), clean, now)));
  const failed = runs.filter((r) => r.result === 'falla');
  const lines = runs.map((r) => `  ${r.result === 'ok' ? '✓' : r.result === 'falla' ? '✗' : '·'} ${r.gate}: ${r.result}`);
  const omitted = specs.find((g) => g.gate === 'harness-tests')?.omitted ?? [];
  if (omitted.length) lines.push(`  · pruebas del harness omitidas en local (las ejecuta la CI): ${omitted.join(', ')}`);
  const dbOmitted = specs.find((g) => g.gate === 'db')?.omitted ?? [];
  if (dbOmitted.length) lines.push(`  · pruebas de base de datos omitidas en local (las ejecuta el job \`db\` de la CI): ${dbOmitted.join(', ')}`);
  const ok = failed.length === 0 && clean;
  const tailMsg = !clean
    ? 'El árbol no estaba limpio fuera de changes/: confirma los cambios en git y vuelve a ejecutar `verify` (HC-09).'
    : failed.length
      ? `Fallan ${failed.map((f) => f.gate).join(', ')}: \`back ${change.id}\`, corrige con TDD y vuelve a verificar.`
      : 'Todos los gates aplicables en verde. Confirma 07-verification.md en git y completa sus secciones.';
  return { ok, message: [`verify ${change.id} sobre ${commit.slice(0, 12)}:`, ...lines, tailMsg].join('\n') };
}
