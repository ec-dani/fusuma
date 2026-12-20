// `status` y contexto de sesión (HR-20): rama, cambio, fase, tarea, bloqueos y siguiente acción.
import { truncate } from './util.ts';
import { NEXT_ACTION, atLeast, type Phase } from './model.ts';
import { loadState, currentTask, type State } from './state.ts';
import { approvalValidity } from './approval.ts';
import type { Repo, ChangeRef } from './repo.ts';

export interface StatusInfo {
  branch: string;
  change: string | null;
  title: string | null;
  type: string | null;
  level: string | null;
  phase: Phase | null;
  blocked: string | null;
  currentTask: string | null;
  tasks: Array<{ id: string; status: string }>;
  approval: 'válida' | 'no válida' | 'no aplica';
  approvalReasons: string[];
  next: string;
  notes: string[];
  open: Array<{ id: string; phase: string; branch: string }>;
  error: string | null;
}

export function collectStatus(repo: Repo, id?: string): StatusInfo {
  const branch = repo.branch();
  const info: StatusInfo = {
    branch,
    change: null,
    title: null,
    type: null,
    level: null,
    phase: null,
    blocked: null,
    currentTask: null,
    tasks: [],
    approval: 'no aplica',
    approvalReasons: [],
    next: '',
    notes: [],
    open: [],
    error: null,
  };
  for (const c of repo.listChanges()) {
    try {
      const s = loadState(c.dir);
      if (!['done', 'cancelled'].includes(s.fm.phase ?? '')) info.open.push({ id: c.id, phase: s.fm.phase ?? '', branch: s.fm.branch ?? '' });
    } catch {
      info.open.push({ id: c.id, phase: '¿state.md ilegible?', branch: '' });
    }
  }
  const targetId = id ?? repo.activeId();
  if (!targetId) {
    info.next = `Rama sin cambio. Para trabajar: \`node scripts/harness/cli.ts new <id> <slug> --type <tipo>\` (skill dev-flow) o \`git switch <rama del cambio>\`. En main no se escribe nada.`;
    return info;
  }
  info.change = targetId;
  let change: ChangeRef | null = null;
  try {
    change = repo.findChange(targetId);
  } catch (e) {
    info.error = (e as Error).message;
    return info;
  }
  if (!change) {
    info.error = `No existe la carpeta de ${targetId} en changes/ de esta rama o worktree.`;
    info.next = 'Crea el cambio con `new` o cámbiate a su rama.';
    return info;
  }
  let state: State;
  try {
    state = loadState(change.dir);
  } catch (e) {
    info.error = (e as Error).message;
    info.next = 'Revisa state.md con `node scripts/harness/cli.ts check`; no lo edites a mano.';
    return info;
  }
  const phase = state.fm.phase as Phase;
  info.title = state.fm.title ?? '';
  info.type = state.fm.type ?? '';
  info.level = state.fm.level ?? null;
  info.phase = phase;
  info.blocked = state.fm.blocked === 'true' ? state.fm.blocked_reason || 'sí' : null;
  const cur = currentTask(state);
  info.currentTask = cur ? `${cur.id} (${cur.status})` : null;
  info.tasks = state.tasks.map((t) => ({ id: t.id, status: t.status }));
  if (atLeast(phase, 'implementation') && phase !== 'done') {
    const v = approvalValidity(repo, change);
    info.approval = v.valid ? 'válida' : 'no válida';
    info.approvalReasons = v.reasons;
  }
  info.notes = state.log.slice(-3);
  let next = NEXT_ACTION[phase].replace(/<id>/g, change.id);
  if (phase === 'implementation') {
    const pending = state.tasks.find((t) => t.status === 'pending');
    if (cur) next = cur.status === 'in-progress' ? `Tarea ${cur.id}: prueba en tests/ y \`tdd red ${change.id} ${cur.id}\` (o \`task done\` si no lleva TDD).` : cur.status === 'red' ? `Tarea ${cur.id}: código mínimo y \`tdd green ${change.id} ${cur.id}\`.` : `Tarea ${cur.id}: \`tdd refactor\` o \`task done ${change.id} ${cur.id}\`.`;
    else if (pending) next = `\`task start ${change.id} ${pending.id}\`.`;
    else next = `Todas las tareas hechas: \`advance ${change.id}\` a verification.`;
    if (info.approval === 'no válida') next = `La aprobación no es válida (${info.approvalReasons.join('; ')}). No escribas código: si cambiaron los criterios, \`reopen --to specification\`, nueva solicitud y APRUEBO de Dani.`;
  }
  info.next = next;
  return info;
}

export function renderStatus(s: StatusInfo, brief: boolean): string {
  const lines: string[] = [];
  lines.push(`[harness] Rama \`${s.branch}\`${s.change ? ` · cambio ${s.change}${s.title ? ` «${s.title}»` : ''}${s.type ? ` (${s.type})` : ''}` : ' · sin cambio activo'}`);
  if (s.error) lines.push(`Error: ${s.error}`);
  if (s.phase) {
    lines.push(`Fase: ${s.phase}${s.level ? ` · nivel ${s.level === 'light' ? 'ligero' : 'completo'}` : ''}${s.currentTask ? ` · tarea en curso: ${s.currentTask}` : ''}${s.approval !== 'no aplica' ? ` · aprobación: ${s.approval}` : ''}`);
    if (s.blocked) lines.push(`BLOQUEADO: ${s.blocked}`);
    if (s.tasks.length) lines.push(`Tareas: ${s.tasks.map((t) => `${t.id} ${t.status}`).join(', ')}`);
  }
  lines.push(`Siguiente acción: ${s.next}`);
  if (s.notes.length) lines.push('Últimas notas:', ...s.notes.map((n) => `- ${truncate(n, 220)}`));
  const others = s.open.filter((o) => o.id !== s.change);
  if (others.length) lines.push(`Otros cambios abiertos: ${others.map((o) => `${o.id} (${o.phase})`).join(', ')}`);
  if (brief) {
    lines.push('Reglas: sin especificación y plan aprobados por Dani no hay código; solo Dani aprueba con `APRUEBO <id>`; TDD registrado con el CLI; el estado vive en changes/. Detalle: skill dev-flow.');
    return truncate(lines.join('\n'), 2000);
  }
  return lines.join('\n');
}
