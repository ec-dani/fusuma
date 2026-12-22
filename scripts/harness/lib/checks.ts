// Comprobaciones mecánicas HC-01 a HC-20 (docs/HARNESS_SPEC.md §5).
import { join } from 'node:path';
import { existsSync, readdirSync, statSync } from 'node:fs';
import { readTextIfExists, matchesAny, unique, HarnessError } from './util.ts';
import { findSection, stripComments, codeSpans, firstTable, splitRow } from './md.ts';
import {
  ADVANCE_NEXT,
  DEPS_IDS,
  EXIT_ARTIFACT,
  NORMATIVE_DOCS,
  REGISTRY_DOCS,
  atLeast,
  isValidTransition,
  phaseIndex,
  type Phase,
  isPhase,
  PHASES,
} from './model.ts';
import { checkSections, citedIds, parsePlan, parseSpec, readTemplate, dodSections, sensitiveTaskFiles, type Finding, type PlanInfo, type SpecInfo } from './artifacts.ts';
import { buildCatalog, prefixOf, catalogLevels } from './catalog.ts';
import { approvalValidity, readApproval, parseApproval } from './approval.ts';
import { loadState, type HistoryRow, type State } from './state.ts';
import { readTddLog, type TddRow } from './tdd.ts';
import { gateSpecs, parseBlock } from './verify.ts';
import { generateIndex, INDEX_PATH } from './indexgen.ts';
import { classify, CODE_ZONES } from './zones.ts';
import type { Repo, ChangeRef, DiffEntry } from './repo.ts';

export type { Finding } from './artifacts.ts';

export type Mode = 'advance' | 'change' | 'staged' | 'ci' | 'stop';

export interface CheckOptions {
  mode: Mode;
  ready?: boolean;
  base?: string;
  /** Fase de la que se quiere salir (modo advance). */
  from?: Phase;
  prTitle?: string;
}

const err = (hc: string, message: string, fix?: string): Finding => ({ hc, level: 'error', message, fix });
const warn = (hc: string, message: string, fix?: string): Finding => ({ hc, level: 'warn', message, fix });

export const COMMIT_RE = /^(feat|fix|test|refactor|docs|chore|build|ci|perf|style|revert)\([^()\s]+\)!?: \S.* \[(T\d-\d{2}|CHG-\d{3})\]$/;

const TEST_FILE = /(^|\/)tests\/|\.(test|spec)\.[cm]?[jt]sx?$/;

// Construidos por partes para que el propio código del harness no dispare HC-13 ni HC-18.
const WEAKEN_PATTERNS: Array<[RegExp, string]> = [
  [new RegExp('\\b(?:it|test|describe|suite)\\.(?:only|skip|todo)\\s*\\('), '.only/.skip/.todo'],
  [new RegExp('\\bx(?:it|describe|test)\\s*\\('), 'xit/xdescribe'],
  [new RegExp('\\b(?:test|describe)\\.fix' + 'me\\s*\\('), 'test.fixme'],
];
const PASS_WITH_NO_TESTS = new RegExp('--pass' + 'WithNoTests');
const SECRET_PATTERNS: Array<[RegExp, string, boolean]> = [
  [new RegExp('sb_' + 'secret_[A-Za-z0-9_-]{20,}'), 'clave secreta de Supabase (sb_secret_)', false],
  [new RegExp('sb_' + 'publishable_[A-Za-z0-9_-]{20,}'), 'clave publicable de Supabase fuera de .env.example', true],
  [new RegExp('AI_GATEWAY_API_KEY\\s*[=:]\\s*["\']?[A-Za-z0-9_-]{16,}'), 'clave de AI Gateway', false],
  [new RegExp('\\bvck_' + '[A-Za-z0-9]{24,}'), 'clave de Vercel AI Gateway', false],
  [new RegExp('-----BEGIN [A-Z ]*' + 'PRIVATE KEY-----'), 'bloque de clave privada', false],
  [new RegExp('SUPABASE_SERVICE_ROLE_KEY\\s*[=:]\\s*["\']?ey' + 'J[A-Za-z0-9_-]{20,}'), 'service_role de Supabase', false],
];

interface Ctx {
  repo: Repo;
  change: ChangeRef;
  state: State;
  opts: CheckOptions;
  base: string | null;
  findings: Finding[];
  spec?: SpecInfo | null;
  plan?: PlanInfo | null;
  diff?: DiffEntry[];
  added?: Map<string, string[]>;
}

function spec(ctx: Ctx): SpecInfo | null {
  if (ctx.spec === undefined) {
    const t = readTextIfExists(join(ctx.change.dir, '03-spec.md'));
    ctx.spec = t === null ? null : parseSpec(t);
  }
  return ctx.spec;
}

function plan(ctx: Ctx): PlanInfo | null {
  if (ctx.plan === undefined) {
    const t = readTextIfExists(join(ctx.change.dir, ctx.state.fm.level === 'light' ? '03-spec.md' : '04-plan.md'));
    ctx.plan = t === null ? null : parsePlan(t);
  }
  return ctx.plan;
}

function diff(ctx: Ctx): DiffEntry[] {
  if (ctx.diff === undefined) {
    if (ctx.opts.mode === 'staged') ctx.diff = ctx.repo.diffNames('HEAD', { staged: true });
    else ctx.diff = ctx.base ? ctx.repo.diffNames(ctx.base, { workingTree: ctx.opts.mode !== 'ci' }) : [];
  }
  return ctx.diff;
}

function added(ctx: Ctx): Map<string, string[]> {
  if (ctx.added === undefined) {
    if (ctx.opts.mode === 'staged') ctx.added = ctx.repo.addedLines('HEAD', { staged: true });
    else ctx.added = ctx.base ? ctx.repo.addedLines(ctx.base) : new Map();
  }
  return ctx.added;
}

// ---------------------------------------------------------------- HC-01

/** Errores del historial de fases (HC-01). Un cambio con `level` puede empezar en `specification` (§3.2). */
export function historyErrors(h: readonly HistoryRow[], level: string | undefined, phase: string): string[] {
  if (h.length === 0) return ['state.md no tiene historial de fases.'];
  const out: string[] = [];
  const starts = level === undefined ? ['discovery'] : ['discovery', 'specification'];
  if (!starts.includes(h[0]?.to ?? '')) out.push(level === undefined ? 'El historial debe empezar en discovery.' : 'El historial debe empezar en discovery o, en un cambio con `level`, en specification.');
  for (let i = 1; i < h.length; i++) {
    const prev = h[i - 1];
    const row = h[i];
    if (!prev || !row) continue;
    if (row.from !== prev.to) out.push(`Historial fila ${i + 1}: sale de «${row.from}» pero la fase anterior era «${prev.to}».`);
    if (!isPhase(row.from) || !isPhase(row.to) || !isValidTransition(row.from, row.to)) out.push(`Historial fila ${i + 1}: «${row.from} → ${row.to}» no es una transición válida (§3.2).`);
    // Sin `level`, el recorrido ligero no existe: no se puede saltar de specification a awaiting-approval.
    else if (level === undefined && row.from === 'specification' && row.to === 'awaiting-approval') out.push(`Historial fila ${i + 1}: «specification → awaiting-approval» solo existe en el nivel ligero (§3.6).`);
  }
  const last = h[h.length - 1];
  if (last && last.to !== phase) out.push(`La fase es «${phase}» pero el historial termina en «${last.to}». La fase solo la cambia el CLI (HR-03).`);
  return out;
}

function hc01(ctx: Ctx): void {
  const { state, change, repo } = ctx;
  const f = ctx.findings;
  if (state.fm.id !== change.id) f.push(err('HC-01', `state.md dice id «${state.fm.id}» pero la carpeta es ${change.dirName}.`));
  const branch = repo.branch();
  if (repo.activeId() === change.id && state.fm.branch !== branch && !branch.endsWith(`/${state.fm.branch}`)) {
    f.push(err('HC-01', `state.md dice rama «${state.fm.branch}» pero la rama actual es «${branch}».`));
  }
  if (!state.fm.branch?.endsWith(`-${change.slug}`)) f.push(err('HC-01', `La rama «${state.fm.branch}» no termina en el slug de la carpeta («${change.slug}»).`));
  for (const m of historyErrors(state.history, state.fm.level, state.fm.phase ?? '')) f.push(err('HC-01', m));
  if (state.history.length === 0) return;
  if (state.fm.blocked === 'true' && !(state.fm.blocked_reason ?? '').trim()) f.push(err('HC-01', 'blocked: true sin blocked_reason.'));
}

// ---------------------------------------------------------------- HC-02 y HC-03

function hc02(ctx: Ctx, file: string): void {
  const text = readTextIfExists(join(ctx.change.dir, file));
  if (text === null) {
    ctx.findings.push(err('HC-02', `Falta ${file}.`, 'Créalo desde la plantilla de la fase.'));
    return;
  }
  // En un cambio ligero, 03-spec.md tiene las seis secciones de la plantilla ligera (§3.3.2).
  const key = file === '03-spec.md' && ctx.state.fm.level === 'light' ? '03-spec-light.md' : file;
  let template: string | null = null;
  try {
    template = readTemplate(ctx.repo, key);
  } catch {
    template = null;
  }
  ctx.findings.push(...checkSections(key, text, template).map((f) => (key === file ? f : { ...f, message: f.message.replace(key, file) })));
}

function hc03(ctx: Ctx, files: readonly string[]): void {
  const catalog = buildCatalog(ctx.repo);
  const s = spec(ctx);
  const listed = new Set(s?.docs ?? []);
  for (const file of files) {
    const text = readTextIfExists(join(ctx.change.dir, file));
    if (text === null) continue;
    for (const id of citedIds(text)) {
      if (id === ctx.change.id || /^CHG-/.test(id)) continue;
      if (catalog.entries.has(id)) continue;
      const doc = catalog.sources.get(prefixOf(id));
      if (!doc) continue;
      if (catalog.missing.has(doc)) {
        ctx.findings.push(warn('HC-03', `${file}: no se puede comprobar ${id} porque ${doc} no está en el repositorio.`));
        continue;
      }
      if (listed.has(doc)) {
        ctx.findings.push(warn('HC-03', `${file}: ${id} es nuevo; debe quedar definido en ${doc} (listado en §7).`));
        continue;
      }
      ctx.findings.push(err('HC-03', `${file}: ${id} no existe en ${doc}.`, `Corrige el id o, si es nuevo, añade ${doc} a la §7 de la especificación y defínelo allí.`));
    }
  }
}

// ---------------------------------------------------------------- HC-04 y HC-05

function hc04(ctx: Ctx): void {
  const s = spec(ctx);
  const p = plan(ctx);
  if (!s || !p) {
    ctx.findings.push(err('HC-04', ctx.state.fm.level === 'light' ? 'Falta 03-spec.md.' : 'Faltan 03-spec.md o 04-plan.md.'));
    return;
  }
  ctx.findings.push(...s.errors.filter((e) => e.hc === 'HC-04'));
  const planTests = new Set(p.tasks.flatMap((t) => t.tests));
  for (const ca of s.criteria) {
    const missing = ca.tests.filter((t) => !planTests.has(t));
    if (missing.length) ctx.findings.push(err('HC-04', `${ca.id}: su prueba ${missing.join(', ')} no está en ninguna tarea del plan.`, 'Añádela a «Pruebas» de la tarea que la implementa.'));
  }
  const catalog = buildCatalog(ctx.repo);
  for (const t of p.tasks) {
    for (const id of t.tests) {
      if (catalog.entries.has(id)) continue;
      const doc = catalog.sources.get(prefixOf(id)) ?? '';
      if (catalog.missing.has(doc)) continue;
      if (s.docs.includes(doc)) continue;
      ctx.findings.push(err('HC-04', `04-plan.md ${t.id}: la prueba ${id} no existe ni se declara nueva (añade ${doc} a la §7).`));
    }
  }
}

function hc05(ctx: Ctx): void {
  const p = plan(ctx);
  if (!p) {
    ctx.findings.push(err('HC-05', ctx.state.fm.level === 'light' ? 'Falta 03-spec.md.' : 'Falta 04-plan.md.'));
    return;
  }
  ctx.findings.push(...p.errors);
  const dod = dodSections(ctx.repo);
  if (!dod) {
    ctx.findings.push(warn('HC-05', 'No existe docs/DEFINITION_OF_DONE.md: no se comprueban las secciones DoD del plan.'));
    return;
  }
  for (const t of p.tasks) for (const d of t.dod) if (!dod.has(d)) ctx.findings.push(err('HC-05', `04-plan.md ${t.id}: DoD §${d} no existe en DEFINITION_OF_DONE.`));
}

// ---------------------------------------------------------------- HC-21

/** Identificadores SEC marcados como críticos en SECURITY_SPEC. */
export function criticalSecIds(repo: Repo): Set<string> {
  const text = readTextIfExists(repo.abs('docs/SECURITY_SPEC.md')) ?? '';
  const out = new Set<string>();
  for (const line of text.split('\n')) {
    if (!line.trim().startsWith('|')) continue;
    const cells = splitRow(line);
    if (/^SEC-\d+$/.test(cells[0] ?? '') && cells.some((c) => /^cr[ií]tico$/i.test(c))) out.add(cells[0] as string);
  }
  return out;
}

export { sensitiveTaskFiles };

function hc21(ctx: Ctx): void {
  const { state, change, repo } = ctx;
  if (state.fm.level !== 'light') return;
  const f = ctx.findings;
  const fix = 'Pasa el cambio a nivel completo con `promote` (antes de pedir la aprobación) o abre un cambio nuevo de nivel completo.';
  if (state.fm.type === 'harness') f.push(err('HC-21', `${change.id} es de tipo harness y no puede ser de nivel ligero.`, fix));
  const p = plan(ctx);
  const sensitive = p ? sensitiveTaskFiles(p.tasks) : [];
  if (sensitive.length) f.push(err('HC-21', `El plan de ${change.id} toca rutas sensibles (${sensitive.join(', ')}); un cambio ligero no puede.`, fix));
  const text = readTextIfExists(join(change.dir, '03-spec.md')) ?? '';
  const critical = criticalSecIds(repo);
  const cited = citedIds(text).filter((id) => critical.has(id));
  if (cited.length) f.push(err('HC-21', `La especificación cita controles críticos (${cited.join(', ')}); un cambio ligero no puede.`, fix));
}

// ---------------------------------------------------------------- HC-06 y HC-07

function hc06(ctx: Ctx): void {
  const v = approvalValidity(ctx.repo, ctx.change);
  if (!v.valid) ctx.findings.push(err('HC-06', `La aprobación de ${ctx.change.id} no es válida: ${v.reasons.join('; ')}.`, 'Si el contenido cambió a propósito: `reopen`, `advance` y nueva aprobación de Dani.'));
}

/** Rutas tocadas por cada commit de la rama, del más antiguo al más reciente. */
function branchCommits(ctx: Ctx): Array<{ sha: string; subject: string; files: string[]; merge: boolean }> {
  if (!ctx.base) return [];
  const mb = ctx.repo.mergeBase(ctx.base);
  if (!mb) return [];
  const out = ctx.repo.git(['log', '--reverse', '--format=%x01%H%x00%P%x00%s', '--name-only', '-m', '--first-parent', `${mb}..HEAD`]);
  const commits: Array<{ sha: string; subject: string; files: string[]; merge: boolean }> = [];
  for (const chunk of out.split('\x01')) {
    if (!chunk.trim()) continue;
    const [headLine = '', ...rest] = chunk.split('\n');
    const [sha = '', parents = '', subject = ''] = headLine.split('\x00');
    commits.push({ sha, subject, merge: parents.trim().split(' ').length > 1, files: rest.map((l) => l.trim()).filter(Boolean) });
  }
  return commits;
}

function hc07(ctx: Ctx): void {
  const approvalRel = `${ctx.change.rel}/05-approval.md`;
  const commits = branchCommits(ctx);
  let approvedAt = -1;
  for (let i = 0; i < commits.length; i++) {
    const c = commits[i];
    if (!c || !c.files.includes(approvalRel)) continue;
    const text = ctx.repo.show(c.sha, approvalRel);
    if (!text) continue;
    try {
      if (parseApproval(text).data.decision === 'approved') {
        approvedAt = i;
        break;
      }
    } catch {
      // formato inválido: no cuenta como aprobación
    }
  }
  const firstCode = commits.findIndex((c) => !c.merge && c.files.some((f) => CODE_ZONES.includes(classify(f, ctx.change.id).zone)));
  if (firstCode < 0) return;
  const c = commits[firstCode];
  if (approvedAt < 0 || firstCode <= approvedAt) {
    const where = approvedAt < 0 ? 'no hay ningún commit con la aprobación' : `la aprobación entra en ${commits[approvedAt]?.sha.slice(0, 8)}`;
    ctx.findings.push(err('HC-07', `El commit ${c?.sha.slice(0, 8)} («${c?.subject}») toca producción, pruebas, configuración o harness antes de la aprobación (${where}).`, 'Confirma 05-approval.md y state.md en un commit propio antes de cualquier código; reescribe la rama si hace falta.'));
  }
}

// ---------------------------------------------------------------- HC-08

function hc08(ctx: Ctx): void {
  const p = plan(ctx);
  if (!p) return;
  let log: TddRow[] = [];
  try {
    log = readTddLog(ctx.change);
  } catch (e) {
    ctx.findings.push(err('HC-08', (e as Error).message));
    return;
  }
  for (const t of p.tasks) {
    const rows = log.filter((r) => r.task === t.id);
    const st = ctx.state.tasks.find((x) => x.id === t.id);
    if (st?.status !== 'done') ctx.findings.push(err('HC-08', `${t.id} está en «${st?.status ?? 'desconocido'}», no en done.`));
    if (t.tdd) {
      const firstRed = rows.findIndex((r) => r.step === 'RED');
      const greenAfter = firstRed >= 0 && rows.slice(firstRed + 1).some((r) => r.step === 'GREEN');
      if (!greenAfter) ctx.findings.push(err('HC-08', `${t.id}: el registro TDD no tiene un RED seguido de un GREEN.`));
    } else if (!rows.some((r) => r.step === 'CHECK')) {
      ctx.findings.push(err('HC-08', `${t.id}: falta el CHECK de \`task done\`.`));
    }
    const last = rows[rows.length - 1];
    if (last && last.step === 'RED') ctx.findings.push(err('HC-08', `${t.id}: su último registro es RED; debe terminar en verde.`));
  }
  // Pruebas AT y TP de nivel U, DB o E2E presentes en tests/ con su id al inicio del título.
  const s = spec(ctx);
  const catalog = buildCatalog(ctx.repo);
  const levelOf = (id: string): string[] => {
    const ca = s?.criteria.find((c) => c.tests.includes(id));
    if (ca) return ca.level.split(/[,\s]+/).filter(Boolean);
    return catalogLevels(catalog.entries.get(id));
  };
  const wanted = unique(p.tasks.flatMap((t) => t.tests)).filter((id) => /^(AT|TP)-/.test(id) && levelOf(id).some((l) => ['U', 'DB', 'E2E'].includes(l)));
  if (wanted.length === 0) return;
  const type = ctx.state.fm.type ?? '';
  const where = type === 'harness' ? 'tests/ ni en scripts/harness/test/' : 'tests/';
  for (const id of wanted) {
    if (!hasTestTitle(ctx.repo, id, type)) ctx.findings.push(err('HC-08', `No hay en ${where} ninguna prueba cuyo título empiece por ${id}.`, `Titula la prueba «${id} …» (TEST_PLAN §1).`));
  }
}

// Si alguna prueba de las carpetas que cuentan para un cambio de ese tipo empieza por `id` (HC-08, HT-21).
export function hasTestTitle(repo: Repo, id: string, changeType: string): boolean {
  const re = new RegExp(`\\b(?:it|test|describe)(?:\\.\\w+)?\\s*\\(\\s*['"\`]${id}\\b`);
  return testCorpus(repo, changeType).some((c) => re.test(c));
}

// Pruebas de `tests/` y, en un cambio de tipo `harness`, también de `scripts/harness/test/` (DD-8 de T1-09).
function testCorpus(repo: Repo, changeType: string): string[] {
  const roots = changeType === 'harness' ? [repo.abs('tests'), repo.abs('scripts/harness/test')] : [repo.abs('tests')];
  const out: string[] = [];
  const walk = (dir: string): void => {
    if (!existsSync(dir)) return;
    for (const name of readdirSync(dir)) {
      if (name === 'node_modules' || name.startsWith('.')) continue;
      const full = join(dir, name);
      if (statSync(full).isDirectory()) walk(full);
      else if (/\.[cm]?[jt]sx?$/.test(name)) out.push(readTextIfExists(full) ?? '');
    }
  };
  for (const root of roots) walk(root);
  return out;
}

// ---------------------------------------------------------------- HC-09 y HC-10

function hc09(ctx: Ctx): void {
  // En completion y done `verify` no se puede ejecutar: el camino es `back` (a verification) y después `verify` (§3.2, §4.3).
  const id = ctx.change.id;
  const phase = ctx.state.fm.phase;
  const reverify =
    phase === 'completion'
      ? `Vuelve a verification con \`back ${id}\`, ejecuta \`verify ${id}\` sobre el código integrado y \`advance\`.`
      : phase === 'done'
        ? `Con el PR sin fusionar, vuelve a verification con \`back ${id}\`, ejecuta \`verify ${id}\` sobre el código integrado y \`advance\` dos veces (a completion y a done).`
        : `Ejecuta \`node scripts/harness/cli.ts verify ${id}\`.`;
  const text = readTextIfExists(join(ctx.change.dir, '07-verification.md'));
  if (!text) {
    ctx.findings.push(err('HC-09', 'Falta 07-verification.md.'));
    return;
  }
  let block;
  try {
    block = parseBlock(text);
  } catch (e) {
    ctx.findings.push(err('HC-09', (e as Error).message));
    return;
  }
  if (!block) {
    ctx.findings.push(err('HC-09', 'El bloque de gates está vacío.', reverify));
    return;
  }
  if (!block.clean) ctx.findings.push(err('HC-09', 'La verificación se hizo con el árbol sucio.', `Confirma en git. ${reverify}`));
  const failed = block.runs.filter((r) => r.result === 'falla');
  if (failed.length) ctx.findings.push(err('HC-09', `Gates en rojo: ${failed.map((r) => r.gate).join(', ')}.`));
  const changed = ctx.base ? diff(ctx).map((d) => d.path) : [];
  for (const g of gateSpecs(ctx.repo, ctx.change, changed)) {
    const r = block.runs.find((x) => x.gate === g.gate);
    if (!r) {
      // Un bloque anterior al gate `harness-tests` sigue valiendo si la rama no toca el harness (§6.3).
      if (g.gate === 'harness-tests' && !g.applies) continue;
      ctx.findings.push(err('HC-09', `Falta el gate ${g.gate} en el bloque.`));
    } else if (g.applies && g.available && r.result !== 'ok') ctx.findings.push(err('HC-09', `El gate ${g.gate} está disponible y aplica, pero el bloque dice «${r.result}».`, reverify));
  }
  const exists = ctx.repo.tryGit(['cat-file', '-e', `${block.commit}^{commit}`]) !== null;
  if (!exists) {
    ctx.findings.push(err('HC-09', `El commit verificado ${block.commit} no existe en este repositorio (¿se reescribió la rama?).`, reverify));
    return;
  }
  const since = (ctx.repo.tryGit(['diff', '--name-only', block.commit]) ?? '').split('\n').filter(Boolean);
  const untracked = ctx.opts.mode === 'ci' ? [] : ctx.repo.status().filter((l) => l.startsWith('??')).map((l) => l.slice(3));
  const offending = [...since, ...untracked].filter((p) => !p.startsWith('changes/') && !(REGISTRY_DOCS as readonly string[]).includes(p));
  if (offending.length) ctx.findings.push(err('HC-09', `Han cambiado ficheros después del commit verificado: ${unique(offending).slice(0, 8).join(', ')}.`, reverify));
}

const VERDICT_RE = /veredicto\s*:?\s*\**\s*:?\s*(aprobado|cambios necesarios)/gi;

function lastVerdict(text: string): string | null {
  let last: string | null = null;
  for (const m of text.matchAll(VERDICT_RE)) last = (m[1] as string).toLowerCase();
  return last;
}

function hc10(ctx: Ctx): void {
  const text = readTextIfExists(join(ctx.change.dir, '07-verification.md'));
  if (!text) return;
  const body = stripComments(text);
  const code = findSection(body, 'Revisión de código');
  const v = code ? lastVerdict(code.content) : null;
  if (v !== 'aprobado') ctx.findings.push(err('HC-10', `07-verification.md §4: el último veredicto de code-reviewer es «${v ?? 'ninguno'}».`, 'Resuelve los hallazgos bloqueantes, vuelve a pasar el subagente y registra «Veredicto: aprobado».'));
  if (code && /^\s*[-*]\s+\[ \]/m.test(code.content)) ctx.findings.push(err('HC-10', '07-verification.md §4 tiene hallazgos sin marcar como resueltos ([ ]).'));
  const sec = findSection(body, 'Revisión de seguridad');
  if (ctx.state.fm.security_review === 'required') {
    const sv = sec ? lastVerdict(sec.content) : null;
    if (sv !== 'aprobado') ctx.findings.push(err('HC-10', `security_review: required y el último veredicto de security-reviewer es «${sv ?? 'ninguno'}».`));
    if (sec && /^\s*[-*]\s+\[ \]/m.test(sec.content)) ctx.findings.push(err('HC-10', '07-verification.md §5 tiene hallazgos sin marcar como resueltos ([ ]).'));
  }
}

function acceptanceEvidence(ctx: Ctx): void {
  const s = spec(ctx);
  const text = readTextIfExists(join(ctx.change.dir, '07-verification.md'));
  if (!s || !text) return;
  const sec = findSection(stripComments(text), 'Criterios de aceptación');
  const rows = (sec ? firstTable(sec.content)?.rows : undefined) ?? [];
  for (const ca of s.criteria) {
    const row = rows.find((r) => (r[0] ?? '').trim() === ca.id);
    if (!row) ctx.findings.push(err('HC-02', `07-verification.md §2: falta ${ca.id}.`));
    else if (!(row[2] ?? '').trim() || !(row[3] ?? '').trim()) ctx.findings.push(err('HC-02', `07-verification.md §2: ${ca.id} sin resultado o sin evidencia.`));
  }
}

// ---------------------------------------------------------------- HC-11

function hc11(ctx: Ctx, checkIndex: boolean): void {
  const id = ctx.change.id;
  if (ctx.state.fm.source === 'backlog') {
    const tb = readTextIfExists(ctx.repo.abs('docs/TASK_BREAKDOWN.md'));
    if (tb === null) ctx.findings.push(warn('HC-11', 'No existe docs/TASK_BREAKDOWN.md.'));
    else {
      const start = tb.search(new RegExp(`^#{3,4}\\s+${id}\\b`, 'm'));
      if (start < 0) ctx.findings.push(err('HC-11', `TASK_BREAKDOWN no tiene la ficha de ${id}.`));
      else {
        const nl = tb.indexOf('\n', start);
        const rest = nl < 0 ? '' : tb.slice(nl + 1);
        const end = rest.search(/^#{1,4}\s/m);
        const ficha = end < 0 ? rest : rest.slice(0, end);
        if (!/\*\*Estado:\*\*\s*hecha/i.test(ficha)) ctx.findings.push(err('HC-11', `La ficha de ${id} en TASK_BREAKDOWN no tiene «**Estado:** hecha».`));
      }
    }
  }
  const s = spec(ctx);
  const tm = readTextIfExists(ctx.repo.abs('docs/TRACEABILITY_MATRIX.md'));
  if (s && tm !== null) for (const r of s.newRequirements) if (!new RegExp(`\\b${r}\\b`).test(tm)) ctx.findings.push(err('HC-11', `El requisito nuevo ${r} no aparece en TRACEABILITY_MATRIX.`));
  if (checkIndex) hcIndex(ctx, 'HC-11');
}

function hcIndex(ctx: Ctx, hc: string): void {
  const current = readTextIfExists(ctx.repo.abs(INDEX_PATH));
  if (current !== generateIndex(ctx.repo)) ctx.findings.push(err(hc, 'changes/INDEX.md no coincide con lo que genera el CLI.', 'Ejecuta `node scripts/harness/cli.ts index` y confírmalo.'));
}

// ---------------------------------------------------------------- HC-12

export function checkCommitTitle(title: string, id: string | null): string | null {
  if (/^(Merge |Revert "|fixup! |squash! |amend! )/.test(title)) return null;
  const m = COMMIT_RE.exec(title);
  if (!m) return `«${title}» no sigue \`tipo(ámbito): descripción [<id>]\` (DP-08).`;
  if (id && m[2] !== id) return `«${title}» cita ${m[2]}, pero la rama es de ${id}.`;
  return null;
}

function hc12(ctx: Ctx): void {
  for (const c of branchCommits(ctx)) {
    if (c.merge) continue;
    const problem = checkCommitTitle(c.subject, ctx.change.id);
    if (problem) ctx.findings.push(err('HC-12', `Commit ${c.sha.slice(0, 8)}: ${problem}`));
  }
  if (ctx.opts.prTitle !== undefined && ctx.opts.prTitle !== '') {
    const problem = checkCommitTitle(ctx.opts.prTitle, ctx.change.id);
    if (problem) ctx.findings.push(err('HC-12', `Título del PR: ${problem}`));
  }
}

// ---------------------------------------------------------------- HC-13, HC-14, HC-15, HC-18 (diff)

function justifiedIn07(ctx: Ctx): Set<string> {
  const text = readTextIfExists(join(ctx.change.dir, '07-verification.md'));
  if (!text) return new Set();
  const sec = findSection(stripComments(text), 'Ficheros fuera del alcance del plan');
  return new Set(sec ? codeSpans(sec.content).map((s) => s.replace(/^\.\//, '')) : []);
}

function hc13(ctx: Ctx): void {
  for (const [file, lines] of added(ctx)) {
    const isTest = TEST_FILE.test(file);
    for (const line of lines) {
      if (isTest) for (const [re, label] of WEAKEN_PATTERNS) if (re.test(line)) ctx.findings.push(err('HC-13', `${file}: añade ${label}: «${line.trim().slice(0, 80)}».`));
      if (!/\.md$/i.test(file) && PASS_WITH_NO_TESTS.test(line)) ctx.findings.push(err('HC-13', `${file}: añade la opción que permite pasar sin pruebas.`));
    }
  }
  const justified = justifiedIn07(ctx);
  for (const d of diff(ctx)) {
    if (d.status === 'D' && TEST_FILE.test(d.path) && !justified.has(d.path)) ctx.findings.push(err('HC-13', `Se borra la prueba ${d.path} sin justificarla en 07-verification.md §6.`));
  }
}

function hc14(ctx: Ctx): void {
  const ref = ctx.opts.mode === 'staged' ? ctx.base : ctx.base ? ctx.repo.mergeBase(ctx.base) : null;
  if (!ref) return;
  for (const d of diff(ctx)) {
    const p = d.status === 'R' ? (d.oldPath ?? d.path) : d.path;
    if (!/^supabase\/migrations\/.+\.sql$/.test(p)) continue;
    if (!['M', 'D', 'R'].includes(d.status)) continue;
    if (ctx.repo.tryGit(['cat-file', '-e', `${ref}:${p}`]) !== null) ctx.findings.push(err('HC-14', `${p} ya está en main y se ${d.status === 'D' ? 'borra' : 'modifica'} (DP-02).`, 'Crea una migración nueva con `supabase migration new`.'));
  }
}

const DEP_SECTIONS = ['dependencies', 'devDependencies', 'optionalDependencies', 'peerDependencies', 'overrides'] as const;
const EXACT = /^(?:\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?|npm:[^@\s]+@\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)$/;

function depsOf(json: string | null): Record<string, Record<string, string>> | null {
  if (json === null) return null;
  try {
    const pkg = JSON.parse(json) as Record<string, unknown>;
    const out: Record<string, Record<string, string>> = {};
    for (const s of DEP_SECTIONS) if (pkg[s] && typeof pkg[s] === 'object') out[s] = pkg[s] as Record<string, string>;
    return out;
  } catch {
    return null;
  }
}

function hc15(ctx: Ctx): void {
  const names = diff(ctx).map((d) => d.path);
  const pkgChanged = names.includes('package.json');
  const lockChanged = names.includes('package-lock.json');
  if (!pkgChanged && !lockChanged) return;
  const staged = ctx.opts.mode === 'staged';
  const current = staged ? ctx.repo.tryGit(['show', ':package.json']) : readTextIfExists(ctx.repo.abs('package.json'));
  const baseRev = staged ? 'HEAD' : ctx.base ? ctx.repo.mergeBase(ctx.base) : null;
  const before = baseRev ? ctx.repo.show(baseRev, 'package.json') : null;
  const cur = depsOf(current);
  if (current !== null && cur === null) {
    ctx.findings.push(err('HC-15', 'package.json no es JSON válido.'));
    return;
  }
  for (const [section, deps] of Object.entries(cur ?? {})) {
    if (section === 'peerDependencies') continue;
    for (const [name, version] of Object.entries(deps)) {
      if (typeof version !== 'string' || !EXACT.test(version)) ctx.findings.push(err('HC-15', `package.json ${section}.${name}: «${String(version)}» no es una versión exacta (sin ^ ni ~).`));
    }
  }
  const depsChanged = JSON.stringify(cur ?? {}) !== JSON.stringify(depsOf(before) ?? {}) || lockChanged;
  const allowed = ctx.state.fm.type === 'deps' || (DEPS_IDS as readonly string[]).includes(ctx.change.id);
  if (depsChanged && !allowed) ctx.findings.push(err('HC-15', `${ctx.change.id} (tipo ${ctx.state.fm.type}) cambia dependencias; solo puede hacerlo un cambio de tipo deps o T1-02 (DP-15).`, 'Abre un cambio de tipo deps para la dependencia.'));
}

function hc18(ctx: Ctx): void {
  for (const d of diff(ctx)) {
    const base = d.path.split('/').pop() ?? '';
    if (d.status !== 'D' && /^\.env(\..+)?$/.test(base) && base !== '.env.example') ctx.findings.push(err('HC-18', `${d.path}: los ficheros .env* (salvo .env.example) no se versionan.`));
  }
  for (const [file, lines] of added(ctx)) {
    const isExample = file.endsWith('.env.example');
    for (const line of lines) {
      for (const [re, label, allowedInExample] of SECRET_PATTERNS) {
        if (allowedInExample && isExample) continue;
        if (re.test(line)) ctx.findings.push(err('HC-18', `${file}: posible ${label}.`, 'Quita el valor del diff y rota la clave si era real.'));
      }
    }
  }
}

// ---------------------------------------------------------------- HC-16 y HC-17

export function docVersion(text: string | null): number[] | null {
  if (!text) return null;
  const line = text.split('\n').find((l) => /^\|\s*Estado\s*\|/.test(l));
  const m = line ? /\bv(\d+(?:\.\d+)*)/.exec(line) : null;
  return m ? (m[1] as string).split('.').map(Number) : null;
}

function greater(a: number[], b: number[]): boolean {
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const x = a[i] ?? 0;
    const y = b[i] ?? 0;
    if (x !== y) return x > y;
  }
  return false;
}

function hc16(ctx: Ctx): void {
  const s = spec(ctx);
  if (!s) return;
  ctx.findings.push(...s.errors.filter((e) => e.hc === 'HC-16'));
  for (const d of s.docs) {
    if (!(NORMATIVE_DOCS as readonly string[]).includes(d)) {
      if ((REGISTRY_DOCS as readonly string[]).includes(d)) ctx.findings.push(warn('HC-16', `03-spec.md §7 lista ${d}, que es de registro: no entra en el hash ni hace falta listarlo.`));
      else ctx.findings.push(err('HC-16', `03-spec.md §7 lista ${d}, que no es un documento normativo (§3.3.8).`));
    }
  }
  if (!ctx.base) {
    ctx.findings.push(warn('HC-16', 'Sin rama main de referencia: no se comprueba qué documentos cambian.'));
    return;
  }
  const mb = ctx.repo.mergeBase(ctx.base) ?? ctx.base;
  const modified = new Set(
    diff(ctx)
      .filter((d) => (NORMATIVE_DOCS as readonly string[]).includes(d.path))
      .map((d) => d.path),
  );
  const listed = new Set(s.docs.filter((d) => (NORMATIVE_DOCS as readonly string[]).includes(d)));
  for (const m of modified) if (!listed.has(m)) ctx.findings.push(err('HC-16', `${m} cambia en la rama pero no está en la §7 de la especificación.`, 'Añádelo a la §7 o deshaz el cambio.'));
  for (const l of listed) {
    if (!modified.has(l)) {
      ctx.findings.push(err('HC-16', `${l} está en la §7 pero no cambia en la rama.`, 'Actualízalo (con la versión subida) o quítalo de la §7.'));
      continue;
    }
    const before = docVersion(ctx.repo.show(mb, l));
    const after = docVersion(readTextIfExists(ctx.repo.abs(l)));
    const bumped = before !== null && after !== null && greater(after, before);
    const type = ctx.state.fm.type ?? '';
    if (type === 'docs' || type === 'harness') {
      if (before && !bumped) ctx.findings.push(err('HC-16', `${l}: la versión de la línea Estado no sube (${before.join('.')} → ${after?.join('.') ?? '?'}) (DEFINITION_OF_DONE §2.1).`));
    } else if (ctx.state.fm.level !== undefined && bumped) {
      // Desde la v1.5 solo `docs` y `harness` suben versión; los carriles en paralelo chocaban en la línea Estado (§3.6).
      ctx.findings.push(err('HC-16', `${l}: un cambio de tipo ${type} no sube la versión; la sube la consolidación (cambio docs) y la §7 pone «pendiente» como versión nueva.`, `Deja la línea Estado de ${l} como estaba en main.`));
    }
  }
}

function hc17(ctx: Ctx): void {
  const p = plan(ctx);
  const s = spec(ctx);
  if (!p || !ctx.base) return;
  const globs = p.tasks.flatMap((t) => t.files);
  const justified = justifiedIn07(ctx);
  const exempt = new Set<string>([...(REGISTRY_DOCS as readonly string[]), ...(s?.docs ?? [])]);
  for (const d of diff(ctx)) {
    if (d.path.startsWith(`${ctx.change.rel}/`) || exempt.has(d.path)) continue;
    if (matchesAny(d.path, globs) || justified.has(d.path)) continue;
    ctx.findings.push(err('HC-17', `${d.path} cambia y no está en los «Ficheros» del plan.`, 'Justifícalo en 07-verification.md §6 (ruta entre comillas invertidas) o, si amplía el alcance, `reopen`.'));
  }
}

// ---------------------------------------------------------------- HC-19 y HC-20

function hc19(ctx: Ctx, checkIndex: boolean): void {
  const { change, state } = ctx;
  const f = ctx.findings;
  const phase = state.fm.phase as Phase;
  let approval = null;
  try {
    approval = readApproval(change);
  } catch (e) {
    f.push(err('HC-19', (e as Error).message));
  }
  if (atLeast(phase, 'implementation') && (!approval || approval.data.decision !== 'approved')) f.push(err('HC-19', `${change.id} está en ${phase} sin 05-approval.md aprobado.`));
  const legacyRequest = (state.fm.request_plan_sha256 ?? '') !== '';
  if (phase === 'awaiting-approval' && !(state.fm.request_spec_sha256 && state.fm.requested_at && (!legacyRequest || state.fm.request_docs_sha256))) {
    f.push(err('HC-19', 'awaiting-approval sin la solicitud (hash de criterios y requested_at; los tres hashes si es antigua) en state.md.'));
  }
  let log: TddRow[] = [];
  try {
    log = readTddLog(change);
  } catch (e) {
    f.push(err('HC-19', (e as Error).message));
  }
  const taskIds = new Set(state.tasks.map((t) => t.id));
  for (const r of log) if (!taskIds.has(r.task)) f.push(err('HC-19', `06-tdd-log.md fila ${r.n}: ${r.task} no está en state.md.`));
  for (const t of state.tasks) {
    if ((t.status === 'red' || t.status === 'green') && !log.some((r) => r.task === t.id)) f.push(err('HC-19', `${t.id} está en ${t.status} sin registros en 06-tdd-log.md.`));
    if (t.status === 'done' && !log.some((r) => r.task === t.id && r.step === 'CHECK')) f.push(err('HC-19', `${t.id} está en done sin el CHECK de \`task done\`.`));
  }
  const active = state.tasks.filter((t) => ['in-progress', 'red', 'green'].includes(t.status));
  if (active.length > 1) f.push(err('HC-19', `Hay ${active.length} tareas en curso (${active.map((t) => t.id).join(', ')}); solo puede haber una.`));
  const cur = state.fm.current_task;
  if (cur && !active.some((t) => t.id === cur)) f.push(err('HC-19', `current_task es ${cur}, pero no está en curso.`));
  if (!cur && active.length === 1) f.push(err('HC-19', `${active[0]?.id} está en curso pero current_task está vacío.`));
  if (atLeast(phase, 'awaiting-approval')) {
    const p = plan(ctx);
    if (p && p.errors.length === 0) {
      const planIds = p.tasks.map((t) => t.id);
      const stateIds = state.tasks.map((t) => t.id);
      if (!atLeast(phase, 'implementation')) {
        if (planIds.join(',') !== stateIds.join(',')) f.push(err('HC-19', `Las tareas de state.md (${stateIds.join(',') || 'ninguna'}) no coinciden con las del plan (${planIds.join(',')}).`));
      } else {
        // El plan se ajusta tras la aprobación (§3.3.4): puede tener más tareas que el estado hasta `task start`.
        const extra = stateIds.filter((id) => !planIds.includes(id));
        if (extra.length) f.push(err('HC-19', `state.md tiene tareas que no están en el plan: ${extra.join(', ')}.`, 'Restaura la tarea en el plan o, si estaba pendiente, ejecuta `task start` para sincronizar.'));
        const absent = planIds.filter((id) => !stateIds.includes(id));
        if (absent.length && atLeast(phase, 'verification')) f.push(err('HC-19', `Desde verification, todas las tareas del plan deben estar en state.md; faltan ${absent.join(', ')}.`));
      }
    }
  }
  const ver = readTextIfExists(join(change.dir, '07-verification.md'));
  if (ver) {
    try {
      parseBlock(ver);
    } catch (e) {
      f.push(err('HC-19', (e as Error).message));
    }
  }
  if (checkIndex) hcIndex(ctx, 'HC-19');
}

// ---------------------------------------------------------------- orquestación

function exitArtifactsBefore(phase: Phase, level?: string): string[] {
  const out: string[] = [];
  for (const p of PHASES) {
    if (p === 'cancelled' || phaseIndex(p) >= phaseIndex(phase)) break;
    const a = EXIT_ARTIFACT[p];
    // En el nivel ligero la única definición es 03-spec.md (§3.6).
    if (a && (level !== 'light' || a === '03-spec.md' || phaseIndex(p) > phaseIndex('planning'))) out.push(a);
  }
  return out;
}

export function runChecks(repo: Repo, change: ChangeRef, opts: CheckOptions): Finding[] {
  let state: State;
  try {
    state = loadState(change.dir);
  } catch (e) {
    return [err((e as HarnessError).hc ?? 'HC-01', (e as Error).message)];
  }
  let base: string | null = null;
  try {
    base = opts.mode === 'staged' ? repo.baseRef(opts.base) : repo.baseRef(opts.base);
  } catch (e) {
    return [err('HC-07', (e as Error).message)];
  }
  const ctx: Ctx = { repo, change, state, opts, base, findings: [] };
  const phase = state.fm.phase as Phase;
  const f = ctx.findings;

  if (opts.mode === 'advance') {
    const from = opts.from ?? phase;
    hc01(ctx);
    hc19(ctx, false);
    const artifact = EXIT_ARTIFACT[from];
    if (artifact) hc02(ctx, artifact);
    switch (from) {
      case 'impact':
        hc03(ctx, ['01-discovery.md', '02-impact.md']);
        break;
      case 'specification':
        hc03(ctx, ['03-spec.md']);
        if (state.fm.level === 'light') {
          hc04(ctx);
          hc05(ctx);
          hc21(ctx);
        }
        hc16(ctx);
        break;
      case 'planning':
        hc03(ctx, ['04-plan.md']);
        hc04(ctx);
        hc05(ctx);
        hc16(ctx);
        break;
      case 'implementation': {
        hc06(ctx);
        hc08(ctx);
        // Todas las tareas del plan vigente, también las aún no sincronizadas, deben estar hechas (§3.3.4).
        const p = plan(ctx);
        if (p) {
          const notDone = p.tasks.filter((t) => state.tasks.find((x) => x.id === t.id)?.status !== 'done').map((t) => t.id);
          if (notDone.length) f.push(err('HC-19', `No se pasa a verification: faltan por terminar las tareas ${notDone.join(', ')}.`, 'Ciérralas con `task done` (las nuevas del plan se sincronizan con `task start`).'));
        }
        break;
      }
      case 'verification':
        hc06(ctx);
        hc09(ctx);
        hc10(ctx);
        acceptanceEvidence(ctx);
        hc17(ctx);
        break;
      case 'completion':
        hc11(ctx, false);
        break;
      default:
        break;
    }
    if (!ADVANCE_NEXT[from]) f.push(err('HC-01', `No se avanza desde ${from} con \`advance\`.`));
    return f;
  }

  if (opts.mode === 'stop') {
    hc01(ctx);
    hc19(ctx, false);
    return f;
  }

  if (opts.mode === 'staged') {
    hc01(ctx);
    hc19(ctx, true);
    const stagedCode = diff(ctx).filter((d) => CODE_ZONES.includes(classify(d.path, change.id).zone));
    if (stagedCode.length) {
      if (!atLeast(phase, 'implementation') || phase === 'cancelled') {
        f.push(err('HC-06', `Hay código, pruebas, configuración o harness en el índice (${stagedCode[0]?.path}…) y ${change.id} está en ${phase}.`, 'Solo se confirma código tras la aprobación de Dani.'));
      } else {
        hc06(ctx);
        const rel = `${change.rel}/05-approval.md`;
        const inHead = repo.show('HEAD', rel);
        const work = readTextIfExists(repo.abs(rel));
        if (inHead === null || (work !== null && inHead.replace(/\r\n/g, '\n').trimEnd() !== work.trimEnd())) {
          f.push(err('HC-06', 'La aprobación vigente no está confirmada en HEAD (adelanto de HC-07).', `Confirma primero solo ${rel} y state.md: \`git commit -m "chore(<ámbito>): aprobación registrada [${change.id}]"\`.`));
        }
      }
    }
    hc13(ctx);
    hc14(ctx);
    hc15(ctx);
    hc18(ctx);
    return f;
  }

  // change y ci: lo que corresponde a la fase en la que está el cambio.
  hc01(ctx);
  hc19(ctx, true);
  if (phase === 'cancelled') {
    if (opts.ready) f.push(err('HC-20', `${change.id} está cancelado; no se fusiona.`));
    return f;
  }
  const done = exitArtifactsBefore(phase, state.fm.level);
  for (const a of done) hc02(ctx, a);
  hc03(ctx, done.filter((a) => a.startsWith('0') && Number(a[1]) <= 4));
  if (atLeast(phase, 'awaiting-approval')) {
    hc04(ctx);
    hc05(ctx);
    hc16(ctx);
    hc21(ctx);
  }
  if (atLeast(phase, 'implementation')) hc06(ctx);
  if (opts.mode === 'ci') hc07(ctx);
  if (atLeast(phase, 'verification')) hc08(ctx);
  if (atLeast(phase, 'completion')) {
    hc09(ctx);
    hc10(ctx);
    acceptanceEvidence(ctx);
    hc17(ctx);
  }
  if (phase === 'done') hc11(ctx, true);
  hc12(ctx);
  hc13(ctx);
  hc14(ctx);
  hc15(ctx);
  hc18(ctx);
  if (opts.ready && phase !== 'done') f.push(err('HC-20', `${change.id} está en ${phase}; para fusionar debe estar en done.`));
  return f;
}

export function formatFindings(findings: readonly Finding[]): string {
  if (findings.length === 0) return 'Sin incidencias.';
  return findings.map((x) => `${x.level === 'error' ? '✗' : '!'} ${x.hc} ${x.message}${x.fix ? `\n    → ${x.fix}` : ''}`).join('\n');
}

export function hasErrors(findings: readonly Finding[]): boolean {
  return findings.some((x) => x.level === 'error');
}
