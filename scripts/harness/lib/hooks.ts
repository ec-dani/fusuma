// Hooks de Claude Code (docs/HARNESS_SPEC.md §7): SessionStart, UserPromptSubmit, PreToolUse y Stop.
import { existsSync } from 'node:fs';
import { dirname, isAbsolute, resolve } from 'node:path';
import { HarnessError, nowIso, readTextIfExists } from './util.ts';
import { Repo, type ChangeRef } from './repo.ts';
import { branchToId, type Phase, atLeast } from './model.ts';
import { loadState, currentTask } from './state.ts';
import { loadPlan, extractGatesBlock, GATES_START, GATES_END } from './artifacts.ts';
import { approvalValidity, approve, reject, APPROVE_RE, REJECT_RE } from './approval.ts';
import { classify, decideWrite, type WriteContext } from './zones.ts';
import { guardBash, guardMcp, type GuardContext } from './bashguard.ts';
import { collectStatus, renderStatus } from './status.ts';
import { runChecks, hasErrors, formatFindings } from './checks.ts';
import { writeIndex } from './indexgen.ts';
import { parseBlock } from './verify.ts';

export interface HookInput {
  hook_event_name?: string;
  cwd?: string;
  session_id?: string;
  transcript_path?: string;
  source?: string;
  prompt?: string;
  tool_name?: string;
  tool_input?: Record<string, unknown>;
  stop_hook_active?: boolean;
}

export type HookOutput = Record<string, unknown> | null;

function projectDir(input: HookInput): string {
  return input.cwd && existsSync(input.cwd) ? input.cwd : (process.env.CLAUDE_PROJECT_DIR ?? process.cwd());
}

/** Contexto de escritura del cambio activo; nunca lanza (el error va en `error`). */
export function buildWriteContext(repo: Repo): WriteContext {
  let branch = 'desconocida';
  const ctx: WriteContext = {
    branch,
    activeId: null,
    phase: null,
    type: null,
    approvalValid: false,
    approvalReasons: [],
    taskId: null,
    taskStatus: null,
    taskTdd: null,
    error: null,
  };
  try {
    branch = repo.branch();
    ctx.branch = branch;
    ctx.activeId = branchToId(branch);
    if (!ctx.activeId) return ctx;
    const change = repo.findChange(ctx.activeId);
    if (!change) return ctx;
    const state = loadState(change.dir);
    ctx.phase = state.fm.phase as Phase;
    ctx.type = state.fm.type ?? null;
    ctx.level = state.fm.level ?? null;
    if (atLeast(ctx.phase, 'implementation')) {
      const v = approvalValidity(repo, change);
      ctx.approvalValid = v.valid;
      ctx.approvalReasons = v.reasons;
    }
    const cur = currentTask(state);
    if (cur) {
      ctx.taskId = cur.id;
      ctx.taskStatus = cur.status;
      const t = loadPlan(change.dir, state.fm.level).tasks.find((x) => x.id === cur.id);
      ctx.taskTdd = t ? t.tdd : true;
    }
  } catch (e) {
    ctx.error = (e as Error).message;
  }
  return ctx;
}

function nearestExistingDir(p: string): string {
  let d = dirname(p);
  while (!existsSync(d)) {
    const up = dirname(d);
    if (up === d) break;
    d = up;
  }
  return d;
}

function deny(reason: string): HookOutput {
  return { hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: reason } };
}

function isHarnessRepo(repo: Repo): boolean {
  return existsSync(repo.abs('scripts/harness/cli.ts')) || existsSync(repo.abs('.claude/skills/dev-flow/SKILL.md'));
}

// ---------------------------------------------------------------- PreToolUse: escrituras (HR-22)

export function preToolUseWrite(input: HookInput): HookOutput {
  const ti = input.tool_input ?? {};
  const raw = (ti.file_path ?? ti.notebook_path ?? ti.path) as string | undefined;
  const cwd = projectDir(input);
  if (!raw || typeof raw !== 'string') return null;
  const abs = isAbsolute(raw) ? raw : resolve(cwd, raw);
  let repo: Repo;
  try {
    repo = Repo.fromCwd(nearestExistingDir(abs));
  } catch {
    // Fuera de un repositorio git: no es asunto del harness, salvo que sea el propio proyecto (fallo en cerrado).
    try {
      const project = new Repo(resolve(process.env.CLAUDE_PROJECT_DIR ?? cwd));
      const rel = project.relPath(abs);
      if (rel !== null && rel !== '') {
        const c = classify(rel, null);
        if (c.zone !== 'outside' && c.zone !== 'rest') return deny('Bloqueado por el harness (HR-08): git no responde y no se puede comprobar el estado. Revisa la instalación de git.');
      }
    } catch {
      return null;
    }
    return null;
  }
  if (!isHarnessRepo(repo)) return null;
  const rel = repo.relPath(abs);
  const wctx = buildWriteContext(repo);
  const c = classify(rel, wctx.activeId);
  if (c.zone === 'change-close' && c.file === '07-verification.md') {
    const g = gatesBlockTouched(abs, input.tool_name ?? '', ti);
    if (g) return deny('Bloqueado por el harness (HR-22): el bloque entre <!-- harness:gates:start --> y <!-- harness:gates:end --> solo lo escribe `verify`.');
  }
  const d = decideWrite(c, wctx);
  return d.allow ? null : deny(d.reason);
}

function gatesBlockTouched(abs: string, tool: string, ti: Record<string, unknown>): boolean {
  const current = readTextIfExists(abs);
  const currentBlock = current ? extractGatesBlock(current) : null;
  if (tool === 'Write') {
    const next = typeof ti.content === 'string' ? ti.content : '';
    const nextBlock = extractGatesBlock(next.replace(/\r\n/g, '\n'));
    if (currentBlock === null) return nextBlock !== null && nextBlock.trim() !== '';
    return nextBlock === null || nextBlock.trim() !== currentBlock.trim();
  }
  const edits: Array<{ old_string?: unknown; new_string?: unknown }> = Array.isArray(ti.edits) ? (ti.edits as Array<{ old_string?: unknown; new_string?: unknown }>) : [{ old_string: ti.old_string, new_string: ti.new_string }];
  for (const e of edits) {
    const o = typeof e.old_string === 'string' ? e.old_string : '';
    const n = typeof e.new_string === 'string' ? e.new_string : '';
    if ([GATES_START, GATES_END].some((m) => o.includes(m) || n.includes(m))) return true;
    if (current && currentBlock !== null && o) {
      const s = current.indexOf(GATES_START);
      const end = current.indexOf(GATES_END) + GATES_END.length;
      let idx = current.indexOf(o);
      while (idx >= 0) {
        if (idx < end && idx + o.length > s) return true;
        idx = current.indexOf(o, idx + 1);
      }
    }
  }
  return false;
}

// ---------------------------------------------------------------- PreToolUse: Bash y MCP (HR-23, HR-25)

function guardContext(input: HookInput): GuardContext | null {
  const cwd = projectDir(input);
  const repo = Repo.fromCwd(cwd);
  if (!isHarnessRepo(repo)) return null;
  const write = buildWriteContext(repo);
  return { cwd, root: repo.root, branch: write.branch, rel: (abs) => repo.relPath(abs), write, type: write.type };
}

export function preToolUseBash(input: HookInput): HookOutput {
  const command = (input.tool_input?.command as string | undefined) ?? '';
  if (!command) return null;
  let ctx: GuardContext | null;
  try {
    ctx = guardContext(input);
  } catch (e) {
    // Fuera de git o error: las reglas de texto completo se aplican igual; el resto, permite y avisa.
    ctx = null;
    if (/cli\.ts[\s\S]*\b(approve|reject|hook)\b/.test(command)) return deny('Bloqueado por el harness (HR-04): aprobar, rechazar o invocar hooks del harness solo lo hace Dani.');
    return { systemMessage: `Aviso del harness (HR-23): no se pudo analizar el comando (${(e as Error).message}).` };
  }
  if (!ctx) return null;
  const d = guardBash(command, ctx);
  return d.deny ? deny(d.reason) : null;
}

export function preToolUseMcp(input: HookInput): HookOutput {
  let ctx: GuardContext | null = null;
  try {
    ctx = guardContext(input);
  } catch {
    ctx = null;
  }
  const tool = input.tool_name ?? '';
  if (!ctx) {
    if (/merge_pull_request|push_files|create_or_update_file|delete_file/.test(tool)) return deny('Bloqueado por el harness (HR-25): operación remota de GitHub no permitida sin estado verificable.');
    return null;
  }
  const d = guardMcp(tool, input.tool_input, ctx);
  return d.deny ? deny(d.reason) : null;
}

// ---------------------------------------------------------------- SessionStart (HR-20)

export function sessionStart(input: HookInput): HookOutput {
  try {
    const repo = Repo.fromCwd(projectDir(input));
    if (!isHarnessRepo(repo)) return null;
    const text = renderStatus(collectStatus(repo), true);
    return { hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: text } };
  } catch (e) {
    return { systemMessage: `Aviso del harness: no se pudo leer el estado (${(e as Error).message}). Ejecuta \`node scripts/harness/cli.ts status\`.` };
  }
}

// ---------------------------------------------------------------- UserPromptSubmit (HR-21)

function promptContext(text: string, systemMessage?: string): HookOutput {
  const out: Record<string, unknown> = { hookSpecificOutput: { hookEventName: 'UserPromptSubmit', additionalContext: text } };
  if (systemMessage) out.systemMessage = systemMessage;
  return out;
}

/** Sesión no interactiva (`claude -p`, SDK): el canal prompt no acepta aprobaciones desde ahí. */
function nonInteractiveSession(): boolean {
  const ep = process.env.CLAUDE_CODE_ENTRYPOINT ?? '';
  return /^sdk/i.test(ep) || process.env.HARNESS_FORCE_NESTED === '1';
}

export function userPromptSubmit(input: HookInput): HookOutput {
  const prompt = (input.prompt ?? '').trim();
  let repo: Repo;
  try {
    repo = Repo.fromCwd(projectDir(input));
  } catch {
    return null;
  }
  if (!isHarnessRepo(repo)) return null;
  const am = APPROVE_RE.exec(prompt);
  const rm = am ? null : REJECT_RE.exec(prompt);
  if (am || rm) {
    const id = ((am ?? rm) as RegExpExecArray)[1] as string;
    const verb = am ? 'aprobación' : 'rechazo';
    try {
      if (nonInteractiveSession()) throw new HarnessError('la sesión no es interactiva (SDK o `claude -p`); el canal prompt solo vale en una sesión de Dani.', 'HR-04');
      const change: ChangeRef | null = repo.findChange(id);
      if (!change) throw new HarnessError(`no existe la carpeta de ${id} en este worktree; escribe el mensaje en la sesión abierta en la rama de ${id}.`);
      const now = nowIso();
      if (am) {
        approve(repo, change, { channel: 'prompt', now });
        writeIndex(repo);
        return promptContext(
          `[harness] Dani aprobó ${id} por el canal prompt (05-approval.md escrito; fase implementation). Antes de tocar ningún otro fichero, confirma en git solo changes/${change.dirName}/05-approval.md, state.md y changes/INDEX.md con «chore(<ámbito>): aprobación registrada [${id}]» (HC-07). Después sigue el plan aprobado: \`task start ${id} P1\`.`,
          `✓ ${id} aprobado (canal prompt).`,
        );
      }
      const reason = (rm as RegExpExecArray)[2] as string;
      const st = reject(repo, change, { channel: 'prompt', now, reason });
      writeIndex(repo);
      return promptContext(
        `[harness] Dani rechazó ${id}: «${reason}». La fase vuelve a ${st.fm.phase}. Aplica el motivo, vuelve a solicitar con \`advance\` y presenta de nuevo el resumen.`,
        `✓ Rechazo de ${id} registrado; vuelve a ${st.fm.phase}.`,
      );
    } catch (e) {
      const msg = (e as Error).message;
      return promptContext(
        `[harness] El mensaje de Dani intentaba registrar la ${verb} de ${id}, pero el CLI la rechazó: ${msg} No hay ${verb} registrada; no actúes como si la hubiera.`,
        `✗ No se registró la ${verb} de ${id}: ${msg}`,
      );
    }
  }
  if (/^\s*(apruebo|aprobado|rechazo)\b/i.test(prompt) && prompt.length < 80) {
    return promptContext(
      '[harness] Este mensaje NO es una aprobación ni un rechazo válidos: el formato exacto es `APRUEBO <id>` o `RECHAZO <id>: <motivo>` (en mayúsculas y con el id). Recuérdaselo a Dani y no avances.',
      'El harness solo reconoce «APRUEBO <id>» o «RECHAZO <id>: <motivo>».',
    );
  }
  try {
    const s = collectStatus(repo);
    if (!s.change) return null;
    return promptContext(`[harness] ${s.change} en ${s.phase ?? '¿?'}${s.currentTask ? ` · tarea ${s.currentTask}` : ''}${s.blocked ? ` · BLOQUEADO: ${s.blocked}` : ''}. Siguiente: ${s.next}`);
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------- Stop (HR-24)

export function stop(input: HookInput): HookOutput {
  if (input.stop_hook_active) return null;
  try {
    const repo = Repo.fromCwd(projectDir(input));
    if (!isHarnessRepo(repo)) return null;
    const change = repo.activeChange();
    if (!change) return null;
    const state = loadState(change.dir);
    const phase = state.fm.phase as Phase;
    if (phase !== 'implementation' && phase !== 'verification') return null;
    const problems: string[] = [];
    const findings = runChecks(repo, change, { mode: 'stop' });
    if (hasErrors(findings)) problems.push(formatFindings(findings.filter((f) => f.level === 'error')));
    const dirty = repo.status().map((l) => l.slice(3).replace(/^"|"$/g, ''));
    if (phase === 'implementation') {
      const cur = currentTask(state);
      const tdd = cur ? (loadPlan(change.dir, state.fm.level).tasks.find((t) => t.id === cur.id)?.tdd ?? true) : true;
      const prod = dirty.filter((p) => classify(p, change.id).zone === 'production');
      if (prod.length && (!cur || (tdd && cur.status === 'in-progress'))) {
        problems.push(`Hay código de producción modificado (${prod.slice(0, 3).join(', ')}) sin tarea en curso con RED registrado (HR-06). Registra el RED o deshaz el cambio.`);
      }
    }
    if (phase === 'verification') {
      const ver = readTextIfExists(`${change.dir}/07-verification.md`);
      let block = null;
      try {
        block = ver ? parseBlock(ver) : null;
      } catch {
        block = null;
      }
      const code = dirty.filter((p) => ['production', 'tests', 'config', 'harness'].includes(classify(p, change.id).zone));
      if (!block) problems.push(`No hay gates registrados: ejecuta \`node scripts/harness/cli.ts verify ${change.id}\` antes de cerrar la verificación.`);
      else if (code.length) problems.push(`Hay código modificado después de la última verificación (${code.slice(0, 3).join(', ')}). Confirma y vuelve a ejecutar \`verify\`, o vuelve con \`back\`.`);
    }
    if (problems.length === 0) return null;
    return { decision: 'block', reason: `Harness (HR-24), ${change.id} en ${phase}:\n${problems.join('\n')}` };
  } catch {
    return null;
  }
}

export function dispatch(event: string, input: HookInput): HookOutput {
  switch (event) {
    case 'session-start':
      return sessionStart(input);
    case 'user-prompt-submit':
      return userPromptSubmit(input);
    case 'pre-tool-use': {
      const tool = input.tool_name ?? '';
      if (/^(Write|Edit|MultiEdit|NotebookEdit)$/.test(tool)) return preToolUseWrite(input);
      if (/^(Bash|PowerShell)$/.test(tool)) return preToolUseBash(input);
      if (tool.startsWith('mcp__')) return preToolUseMcp(input);
      return null;
    }
    case 'stop':
      return stop(input);
    default:
      throw new HarnessError(`Evento de hook desconocido: ${event}. Usa session-start, user-prompt-submit, pre-tool-use o stop.`);
  }
}
