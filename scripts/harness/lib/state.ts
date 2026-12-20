// state.md: lectura, validación y escritura (docs/HARNESS_SPEC.md §3.3.1).
import { join } from 'node:path';
import { existsSync } from 'node:fs';
import { HarnessError, readText, writeText, cell } from './util.ts';
import { parseFrontmatter, serializeFrontmatter, findSection, firstTable } from './md.ts';
import { CHANGE_TYPES, ID_RE, LEVELS, TASK_STATUSES, isPhase, type Phase, type TaskStatus } from './model.ts';

export const STATE_KEYS = [
  'id',
  'title',
  'type',
  'level',
  'source',
  'phase',
  'blocked',
  'blocked_reason',
  'branch',
  'security_review',
  'current_task',
  'request_spec_sha256',
  'request_plan_sha256',
  'request_docs_sha256',
  'requested_at',
  'created_at',
  'updated_at',
] as const;

export interface TaskRow {
  id: string;
  title: string;
  status: TaskStatus;
  last: string;
}

export interface HistoryRow {
  at: string;
  from: string;
  to: string;
  actor: string;
  note: string;
}

export interface State {
  fm: Record<string, string>;
  tasks: TaskRow[];
  history: HistoryRow[];
  log: string[];
}

const ISO_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;
const SHA_RE = /^[0-9a-f]{64}$/;

export function statePath(changeDir: string): string {
  return join(changeDir, 'state.md');
}

export function phaseOf(state: State): Phase {
  return state.fm.phase as Phase;
}

export function parseState(text: string, what = 'state.md'): State {
  const { data, body } = parseFrontmatter(text, what);
  for (const k of STATE_KEYS) if (k !== 'level' && !(k in data)) throw new HarnessError(`${what}: falta el campo «${k}».`, 'HC-01');
  const errs: string[] = [];
  if (!ID_RE.test(data.id ?? '')) errs.push(`id «${data.id}» no es T<f>-<nn> ni CHG-<nnn>`);
  if (!(CHANGE_TYPES as readonly string[]).includes(data.type ?? '')) errs.push(`type «${data.type}» no es ${CHANGE_TYPES.join(', ')}`);
  if ('level' in data && !(LEVELS as readonly string[]).includes(data.level ?? '')) errs.push(`level «${data.level}» no es ${LEVELS.join(' ni ')}`);
  if (!['backlog', 'ad-hoc'].includes(data.source ?? '')) errs.push(`source «${data.source}» no es backlog ni ad-hoc`);
  if (!isPhase(data.phase ?? '')) errs.push(`phase «${data.phase}» no es una fase válida`);
  if (!['true', 'false'].includes(data.blocked ?? '')) errs.push(`blocked debe ser true o false`);
  if (!['required', 'not-required'].includes(data.security_review ?? '')) errs.push(`security_review debe ser required o not-required`);
  for (const k of ['created_at', 'updated_at'] as const) if (!ISO_RE.test(data[k] ?? '')) errs.push(`${k} no es ISO 8601 UTC (AAAA-MM-DDTHH:MM:SSZ)`);
  for (const k of ['request_spec_sha256', 'request_plan_sha256', 'request_docs_sha256'] as const) {
    const v = data[k] ?? '';
    if (v !== '' && !SHA_RE.test(v)) errs.push(`${k} no es un SHA-256`);
  }
  if ((data.requested_at ?? '') !== '' && !ISO_RE.test(data.requested_at ?? '')) errs.push('requested_at no es ISO 8601 UTC');
  if (errs.length) throw new HarnessError(`${what}: ${errs.join('; ')}.`, 'HC-01');

  const tasks: TaskRow[] = [];
  const tSec = findSection(body, 'Tareas');
  if (!tSec) throw new HarnessError(`${what}: falta la sección «## Tareas».`, 'HC-19');
  for (const row of firstTable(tSec.content)?.rows ?? []) {
    const [id, title, status, last] = row;
    if (!id) continue;
    if (!/^P\d+$/.test(id)) throw new HarnessError(`${what}: tarea «${id}» no es P<n>.`, 'HC-19');
    if (!(TASK_STATUSES as readonly string[]).includes(status ?? '')) throw new HarnessError(`${what}: estado «${status}» de ${id} no válido.`, 'HC-19');
    tasks.push({ id, title: title ?? '', status: status as TaskStatus, last: last === '—' ? '' : (last ?? '') });
  }
  const hSec = findSection(body, 'Historial');
  if (!hSec) throw new HarnessError(`${what}: falta la sección «## Historial».`, 'HC-19');
  const history: HistoryRow[] = (firstTable(hSec.content)?.rows ?? []).map((r) => ({
    at: r[0] ?? '',
    from: r[1] ?? '',
    to: r[2] ?? '',
    actor: r[3] ?? '',
    note: r[4] ?? '',
  }));
  const bSec = findSection(body, 'Bitácora');
  if (!bSec) throw new HarnessError(`${what}: falta la sección «## Bitácora».`, 'HC-19');
  const log = bSec.content
    .split('\n')
    .filter((l) => l.startsWith('- '))
    .map((l) => l.slice(2));
  return { fm: data, tasks, history, log };
}

export function serializeState(state: State): string {
  const fm = serializeFrontmatter(state.fm, STATE_KEYS);
  const tasks = state.tasks.map((t) => `| ${t.id} | ${cell(t.title)} | ${t.status} | ${t.last ? cell(t.last) : '—'} |`);
  const hist = state.history.map((h) => `| ${h.at} | ${h.from} | ${h.to} | ${cell(h.actor)} | ${cell(h.note)} |`);
  return [
    fm,
    '# Estado del cambio',
    '',
    '> Fichero del CLI del harness (`docs/HARNESS_SPEC.md` §3.3.1). No se edita a mano.',
    '',
    '## Tareas',
    '',
    '| Tarea | Título | Estado | Último registro TDD |',
    '| --- | --- | --- | --- |',
    ...tasks,
    '',
    '## Historial',
    '',
    '| Fecha (UTC) | De | A | Actor | Nota |',
    '| --- | --- | --- | --- | --- |',
    ...hist,
    '',
    '## Bitácora',
    '',
    'Decisiones tomadas durante el trabajo, siguiente paso y bloqueos, una línea con fecha por entrada (`note`).',
    '',
    ...state.log.map((l) => `- ${l.replace(/\n/g, ' ')}`),
    '',
  ].join('\n');
}

export function loadState(changeDir: string): State {
  const p = statePath(changeDir);
  if (!existsSync(p)) throw new HarnessError(`No existe ${p}.`, 'HC-01');
  return parseState(readText(p), p);
}

export function saveState(changeDir: string, state: State, now: string): void {
  state.fm.updated_at = now;
  writeText(statePath(changeDir), serializeState(state));
}

export function addHistory(state: State, at: string, from: string, to: string, actor: string, note: string): void {
  state.history.push({ at, from, to, actor, note });
}

export function currentTask(state: State): TaskRow | undefined {
  const id = state.fm.current_task;
  return id ? state.tasks.find((t) => t.id === id) : undefined;
}
