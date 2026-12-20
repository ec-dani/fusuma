// Ciclo TDD registrado por el CLI (docs/HARNESS_SPEC.md §3.3.6 y §6.1).
import { join, isAbsolute, relative } from 'node:path';
import { mkdtempSync, rmSync, existsSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { HarnessError, readText, readTextIfExists, writeText, runShell, cell, truncate, matchesAny, toPosix } from './util.ts';
import { firstTable } from './md.ts';
import { loadPlan, readTemplate, sensitiveTaskFiles, type PlanTask } from './artifacts.ts';
import { loadState, saveState, currentTask, type State } from './state.ts';
import { approvalValidity } from './approval.ts';
import type { Repo, ChangeRef } from './repo.ts';

export type Step = 'RED' | 'GREEN' | 'REFACTOR' | 'CHECK';

export interface TddRow {
  n: number;
  at: string;
  task: string;
  step: Step;
  command: string;
  output: string;
  tests: string;
  commit: string;
}

export function tddLogPath(change: ChangeRef): string {
  return join(change.dir, '06-tdd-log.md');
}

export function parseTddLog(text: string): TddRow[] {
  const table = firstTable(text);
  if (!table) throw new HarnessError('06-tdd-log.md: falta la tabla del registro.', 'HC-19');
  const rows: TddRow[] = [];
  table.rows.forEach((r, i) => {
    const [n = '', at = '', task = '', step = '', command = '', output = '', tests = '', commit = ''] = r;
    if (Number(n) !== i + 1) throw new HarnessError(`06-tdd-log.md: la fila ${i + 1} tiene el número «${n}»; el registro solo crece y no se reordena.`, 'HC-19');
    if (!['RED', 'GREEN', 'REFACTOR', 'CHECK'].includes(step)) throw new HarnessError(`06-tdd-log.md: paso «${step}» no válido en la fila ${n}.`, 'HC-19');
    if (!/^P\d+$/.test(task)) throw new HarnessError(`06-tdd-log.md: tarea «${task}» no válida en la fila ${n}.`, 'HC-19');
    rows.push({ n: i + 1, at, task, step: step as Step, command, output, tests, commit });
  });
  return rows;
}

export function readTddLog(change: ChangeRef): TddRow[] {
  const text = readTextIfExists(tddLogPath(change));
  return text === null ? [] : parseTddLog(text);
}

function appendRow(repo: Repo, change: ChangeRef, row: Omit<TddRow, 'n'>): TddRow {
  const p = tddLogPath(change);
  let text = existsSync(p) ? readText(p) : readTemplate(repo, '06-tdd-log.md');
  const rows = parseTddLog(text);
  const full: TddRow = { ...row, n: rows.length + 1 };
  const line = `| ${full.n} | ${full.at} | ${full.task} | ${full.step} | \`${full.command.replace(/`/g, "'")}\` | ${cell(full.output)} | ${cell(full.tests || '—')} | ${full.commit} |`;
  text = `${text.replace(/\n+$/, '')}\n${line}\n`;
  writeText(p, text);
  return full;
}

// ---------------------------------------------------------------- ejecución de pruebas

export type Runner = 'vitest' | 'playwright' | 'unknown';

export function detectRunner(command: string, repo: Repo): Runner {
  const direct = runnerIn(command);
  if (direct !== 'unknown') return direct;
  const m = /\bnpm\s+(?:run(?:-script)?\s+([\w:.-]+)|(test|t))\b/.exec(command);
  if (m) {
    const script = m[1] ?? 'test';
    const pkg = readTextIfExists(repo.abs('package.json'));
    if (pkg) {
      try {
        const scripts = (JSON.parse(pkg) as { scripts?: Record<string, string> }).scripts ?? {};
        return runnerIn(scripts[script] ?? '');
      } catch {
        return 'unknown';
      }
    }
  }
  return 'unknown';
}

function runnerIn(text: string): Runner {
  if (/\bvitest\b/.test(text)) return 'vitest';
  if (/\bplaywright\s+test\b/.test(text)) return 'playwright';
  return 'unknown';
}

export interface TestCase {
  name: string;
  file: string;
  status: 'passed' | 'failed' | 'skipped';
}

export interface Outcome {
  status: number;
  runner: Runner;
  report: boolean;
  cases: TestCase[];
  /** Ficheros de prueba que fallan sin casos (error al importar o al compilar). */
  failedFiles: string[];
  output: string;
  durationMs: number;
}

function withArgs(command: string, extra: string): string {
  const npmish = /\bnpm\s+(run|test|t)\b/.test(command);
  if (npmish && !/(^|\s)--(\s|$)/.test(command)) return `${command} -- ${extra}`;
  return `${command} ${extra}`;
}

export function runTests(repo: Repo, command: string): Outcome {
  const runner = detectRunner(command, repo);
  const dir = mkdtempSync(join(tmpdir(), 'harness-tdd-'));
  const reportFile = join(dir, 'report.json');
  let cmd = command;
  const env: NodeJS.ProcessEnv = { ...process.env, CI: process.env.CI ?? '1', FORCE_COLOR: '0' };
  if (runner === 'vitest') cmd = withArgs(command, `--reporter=json --outputFile="${reportFile}"`);
  if (runner === 'playwright') {
    cmd = withArgs(command, '--reporter=json');
    env.PLAYWRIGHT_JSON_OUTPUT_FILE = reportFile;
    env.PLAYWRIGHT_JSON_OUTPUT_NAME = reportFile;
  }
  const r = runShell(cmd, repo.root, env);
  let cases: TestCase[] = [];
  let failedFiles: string[] = [];
  let report = false;
  try {
    if (existsSync(reportFile)) {
      const json: unknown = JSON.parse(readFileSync(reportFile, 'utf8'));
      const parsed = runner === 'vitest' ? parseVitest(json, repo.root) : parsePlaywright(json, repo.root);
      cases = parsed.cases;
      failedFiles = parsed.failedFiles;
      report = true;
    }
  } catch {
    report = false;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  return { status: r.status, runner, report, cases, failedFiles, output: `${r.stdout}\n${r.stderr}`, durationMs: r.durationMs };
}

function relFile(root: string, f: string): string {
  if (!f) return '';
  return toPosix(isAbsolute(f) ? relative(root, f) : f);
}

interface VitestJson {
  testResults?: Array<{ name?: string; status?: string; message?: string; assertionResults?: Array<{ fullName?: string; title?: string; status?: string; ancestorTitles?: string[] }> }>;
}

export function parseVitest(json: unknown, root: string): { cases: TestCase[]; failedFiles: string[] } {
  const cases: TestCase[] = [];
  const failedFiles: string[] = [];
  for (const file of (json as VitestJson).testResults ?? []) {
    const f = relFile(root, file.name ?? '');
    const results = file.assertionResults ?? [];
    if (results.length === 0 && file.status === 'failed') failedFiles.push(f);
    for (const a of results) {
      const name = a.fullName ?? [...(a.ancestorTitles ?? []), a.title ?? ''].join(' ');
      const status = a.status === 'passed' ? 'passed' : a.status === 'failed' ? 'failed' : 'skipped';
      cases.push({ name, file: f, status });
    }
  }
  return { cases, failedFiles };
}

interface PwSuite {
  title?: string;
  file?: string;
  specs?: Array<{ title?: string; file?: string; ok?: boolean; tests?: Array<{ status?: string }> }>;
  suites?: PwSuite[];
}

export function parsePlaywright(json: unknown, root: string): { cases: TestCase[]; failedFiles: string[] } {
  const cases: TestCase[] = [];
  const walk = (s: PwSuite, titles: string[]): void => {
    const t = s.title && !/\.(spec|test)\.[jt]sx?$/.test(s.title) ? [...titles, s.title] : titles;
    for (const spec of s.specs ?? []) {
      const statuses = (spec.tests ?? []).map((x) => x.status);
      const status: TestCase['status'] = statuses.length > 0 && statuses.every((x) => x === 'skipped') ? 'skipped' : spec.ok ? 'passed' : 'failed';
      cases.push({ name: [...t, spec.title ?? ''].join(' '), file: relFile(root, spec.file ?? s.file ?? ''), status });
    }
    for (const child of s.suites ?? []) walk(child, t);
  };
  for (const s of (json as { suites?: PwSuite[] }).suites ?? []) walk(s, []);
  const errors = (json as { errors?: unknown[] }).errors ?? [];
  return { cases, failedFiles: errors.length > 0 && cases.length === 0 ? ['(error global de Playwright)'] : [] };
}

const NO_TESTS = /no test files found|no tests found|0 tests? (?:passed|ran)|ran 0 tests|test files\s+0\b/i;

/** Pruebas de la tarea: ficheros del plan o títulos que empiezan por sus ids. */
export function relatedTo(task: PlanTask): (c: { name: string; file: string }) => boolean {
  const testGlobs = task.files.filter((f) => /(^|\/)tests\/|\.(test|spec)\.[cm]?[jt]sx?$/.test(f));
  const ids = task.tests;
  if (testGlobs.length === 0 && ids.length === 0) return () => true;
  return (c) => (c.file !== '' && matchesAny(c.file, testGlobs)) || ids.some((id) => new RegExp(`(^|\\s)${id}\\b`).test(c.name));
}

export interface Evaluation {
  ok: boolean;
  summary: string;
  tests: string;
  why: string;
}

export function evaluate(step: Step, o: Outcome, task: PlanTask): Evaluation {
  const rel = relatedTo(task);
  const relCases = o.cases.filter(rel);
  const relFailedFiles = o.failedFiles.filter((f) => rel({ name: '', file: f }) || f.startsWith('('));
  const failed = relCases.filter((c) => c.status === 'failed');
  const passed = relCases.filter((c) => c.status === 'passed');
  const allFailed = o.cases.filter((c) => c.status === 'failed').length;
  const allPassed = o.cases.filter((c) => c.status === 'passed').length;
  const summary = o.report
    ? `exit ${o.status} · ${allFailed} fallan, ${allPassed} pasan${o.failedFiles.length ? `, ${o.failedFiles.length} ficheros con error` : ''} (${o.runner})`
    : `exit ${o.status} · sin informe (${o.runner})`;
  const names = (cs: TestCase[]): string => truncate(cs.map((c) => c.name).slice(0, 3).join('; '), 160);
  const noTests = o.report ? o.cases.length === 0 && o.failedFiles.length === 0 : NO_TESTS.test(o.output);
  if (step === 'RED') {
    if (o.status === 0) return { ok: false, summary, tests: '', why: 'el comando pasa: un RED necesita una prueba que falle antes de escribir el código.' };
    if (noTests) return { ok: false, summary, tests: '', why: 'el comando no encuentra pruebas; eso no cuenta como RED.' };
    if (o.runner !== 'unknown') {
      if (!o.report) return { ok: false, summary, tests: '', why: `${o.runner} no generó informe: el fallo es de ejecución o configuración, no de una prueba.` };
      if (failed.length === 0 && relFailedFiles.length === 0) return { ok: false, summary, tests: '', why: 'fallan pruebas, pero ninguna de la tarea (sus «Ficheros» de prueba o sus ids en el título).' };
      return { ok: true, summary, tests: failed.length ? names(failed) : relFailedFiles.join(', '), why: '' };
    }
    return { ok: true, summary, tests: 'ejecutor no reconocido: RED por código de salida', why: '' };
  }
  // GREEN, REFACTOR y CHECK de tareas con pruebas
  if (o.status !== 0) return { ok: false, summary, tests: names(failed), why: 'el comando falla.' };
  if (noTests) return { ok: false, summary, tests: '', why: 'el comando no ejecuta ninguna prueba.' };
  if (o.runner !== 'unknown') {
    if (!o.report) return { ok: false, summary, tests: '', why: `${o.runner} no generó informe.` };
    if (passed.length === 0) return { ok: false, summary, tests: '', why: 'no pasa ninguna prueba de la tarea.' };
    if (failed.length > 0) return { ok: false, summary, tests: names(failed), why: 'hay pruebas de la tarea en fallo.' };
    return { ok: true, summary, tests: names(passed), why: '' };
  }
  return { ok: true, summary, tests: 'ejecutor no reconocido: verde por código de salida', why: '' };
}

// ---------------------------------------------------------------- comandos task y tdd

function planTask(change: ChangeRef, taskId: string): PlanTask {
  const plan = loadPlan(change.dir, loadState(change.dir).fm.level);
  const t = plan.tasks.find((x) => x.id === taskId);
  if (!t) throw new HarnessError(`${taskId} no está en 04-plan.md.`, 'HC-05');
  return t;
}

function requireImplementation(repo: Repo, change: ChangeRef, state: State): void {
  if (state.fm.phase !== 'implementation') throw new HarnessError(`${change.id} está en «${state.fm.phase}»; las tareas se trabajan en implementation.`, 'HC-01');
  const v = approvalValidity(repo, change);
  if (!v.valid) throw new HarnessError(`La aprobación no es válida: ${v.reasons.join('; ')}.`, 'HC-06');
}

function commitMark(repo: Repo): string {
  return `${repo.headShort()}${repo.isClean() ? '' : '+'}`;
}

/**
 * Sincroniza las tareas de state.md con el plan vigente (§6): añade las nuevas, quita las pendientes que ya no están y
 * falla si falta una iniciada o hecha. `security_review` solo sube a `required`, nunca baja.
 */
export function syncTasksWithPlan(state: State, plan: { tasks: readonly PlanTask[] }): void {
  const planIds = new Set(plan.tasks.map((t) => t.id));
  const missing = state.tasks.filter((t) => !planIds.has(t.id) && t.status !== 'pending');
  if (missing.length) {
    throw new HarnessError(`El plan ya no incluye ${missing.map((t) => `${t.id} (${t.status})`).join(', ')}, que está iniciada o hecha: no se puede quitar ni renombrar una tarea iniciada (§3.3.4). Restáurala en el plan.`, 'HC-19');
  }
  const prev = new Map(state.tasks.map((t) => [t.id, t]));
  state.tasks = plan.tasks.map((t) => {
    const old = prev.get(t.id);
    return { id: t.id, title: t.title, status: old?.status ?? 'pending', last: old?.last ?? '' };
  });
  if (sensitiveTaskFiles(plan.tasks as PlanTask[]).length) state.fm.security_review = 'required';
}

export function taskStart(repo: Repo, change: ChangeRef, taskId: string, now: string): string {
  const state = loadState(change.dir);
  requireImplementation(repo, change, state);
  syncTasksWithPlan(state, loadPlan(change.dir, state.fm.level));
  const t = planTask(change, taskId);
  const row = state.tasks.find((x) => x.id === taskId);
  if (!row) throw new HarnessError(`${taskId} no está en la tabla de tareas de state.md.`, 'HC-19');
  const cur = currentTask(state);
  if (cur && cur.id !== taskId) throw new HarnessError(`${cur.id} sigue en curso (${cur.status}). Ciérrala con \`task done\` antes de empezar otra.`, 'HC-19');
  if (row.status !== 'pending') throw new HarnessError(`${taskId} está en «${row.status}», no en pending.`, 'HC-19');
  const pendingDeps = t.dependsOn.filter((d) => state.tasks.find((x) => x.id === d)?.status !== 'done');
  if (pendingDeps.length) throw new HarnessError(`${taskId} depende de ${pendingDeps.join(', ')}, que no están en done.`, 'HC-05');
  row.status = 'in-progress';
  state.fm.current_task = taskId;
  saveState(change.dir, state, now);
  return t.tdd
    ? `${taskId} en curso. TDD obligatorio: escribe la prueba en tests/ y ejecuta \`tdd red ${change.id} ${taskId}\`. El código de producción se desbloquea tras el RED.`
    : `${taskId} en curso (TDD no aplica: ${t.tddReason}). Al terminar, \`task done ${change.id} ${taskId}\` ejecuta su comando y la cierra.`;
}

export function tddStep(repo: Repo, change: ChangeRef, taskId: string, step: 'RED' | 'GREEN' | 'REFACTOR', now: string): { ok: boolean; message: string } {
  const state = loadState(change.dir);
  requireImplementation(repo, change, state);
  const t = planTask(change, taskId);
  if (!t.tdd) throw new HarnessError(`${taskId} tiene «TDD: no aplica»; ciérrala con \`task done\`.`, 'HC-08');
  const row = state.tasks.find((x) => x.id === taskId);
  if (!row || state.fm.current_task !== taskId) throw new HarnessError(`${taskId} no es la tarea en curso. Empiézala con \`task start ${change.id} ${taskId}\`.`, 'HC-19');
  const allowedFrom: Record<string, string[]> = { RED: ['in-progress', 'green'], GREEN: ['red'], REFACTOR: ['green'] };
  if (!(allowedFrom[step] ?? []).includes(row.status)) {
    const hint = step === 'GREEN' ? 'Un GREEN necesita un RED previo.' : step === 'REFACTOR' ? 'REFACTOR se hace con la tarea en verde.' : '';
    throw new HarnessError(`${step} no se admite con ${taskId} en «${row.status}». ${hint}`.trim(), 'HC-08');
  }
  const outcome = runTests(repo, t.command);
  const ev = evaluate(step === 'RED' ? 'RED' : 'GREEN', outcome, t);
  let ok = ev.ok;
  let why = ev.why;
  let summary = ev.summary;
  if (ok && step === 'REFACTOR') {
    const extra = extraGates(repo);
    const failed = extra.filter((g) => g.status !== 0);
    if (failed.length) {
      ok = false;
      why = `fallan ${failed.map((g) => g.name).join(' y ')} tras refactorizar.`;
    }
    if (extra.length) summary += ` · ${extra.map((g) => `${g.name} ${g.status === 0 ? 'ok' : 'falla'}`).join(', ')}`;
  }
  if (!ok) return { ok: false, message: `${step} no registrado para ${taskId}: ${why}\n${summary}\n${tail(outcome.output)}` };
  const logged = appendRow(repo, change, { at: now, task: taskId, step, command: t.command, output: summary, tests: ev.tests, commit: commitMark(repo) });
  row.status = step === 'RED' ? 'red' : 'green';
  row.last = `#${logged.n} ${step}`;
  saveState(change.dir, state, now);
  const next = step === 'RED' ? `Ya puedes escribir el código mínimo y ejecutar \`tdd green ${change.id} ${taskId}\`.` : step === 'GREEN' ? `Refactoriza y ejecuta \`tdd refactor ${change.id} ${taskId}\`, o \`task done\` si no hace falta.` : `Siguiente caso con \`tdd red\` o cierra con \`task done ${change.id} ${taskId}\`.`;
  return { ok: true, message: `${step} registrado (#${logged.n}) para ${taskId}: ${summary}. ${next}` };
}

function extraGates(repo: Repo): Array<{ name: string; status: number }> {
  const pkg = readTextIfExists(repo.abs('package.json'));
  if (!pkg) return [];
  let scripts: Record<string, string> = {};
  try {
    scripts = (JSON.parse(pkg) as { scripts?: Record<string, string> }).scripts ?? {};
  } catch {
    return [];
  }
  const out: Array<{ name: string; status: number }> = [];
  for (const name of ['typecheck', 'lint']) {
    if (!scripts[name]) continue;
    out.push({ name, status: runShell(`npm run ${name}`, repo.root).status });
  }
  return out;
}

export function taskDone(repo: Repo, change: ChangeRef, taskId: string, now: string): { ok: boolean; message: string } {
  const state = loadState(change.dir);
  requireImplementation(repo, change, state);
  const t = planTask(change, taskId);
  const row = state.tasks.find((x) => x.id === taskId);
  if (!row || state.fm.current_task !== taskId) throw new HarnessError(`${taskId} no es la tarea en curso.`, 'HC-19');
  if (t.tdd) {
    if (row.status !== 'green') throw new HarnessError(`${taskId} está en «${row.status}». Con TDD obligatorio, se cierra en verde (tras RED y GREEN registrados).`, 'HC-08');
  } else if (row.status !== 'in-progress' && row.status !== 'green') {
    throw new HarnessError(`${taskId} está en «${row.status}».`, 'HC-19');
  }
  let ev: Evaluation;
  let out = '';
  if (t.tdd) {
    const o = runTests(repo, t.command);
    ev = evaluate('CHECK', o, t);
    out = o.output;
  } else {
    const r = runShell(t.command, repo.root);
    ev = { ok: r.status === 0, summary: `exit ${r.status}`, tests: '', why: r.status === 0 ? '' : 'el comando falla.' };
    out = `${r.stdout}\n${r.stderr}`;
  }
  if (!ev.ok) return { ok: false, message: `${taskId} no se cierra: ${ev.why}\n${ev.summary}\n${tail(out)}` };
  const logged = appendRow(repo, change, { at: now, task: taskId, step: 'CHECK', command: t.command, output: ev.summary, tests: ev.tests, commit: commitMark(repo) });
  row.status = 'done';
  row.last = `#${logged.n} CHECK`;
  state.fm.current_task = '';
  saveState(change.dir, state, now);
  const pending = state.tasks.filter((x) => x.status !== 'done').map((x) => x.id);
  return { ok: true, message: `${taskId} hecha (#${logged.n}). ${pending.length ? `Pendientes: ${pending.join(', ')}.` : 'Todas las tareas están hechas: `advance` a verification.'}` };
}

function tail(output: string): string {
  const lines = output.trim().split('\n');
  return lines.slice(-25).join('\n');
}
