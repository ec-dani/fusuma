#!/usr/bin/env node
// CLI del harness de desarrollo (docs/HARNESS_SPEC.md §6). Node 24 ejecuta este TypeScript sin compilar.
import { existsSync, readFileSync, chmodSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { fileURLToPath } from 'node:url';
import { HarnessError, nowIso, readText, readTextIfExists, writeText, run } from './lib/util.ts';
import { Repo, type ChangeRef } from './lib/repo.ts';
import {
  APPROVED_PHASES,
  CHANGE_TYPES,
  ID_RE,
  NEXT_ACTION,
  PHASE_ARTIFACT,
  SLUG_MAX,
  SLUG_RE,
  branchName,
  branchToId,
  isValidTransition,
  LEVELS,
  defaultLevel,
  levelOf,
  nextPhase,
  startPhase,
  type Level,
  type Phase,
} from './lib/model.ts';
import { loadState, saveState, addHistory, serializeState, statePath, type State } from './lib/state.ts';
import { readTemplate, instantiate, loadPlan, parseSpec, citedIds } from './lib/artifacts.ts';
import { computeHashes, approve, reject, approvalValidity, isLegacyHash } from './lib/approval.ts';
import { runChecks, formatFindings, hasErrors, checkCommitTitle, criticalSecIds, sensitiveTaskFiles, type Finding } from './lib/checks.ts';
import { taskStart, taskDone, tddStep } from './lib/tdd.ts';
import { verify } from './lib/verify.ts';
import { writeIndex } from './lib/indexgen.ts';
import { collectStatus, renderStatus } from './lib/status.ts';
import { dispatch, type HookInput } from './lib/hooks.ts';
import { nextChgId } from './lib/catalog.ts';

const USAGE = `Uso: node scripts/harness/cli.ts <comando> [opciones]

  new <id|CHG> <slug> --type <tipo> [--title "…"] [--worktree <ruta>]
  status [<id>] [--brief] [--json]
  advance <id>                      back <id>   (verification → implementation; completion → verification; done → verification con el PR sin fusionar)
  reopen <id> --to specification|planning --reason "…"
  promote <id>
  block <id> --reason "…"           unblock <id>
  cancel <id> --reason "…"          note <id> "…"
  task start|done <id> <P>          tdd red|green|refactor <id> <P>
  verify <id> [--full-harness] [--full-db]      hash <id>
  approve <id>                      reject <id> --reason "…"     (solo Dani, en terminal)
  check [--change <id>] [--staged] [--ci] [--base <ref>] [--ready]
  check-commit-msg <fichero>        pre-push                      (git hooks)
  index
  hook session-start|user-prompt-submit|pre-tool-use|stop
  install

Especificación: docs/HARNESS_SPEC.md. Proceso: docs/process/DEV_FLOW.md.`;

interface Parsed {
  positional: string[];
  flags: Map<string, string | true>;
}

function parseArgs(argv: readonly string[]): Parsed {
  const positional: string[] = [];
  const flags = new Map<string, string | true>();
  const valued = new Set(['type', 'title', 'worktree', 'to', 'reason', 'change', 'base', 'actor', 'level']);
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i] as string;
    if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      if (eq > 0) flags.set(a.slice(2, eq), a.slice(eq + 1));
      else if (valued.has(a.slice(2))) {
        const v = argv[i + 1];
        if (v === undefined) throw new HarnessError(`Falta el valor de ${a}.`);
        flags.set(a.slice(2), v);
        i++;
      } else flags.set(a.slice(2), true);
    } else positional.push(a);
  }
  return { positional, flags };
}

function flag(p: Parsed, name: string): string | undefined {
  const v = p.flags.get(name);
  return typeof v === 'string' ? v : undefined;
}

function need(value: string | undefined, what: string): string {
  if (!value) throw new HarnessError(`Falta ${what}.\n\n${USAGE}`);
  return value;
}

function actor(repo: Repo): string {
  if (process.env.HARNESS_ACTOR) return process.env.HARNESS_ACTOR;
  return process.stdin.isTTY && process.stdout.isTTY ? repo.userName() || 'persona' : 'Claude';
}

function changeOrThrow(repo: Repo, id: string): ChangeRef {
  if (!ID_RE.test(id)) throw new HarnessError(`«${id}» no es un id de cambio (T<f>-<nn> o CHG-<nnn>).`);
  const c = repo.findChange(id);
  if (!c) throw new HarnessError(`No existe la carpeta de ${id} en changes/ de esta rama o worktree.`);
  return c;
}

function printFindings(findings: readonly Finding[]): void {
  if (findings.length) console.log(formatFindings(findings));
}

function transition(repo: Repo, change: ChangeRef, state: State, to: Phase, who: string, note: string): void {
  const from = state.fm.phase as Phase;
  if (!isValidTransition(from, to)) throw new HarnessError(`Transición no válida: ${from} → ${to} (§3.2).`, 'HC-01');
  const now = nowIso();
  addHistory(state, now, from, to, who, note);
  state.fm.phase = to;
  const artifact = PHASE_ARTIFACT[to];
  if (artifact && artifact !== '06-tdd-log.md' && !existsSync(join(change.dir, artifact))) {
    writeText(join(change.dir, artifact), instantiate(readTemplate(repo, artifact), change.id, state.fm.title ?? ''));
  }
  saveState(change.dir, state, now);
  writeIndex(repo);
}

// ---------------------------------------------------------------- comandos

function cmdNew(repo: Repo, p: Parsed): number {
  let id = need(p.positional[1], 'el id');
  const slug = need(p.positional[2], 'el slug');
  const type = need(flag(p, 'type'), '--type');
  if (id.toUpperCase() === 'CHG') id = nextChgId(repo);
  if (!ID_RE.test(id)) throw new HarnessError(`«${id}» no es T<f>-<nn> ni CHG.`);
  if (!SLUG_RE.test(slug) || slug.length > SLUG_MAX) throw new HarnessError(`El slug «${slug}» debe ser kebab-case en minúsculas y de ${SLUG_MAX} caracteres como mucho.`);
  if (!(CHANGE_TYPES as readonly string[]).includes(type)) throw new HarnessError(`--type debe ser ${CHANGE_TYPES.join(', ')}.`);
  const levelFlag = flag(p, 'level');
  if (levelFlag !== undefined && !(LEVELS as readonly string[]).includes(levelFlag)) throw new HarnessError(`--level debe ser ${LEVELS.join(' o ')}.`);
  const level: Level = (levelFlag as Level | undefined) ?? defaultLevel(id, type);
  if (level === 'light' && type === 'harness') throw new HarnessError('Un cambio de tipo harness siempre es de nivel completo (§3.6); quita --level light.', 'HC-21');
  if (repo.listChanges().some((c) => c.id === id)) throw new HarnessError(`${id} ya tiene carpeta en changes/.`, 'HC-01');
  const branch = branchName(id, slug);
  const existing = (repo.tryGit(['branch', '--list', '--all', '--format=%(refname:short)']) ?? '').split('\n').map((b) => b.trim().replace(/^origin\//, ''));
  if (existing.some((b) => branchToId(b) === id)) throw new HarnessError(`Ya existe una rama para ${id}. Cámbiate a ella en lugar de crear otra.`, 'HC-01');
  let title = flag(p, 'title') ?? '';
  const source = id.startsWith('T') ? 'backlog' : 'ad-hoc';
  if (source === 'backlog') {
    const tb = readTextIfExists(repo.abs('docs/TASK_BREAKDOWN.md'));
    const m = tb ? new RegExp(`^#{3,4}\\s+${id}\\s*·\\s*(.+)$`, 'm').exec(tb) : null;
    if (tb && !m) throw new HarnessError(`${id} no está en docs/TASK_BREAKDOWN.md. Para trabajo no planificado usa CHG.`, 'HC-03');
    if (!title && m) title = (m[1] as string).trim();
  }
  if (!title) throw new HarnessError('Falta --title "…" (obligatorio en cambios CHG).');
  if (repo.status().some((l) => !l.startsWith('??'))) throw new HarnessError('Hay cambios sin confirmar en ficheros versionados. Confírmalos o guárdalos antes de crear otro cambio.');
  if (repo.tryGit(['remote', 'get-url', 'origin']) !== null) run('git', ['fetch', '--quiet', 'origin', 'main'], { cwd: repo.root });
  const base = repo.baseRef();
  if (!base) throw new HarnessError('No existe main ni origin/main de la que partir.');
  const wt = flag(p, 'worktree');
  let target = repo;
  if (wt) {
    const path = resolve(process.cwd(), wt);
    repo.git(['worktree', 'add', '-b', branch, path, base]);
    target = Repo.fromCwd(path);
  } else {
    repo.git(['switch', '-c', branch, base]);
  }
  const dirName = `${id}-${slug}`;
  const dir = target.abs(`changes/${dirName}`);
  const now = nowIso();
  const state: State = {
    fm: {
      id,
      title,
      type,
      level,
      source,
      phase: startPhase(level),
      blocked: 'false',
      blocked_reason: '',
      branch,
      security_review: 'not-required',
      current_task: '',
      request_spec_sha256: '',
      request_plan_sha256: '',
      request_docs_sha256: '',
      requested_at: '',
      created_at: now,
      updated_at: now,
    },
    tasks: [],
    history: [{ at: now, from: '—', to: startPhase(level), actor: actor(repo), note: 'Cambio creado' }],
    log: [],
  };
  writeText(statePath(dir), serializeState(state));
  if (level === 'light') writeText(join(dir, '03-spec.md'), instantiate(readTemplate(target, '03-spec-light.md'), id, title));
  else writeText(join(dir, '01-discovery.md'), instantiate(readTemplate(target, '01-discovery.md'), id, title));
  writeIndex(target);
  console.log(`${id} creado en la rama ${branch} desde ${base}${wt ? ` (worktree ${resolve(process.cwd(), wt)})` : ''}.`);
  console.log(`Carpeta: changes/${dirName}/ (nivel ${level === 'light' ? 'ligero' : 'completo'}). Siguiente: ${NEXT_ACTION[startPhase(level)]}`);
  return 0;
}

function cmdAdvance(repo: Repo, p: Parsed): number {
  const change = changeOrThrow(repo, need(p.positional[1], 'el id'));
  const state = loadState(change.dir);
  const from = state.fm.phase as Phase;
  if (from === 'awaiting-approval') {
    throw new HarnessError(`${change.id} espera la decisión de Dani. Solo Dani lo saca de awaiting-approval (\`APRUEBO ${change.id}\` o \`RECHAZO ${change.id}: …\`). Termina el turno.`, 'HR-04');
  }
  const light = state.fm.level === 'light';
  const to = nextPhase(levelOf(state.fm), from);
  if (!to) throw new HarnessError(`No se avanza desde ${from}.`, 'HC-01');
  // La solicitud se hace al salir de planning (completo) o de specification (ligero).
  const requesting = from === 'planning' || (light && from === 'specification');
  const findings = runChecks(repo, change, { mode: 'advance', from });
  if (requesting) {
    const spec = parseSpec(readText(join(change.dir, '03-spec.md')));
    const paths = [`${change.rel}/03-spec.md`, ...(light ? [] : [`${change.rel}/04-plan.md`]), ...spec.docs];
    const dirty = repo.status(paths);
    if (dirty.length) findings.push({ hc: 'HC-06', level: 'error', message: `La solicitud exige ${light ? 'la especificación' : 'la especificación, el plan'} y los documentos de §7 confirmados en git; hay cambios sin confirmar: ${dirty.map((l) => l.slice(3)).join(', ')}.`, fix: `git add … && git commit -m "docs(<ámbito>): especificación [${change.id}]"` });
  }
  printFindings(findings);
  if (hasErrors(findings)) {
    console.log(`\nNo se avanza: ${change.id} sigue en ${from}.`);
    return 1;
  }
  const who = actor(repo);
  if (from === 'impact' || requesting) {
    let required = state.fm.security_review === 'required';
    if (from === 'impact') {
      const critical = criticalSecIds(repo);
      const impact = readTextIfExists(join(change.dir, '02-impact.md')) ?? '';
      if (citedIds(impact).some((id) => critical.has(id))) required = true;
    } else {
      const plan = loadPlan(change.dir, state.fm.level);
      if (sensitiveTaskFiles(plan.tasks).length) required = true;
    }
    if (required) state.fm.security_review = 'required';
  }
  let note = 'Criterios de salida comprobados';
  if (requesting) {
    const plan = loadPlan(change.dir, state.fm.level);
    const prev = new Map(state.tasks.map((t) => [t.id, t]));
    state.tasks = plan.tasks.map((t) => {
      const old = prev.get(t.id);
      return { id: t.id, title: t.title, status: old?.status ?? 'pending', last: old?.last ?? '' };
    });
    const h = computeHashes(repo, change);
    // Desde la v1.5 la solicitud solo guarda el hash de los criterios de aceptación (§3.3.8).
    state.fm.request_spec_sha256 = h.criteria;
    state.fm.request_plan_sha256 = '';
    state.fm.request_docs_sha256 = '';
    state.fm.requested_at = nowIso();
    note = `Solicitud de aprobación (criterios de aceptación ${h.criteria.slice(0, 8)})`;
  }
  transition(repo, change, state, to, who, note);
  console.log(`${change.id}: ${from} → ${to}.`);
  if (to === 'awaiting-approval') {
    console.log(`Presenta a Dani el resumen de la skill dev-flow y termina el turno. Dani aprueba escribiendo exactamente \`APRUEBO ${change.id}\` o rechaza con \`RECHAZO ${change.id}: <motivo>\`.`);
  } else console.log(`Siguiente: ${NEXT_ACTION[to]}`);
  return 0;
}

/** `promote`: pasa un cambio ligero a completo antes de pedir la aprobación (§3.6). */
function cmdPromote(repo: Repo, p: Parsed): number {
  const change = changeOrThrow(repo, need(p.positional[1], 'el id'));
  const state = loadState(change.dir);
  const fail = (m: string): never => {
    throw new HarnessError(m, 'HC-21');
  };
  if (state.fm.level !== 'light') fail(`${change.id} no es un cambio ligero: \`promote\` solo pasa de ligero a completo.`);
  if (state.fm.phase !== 'specification') fail(`${change.id} está en ${state.fm.phase}: \`promote\` solo se usa en specification.`);
  if (existsSync(join(change.dir, '05-approval.md')) || state.history.some((h) => h.to === 'awaiting-approval')) {
    fail(`${change.id} ya pidió la aprobación (awaiting-approval): el alcance ha cambiado. Cancela el cambio con \`cancel\` y abre uno nuevo de nivel completo.`);
  }
  if (state.tasks.some((t) => t.status !== 'pending') || state.fm.current_task) fail(`${change.id} tiene tareas iniciadas: cancela el cambio y abre uno nuevo de nivel completo.`);
  const light = readText(join(change.dir, '03-spec.md'));
  writeText(join(change.dir, '03-spec-light.md'), light);
  const title = state.fm.title ?? '';
  for (const f of ['01-discovery.md', '02-impact.md', '03-spec.md', '04-plan.md']) writeText(join(change.dir, f), instantiate(readTemplate(repo, f), change.id, title));
  state.fm.level = 'full';
  state.tasks = [];
  transition(repo, change, state, 'discovery', actor(repo), 'Promovido a nivel completo (promote); el contenido ligero queda en 03-spec-light.md');
  console.log(`${change.id}: nivel ligero → completo, specification → discovery. Se crearon 01, 02, 03 y 04 desde las plantillas; tu especificación ligera sigue en 03-spec-light.md para reaprovecharla.`);
  console.log(`Siguiente: ${NEXT_ACTION.discovery}`);
  return 0;
}

function cmdBack(repo: Repo, p: Parsed): number {
  const change = changeOrThrow(repo, need(p.positional[1], 'el id'));
  const state = loadState(change.dir);
  const from = state.fm.phase;
  if (from !== 'verification' && from !== 'completion' && from !== 'done') throw new HarnessError('`back` solo vuelve de verification a implementation, de completion a verification o, con el PR sin fusionar, de done a verification (§3.2).', 'HC-01');
  if (from === 'done') {
    assertNotMerged(repo, change);
    transition(repo, change, state, 'verification', actor(repo), flag(p, 'reason') ?? 'Vuelta a verificación desde done para reverificar tras integrar main (PR sin fusionar)');
    console.log(`${change.id}: done → verification. La aprobación, 07-verification.md y 08-completion.md se conservan. Ejecuta \`verify ${change.id}\` sobre el código integrado, confirma el bloque y \`advance\` dos veces (a completion y a done). La comprobación de «PR sin fusionar» usa la rama base local: haz \`git fetch\` antes si dudas.`);
    return 0;
  }
  if (from === 'completion') {
    transition(repo, change, state, 'verification', actor(repo), flag(p, 'reason') ?? 'Vuelta a verificación para reverificar tras integrar main');
    console.log(`${change.id}: completion → verification. La aprobación y 08-completion.md se conservan. Ejecuta \`verify ${change.id}\` sobre el código integrado y \`advance\`.`);
    return 0;
  }
  transition(repo, change, state, 'implementation', actor(repo), flag(p, 'reason') ?? 'Vuelta a implementación tras la verificación');
  console.log(`${change.id}: verification → implementation. La aprobación sigue valiendo mientras no cambien los criterios de aceptación.`);
  return 0;
}

/** Un cambio en done solo sale si su PR no está fusionado: su state.md en la rama base no existe o no está en done (§3.2). */
function assertNotMerged(repo: Repo, change: ChangeRef): void {
  const base = repo.baseRef();
  if (!base) throw new HarnessError(`No hay rama base (origin/main ni main) para comprobar que el PR de ${change.id} no está fusionado. Ejecuta \`git fetch origin main\` y repite.`, 'HC-01');
  const text = repo.show(base, `${change.rel}/state.md`);
  if (text !== null && /^phase:\s*done\s*$/m.test(text)) throw new HarnessError(`${change.id} ya está en done en ${base}: su PR está fusionado y el cambio no se reabre. Si crees que no lo está, haz \`git fetch\` y repite.`, 'HC-01');
}

function cmdReopen(repo: Repo, p: Parsed): number {
  const change = changeOrThrow(repo, need(p.positional[1], 'el id'));
  const to = need(flag(p, 'to'), '--to specification|planning');
  const reason = need(flag(p, 'reason'), '--reason "…"');
  if (to !== 'specification' && to !== 'planning') throw new HarnessError('--to debe ser specification o planning.');
  const state = loadState(change.dir);
  if (state.fm.level === 'light' && to !== 'specification') throw new HarnessError('Un cambio ligero solo se reabre a specification: su plan es la sección «Tareas» de la especificación (§3.6).', 'HC-01');
  const from = state.fm.phase as Phase;
  if (!['awaiting-approval', 'implementation', 'verification', 'completion'].includes(from)) throw new HarnessError(`reopen se usa desde awaiting-approval, implementation, verification o completion; ${change.id} está en ${from}.`, 'HC-01');
  if (state.fm.current_task) {
    const cur = state.tasks.find((t) => t.id === state.fm.current_task);
    if (cur && cur.status === 'in-progress') {
      cur.status = 'pending';
      state.fm.current_task = '';
    }
  }
  for (const k of ['request_spec_sha256', 'request_plan_sha256', 'request_docs_sha256', 'requested_at']) state.fm[k] = '';
  const now = nowIso();
  if (!isValidTransition(from, to)) {
    // awaiting-approval → specification/planning por reapertura (comentarios de Dani sin RECHAZO formal)
    if (from !== 'awaiting-approval') throw new HarnessError(`Transición no válida: ${from} → ${to}.`, 'HC-01');
  }
  addHistory(state, now, from, to, actor(repo), `Reapertura: ${reason}`);
  state.fm.phase = to;
  saveState(change.dir, state, now);
  writeIndex(repo);
  console.log(`${change.id}: ${from} → ${to}. La solicitud anterior se borra; para implementar hará falta una nueva aprobación de Dani. Una aprobación solo deja de valer si cambian los criterios de aceptación (§4.3).`);
  return 0;
}

function mutateState(repo: Repo, id: string, fn: (s: State, now: string) => string): number {
  const change = changeOrThrow(repo, id);
  const state = loadState(change.dir);
  const now = nowIso();
  const msg = fn(state, now);
  saveState(change.dir, state, now);
  writeIndex(repo);
  console.log(msg);
  return 0;
}

function cmdHash(repo: Repo, p: Parsed): number {
  const change = changeOrThrow(repo, need(p.positional[1], 'el id'));
  const state = loadState(change.dir);
  const h = computeHashes(repo, change);
  const req = (k: string, v: string): string => (state.fm[k] ? (state.fm[k] === v ? '= solicitud' : '≠ solicitud') : 'sin solicitud');
  const legacy = isLegacyHash(state.fm.request_plan_sha256);
  console.log(`criterios_sha256: ${h.criteria} (${legacy ? 'la solicitud es antigua' : req('request_spec_sha256', h.criteria)})`);
  if (legacy) {
    console.log(`spec_sha256 (antiguo): ${h.spec} (${req('request_spec_sha256', h.spec)})`);
    console.log(`plan_sha256 (antiguo): ${h.plan} (${req('request_plan_sha256', h.plan)})`);
  }
  const v = approvalValidity(repo, change);
  console.log(`Aprobación: ${v.valid ? 'válida' : `no válida (${v.reasons.join('; ')})`}`);
  return 0;
}

async function cmdDecision(repo: Repo, p: Parsed, kind: 'approve' | 'reject'): Promise<number> {
  const change = changeOrThrow(repo, need(p.positional[1], 'el id'));
  if (!process.stdin.isTTY || !process.stdout.isTTY || process.env.HARNESS_DENY_TTY === '1') {
    console.error(`${kind} exige una terminal interactiva (canal cli, §4.2). Claude Code no puede usarlo; Dani lo ejecuta en su terminal o escribe \`${kind === 'approve' ? 'APRUEBO' : 'RECHAZO'} ${change.id}\` en el prompt.`);
    return 1;
  }
  const state = loadState(change.dir);
  const h = computeHashes(repo, change);
  console.log(`${change.id} «${state.fm.title}» (${state.fm.type}), fase ${state.fm.phase}`);
  console.log(`Criterios de aceptación: ${change.rel}/03-spec.md  sha256 ${h.criteria.slice(0, 16)}…`);
  console.log(`Plan:                   ${change.rel}/04-plan.md (se puede ajustar sin reaprobar; solo ligan los criterios)`);
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  try {
    let reason = flag(p, 'reason') ?? '';
    if (kind === 'reject' && !reason) reason = (await rl.question('Motivo del rechazo (empieza por «plan:» si solo afecta al plan): ')).trim();
    const typed = (await rl.question(`Escribe ${change.id} para confirmar ${kind === 'approve' ? 'la aprobación' : 'el rechazo'}: `)).trim();
    if (typed !== change.id) {
      console.log('No coincide. No se registra nada.');
      return 1;
    }
    const now = nowIso();
    if (kind === 'approve') approve(repo, change, { channel: 'cli', now });
    else reject(repo, change, { channel: 'cli', now, reason });
    writeIndex(repo);
    console.log(kind === 'approve' ? `${change.id} aprobado. Claude debe confirmar 05-approval.md y state.md antes de escribir código.` : `Rechazo de ${change.id} registrado.`);
    return 0;
  } finally {
    rl.close();
  }
}

function resolveCheckChange(repo: Repo, p: Parsed): ChangeRef | null {
  const id = flag(p, 'change');
  if (id) return changeOrThrow(repo, id);
  return repo.activeChange();
}

function cmdCheck(repo: Repo, p: Parsed): number {
  const staged = p.flags.has('staged');
  const ci = p.flags.has('ci');
  const ready = p.flags.has('ready');
  const base = flag(p, 'base');
  const branch = repo.branch();
  const change = resolveCheckChange(repo, p);
  if (!change) {
    if (staged) {
      if (branch === 'main' || branch === 'master') {
        console.log('✗ HC-01 No se hacen commits en main: cada cambio va en su rama (`new`). (Solo Dani, en una emergencia, puede usar --no-verify.)');
        return 1;
      }
      if (branchToId(branch)) {
        console.log(`✗ HC-01 La rama ${branch} es de ${branchToId(branch)}, pero no existe su carpeta en changes/.`);
        return 1;
      }
      console.log(`✗ HC-01 La rama «${branch}» no es la de un cambio (<id>-<slug>).`);
      return 1;
    }
    if (ci || ready || flag(p, 'change')) {
      console.log(`✗ HC-01 La rama «${branch}» no corresponde a ningún cambio de changes/.`);
      return 1;
    }
    // Sin cambio activo: coherencia de todos los cambios y del índice.
    const findings: Finding[] = [];
    for (const c of repo.listChanges()) {
      try {
        loadState(c.dir);
      } catch (e) {
        findings.push({ hc: 'HC-19', level: 'error', message: `${c.rel}: ${(e as Error).message}` });
      }
    }
    printFindings(findings);
    if (!hasErrors(findings)) console.log(`Sin cambio activo en «${branch}». ${repo.listChanges().length} cambios revisados.`);
    return hasErrors(findings) ? 1 : 0;
  }
  const findings = runChecks(repo, change, { mode: staged ? 'staged' : ci ? 'ci' : 'change', ready, base, prTitle: ci ? (process.env.PR_TITLE ?? '') : undefined });
  printFindings(findings);
  const errors = findings.filter((f) => f.level === 'error').length;
  console.log(errors ? `\n${change.id}: ${errors} comprobaciones fallan.` : `${change.id}: comprobaciones del harness en verde.`);
  return errors ? 1 : 0;
}

function cmdCommitMsg(repo: Repo, p: Parsed): number {
  const file = need(p.positional[1], 'el fichero del mensaje');
  const text = readFileSync(file, 'utf8');
  const title = text.split(/\r?\n/).find((l) => l.trim() !== '' && !l.startsWith('#'))?.trim() ?? '';
  const problem = checkCommitTitle(title, repo.activeId());
  if (problem) {
    console.log(`✗ HC-12 ${problem}\n  Ejemplo: feat(tickets): confirmar asignación [${repo.activeId() ?? 'T3-04'}]`);
    return 1;
  }
  return 0;
}

async function cmdPrePush(repo: Repo): Promise<number> {
  const lines = (await readStdin()).split('\n').filter((l) => l.trim());
  for (const line of lines) {
    const [localRef = '', , remoteRef = ''] = line.trim().split(/\s+/);
    if (/^refs\/heads\/(main|master)$/.test(remoteRef)) {
      console.log('✗ HR-25 No se empuja a main: main solo cambia por PR fusionado por Dani.');
      return 1;
    }
    if (localRef === '(delete)' || /^0+$/.test(line.trim().split(/\s+/)[1] ?? '')) {
      console.log(`✗ HR-25 No se borran ramas remotas desde aquí (${remoteRef}).`);
      return 1;
    }
  }
  const change = repo.activeChange();
  if (!change) {
    console.log(`✗ HR-25 La rama «${repo.branch()}» no es la de un cambio; no se empuja.`);
    return 1;
  }
  const state = loadState(change.dir);
  const phase = state.fm.phase as Phase;
  if (!APPROVED_PHASES.includes(phase)) {
    console.log(`✗ HR-25 ${change.id} está en ${phase}: la rama se empuja después de la aprobación de Dani.`);
    return 1;
  }
  const v = approvalValidity(repo, change);
  if (!v.valid) {
    console.log(`✗ HR-25 La aprobación de ${change.id} no es válida: ${v.reasons.join('; ')}.`);
    return 1;
  }
  const findings = runChecks(repo, change, { mode: 'change' });
  printFindings(findings);
  return hasErrors(findings) ? 1 : 0;
}

function cmdInstall(repo: Repo): number {
  repo.git(['config', 'core.hooksPath', '.githooks']);
  const dir = repo.abs('.githooks');
  if (existsSync(dir) && process.platform !== 'win32') for (const f of readdirSync(dir)) chmodSync(join(dir, f), 0o755);
  console.log('Git hooks activados (core.hooksPath = .githooks): pre-commit, commit-msg y pre-push.');
  console.log('Pendiente en GitHub (Dani): proteger main (PR obligatorio, sin push directo ni forzado) y exigir los checks harness-consistency y harness-ready.');
  return 0;
}

async function readStdin(): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const c of process.stdin) chunks.push(c as Buffer);
  return Buffer.concat(chunks).toString('utf8');
}

async function cmdHook(p: Parsed): Promise<number> {
  const event = need(p.positional[1], 'el evento');
  let input: HookInput = {};
  try {
    const raw = await readStdin();
    input = raw.trim() ? (JSON.parse(raw) as HookInput) : {};
  } catch (e) {
    if (event === 'pre-tool-use') {
      process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: `Bloqueado por el harness (HR-08): entrada del hook ilegible (${(e as Error).message}).` } }));
    }
    return 0;
  }
  try {
    const out = dispatch(event, input);
    if (out) process.stdout.write(JSON.stringify(out));
  } catch (e) {
    const msg = (e as Error).message;
    if (event === 'pre-tool-use' && /^(Write|Edit|MultiEdit|NotebookEdit)$/.test(input.tool_name ?? '')) {
      process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: `Bloqueado por el harness (HR-08): error interno (${msg}).` } }));
    } else process.stdout.write(JSON.stringify({ systemMessage: `Aviso del harness: ${msg}` }));
  }
  return 0;
}

export async function main(argv: readonly string[]): Promise<number> {
  const p = parseArgs(argv);
  const cmd = p.positional[0];
  if (!cmd || cmd === 'help' || p.flags.has('help')) {
    console.log(USAGE);
    return cmd ? 0 : 2;
  }
  if (cmd === 'hook') return cmdHook(p);
  const repo = Repo.fromCwd(process.cwd());
  switch (cmd) {
    case 'new':
      return cmdNew(repo, p);
    case 'status': {
      const s = collectStatus(repo, p.positional[1]);
      if (p.flags.has('json')) console.log(JSON.stringify(s, null, 2));
      else console.log(renderStatus(s, p.flags.has('brief')));
      return 0;
    }
    case 'advance':
      return cmdAdvance(repo, p);
    case 'promote':
      return cmdPromote(repo, p);
    case 'back':
      return cmdBack(repo, p);
    case 'reopen':
      return cmdReopen(repo, p);
    case 'block':
      return mutateState(repo, need(p.positional[1], 'el id'), (s, now) => {
        const reason = need(flag(p, 'reason'), '--reason "…"');
        s.fm.blocked = 'true';
        s.fm.blocked_reason = reason;
        s.log.push(`${now} · BLOQUEO: ${reason}`);
        return `${s.fm.id} bloqueado: ${reason}`;
      });
    case 'unblock':
      return mutateState(repo, need(p.positional[1], 'el id'), (s, now) => {
        s.log.push(`${now} · Desbloqueado (antes: ${s.fm.blocked_reason})`);
        s.fm.blocked = 'false';
        s.fm.blocked_reason = '';
        return `${s.fm.id} desbloqueado.`;
      });
    case 'cancel': {
      const change = changeOrThrow(repo, need(p.positional[1], 'el id'));
      const reason = need(flag(p, 'reason'), '--reason "…"');
      const state = loadState(change.dir);
      transition(repo, change, state, 'cancelled', actor(repo), `Cancelado: ${reason}`);
      console.log(`${change.id} cancelado. La carpeta se conserva como historial.`);
      return 0;
    }
    case 'note':
      return mutateState(repo, need(p.positional[1], 'el id'), (s, now) => {
        const text = need(p.positional.slice(2).join(' ').trim() || undefined, 'el texto de la nota');
        s.log.push(`${now} · ${text}`);
        return 'Nota añadida a la bitácora.';
      });
    case 'task': {
      const sub = need(p.positional[1], 'start o done');
      const change = changeOrThrow(repo, need(p.positional[2], 'el id'));
      const task = need(p.positional[3], 'la tarea (P<n>)');
      if (sub === 'start') {
        console.log(taskStart(repo, change, task, nowIso()));
        writeIndex(repo);
        return 0;
      }
      if (sub === 'done') {
        const r = taskDone(repo, change, task, nowIso());
        writeIndex(repo);
        console.log(r.message);
        return r.ok ? 0 : 1;
      }
      throw new HarnessError('Uso: task start|done <id> <P>');
    }
    case 'tdd': {
      const step = need(p.positional[1], 'red, green o refactor').toUpperCase();
      if (!['RED', 'GREEN', 'REFACTOR'].includes(step)) throw new HarnessError('Uso: tdd red|green|refactor <id> <P>');
      const change = changeOrThrow(repo, need(p.positional[2], 'el id'));
      const r = tddStep(repo, change, need(p.positional[3], 'la tarea (P<n>)'), step as 'RED' | 'GREEN' | 'REFACTOR', nowIso());
      console.log(r.message);
      return r.ok ? 0 : 1;
    }
    case 'verify': {
      const change = changeOrThrow(repo, need(p.positional[1], 'el id'));
      const r = verify(repo, change, repo.baseRef(flag(p, 'base')), nowIso(), { full: p.flags.has('full-harness'), fullDb: p.flags.has('full-db') });
      console.log(r.message);
      return r.ok ? 0 : 1;
    }
    case 'approve':
      return cmdDecision(repo, p, 'approve');
    case 'reject':
      return cmdDecision(repo, p, 'reject');
    case 'hash':
      return cmdHash(repo, p);
    case 'check':
      return cmdCheck(repo, p);
    case 'check-commit-msg':
      return cmdCommitMsg(repo, p);
    case 'index':
      console.log(writeIndex(repo) ? 'changes/INDEX.md regenerado.' : 'changes/INDEX.md ya estaba al día.');
      return 0;
    case 'install':
      return cmdInstall(repo);
    case 'pre-push':
      return cmdPrePush(repo);
    default:
      throw new HarnessError(`Comando desconocido: ${cmd}\n\n${USAGE}`);
  }
}

const isEntry = process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isEntry) {
  main(process.argv.slice(2))
    .then((code) => {
      process.exitCode = code;
    })
    .catch((e: unknown) => {
      if (e instanceof HarnessError) {
        console.error(`✗ ${e.hc ? `${e.hc} ` : ''}${e.message}`);
        process.exitCode = 1;
      } else {
        console.error(`Error interno del harness: ${(e as Error).stack ?? String(e)}`);
        process.exitCode = 1;
      }
    });
}
