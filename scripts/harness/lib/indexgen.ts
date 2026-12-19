// changes/INDEX.md generado y determinista (docs/HARNESS_SPEC.md §3.1, HT-14).
import { join } from 'node:path';
import { readTextIfExists, writeText, cell } from './util.ts';
import { findSection, splitSections } from './md.ts';
import { loadState, type State } from './state.ts';
import type { Repo } from './repo.ts';

export const INDEX_PATH = 'changes/INDEX.md';

interface Row {
  id: string;
  dir: string;
  state: State | null;
  error: string;
}

function prOf(repo: Repo, dir: string): string {
  const text = readTextIfExists(join(repo.abs(dir), '08-completion.md'));
  if (!text) return '—';
  const sec = findSection(text, 'Pull request');
  const m = sec ? /(https:\/\/github\.com\/[^\s)]+\/pull\/\d+|#\d+)/.exec(sec.content) : null;
  return m ? (m[1] as string) : '—';
}

export function generateIndex(repo: Repo): string {
  const rows: Row[] = repo.listChanges().map((c) => {
    try {
      return { id: c.id, dir: c.rel, state: loadState(c.dir), error: '' };
    } catch (e) {
      return { id: c.id, dir: c.rel, state: null, error: (e as Error).message };
    }
  });
  const open = rows.filter((r) => !r.state || !['done', 'cancelled'].includes(r.state.fm.phase ?? ''));
  const closed = rows.filter((r) => r.state && ['done', 'cancelled'].includes(r.state.fm.phase ?? ''));
  const link = (r: Row): string => `[${r.id}](${r.dir.replace(/^changes\//, '')}/state.md)`;
  const lines: string[] = [
    '# Índice de cambios',
    '',
    '> Generado por `node scripts/harness/cli.ts index` a partir de `changes/*/state.md` y de `docs/TASK_BREAKDOWN.md`. No se edita a mano: el CLI lo regenera en cada cambio de estado. Si choca al integrar `main`, se resuelve regenerándolo.',
    '',
    '## Cambios abiertos',
    '',
  ];
  if (open.length === 0) lines.push('Ninguno.');
  else {
    lines.push('| Cambio | Título | Tipo | Fase | Tarea en curso | Bloqueo | Rama |', '| --- | --- | --- | --- | --- | --- | --- |');
    for (const r of open) {
      if (!r.state) {
        lines.push(`| ${link(r)} | state.md ilegible | — | — | — | ${cell(r.error)} | — |`);
        continue;
      }
      const f = r.state.fm;
      const blocked = f.blocked === 'true' ? cell(f.blocked_reason || 'sí') : '—';
      lines.push(`| ${link(r)} | ${cell(f.title ?? '')} | ${f.type} | ${f.phase} | ${f.current_task || '—'} | ${blocked} | \`${f.branch}\` |`);
    }
  }
  lines.push('', '## Cambios cerrados', '');
  if (closed.length === 0) lines.push('Ninguno.');
  else {
    lines.push('| Cambio | Título | Fase final | PR |', '| --- | --- | --- | --- |');
    for (const r of closed) lines.push(`| ${link(r)} | ${cell(r.state?.fm.title ?? '')} | ${r.state?.fm.phase} | ${prOf(repo, r.dir)} |`);
  }
  lines.push(...backlogProgress(repo, rows));
  return `${lines.join('\n')}\n`;
}

function backlogProgress(repo: Repo, rows: readonly Row[]): string[] {
  const text = readTextIfExists(repo.abs('docs/TASK_BREAKDOWN.md'));
  if (!text) return [];
  const out = ['', '## Progreso del backlog', '', '| Fase | Tareas | Hechas | En curso |', '| --- | --- | --- | --- |'];
  const phases = splitSections(text, 3).filter((s) => /^F\d+\./.test(s.title));
  for (const ph of phases) {
    const tasks = splitSections(ph.content, 4)
      .map((t) => ({ id: /^(T\d-\d{2})\b/.exec(t.title)?.[1], done: /\*\*Estado:\*\*\s*hecha/i.test(t.content) }))
      .filter((t): t is { id: string; done: boolean } => Boolean(t.id));
    const done = tasks.filter((t) => t.done || rows.some((r) => r.id === t.id && r.state?.fm.phase === 'done'));
    const inProgress = tasks.filter((t) => !done.includes(t) && rows.some((r) => r.id === t.id && r.state && !['done', 'cancelled'].includes(r.state.fm.phase ?? '')));
    const doneLabel = done.length ? `${done.length} (${done.map((t) => t.id).join(', ')})` : '0';
    const ipLabel = inProgress.length ? `${inProgress.length} (${inProgress.map((t) => t.id).join(', ')})` : '0';
    out.push(`| ${cell(ph.title)} | ${tasks.length} | ${doneLabel} | ${ipLabel} |`);
  }
  return out;
}

export function writeIndex(repo: Repo): boolean {
  const next = generateIndex(repo);
  const current = readTextIfExists(repo.abs(INDEX_PATH));
  if (current === next) return false;
  writeText(repo.abs(INDEX_PATH), next);
  return true;
}
