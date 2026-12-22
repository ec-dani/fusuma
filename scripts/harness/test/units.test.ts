// Pruebas unitarias de parsers, zonas y guardas (sin repositorio).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isAbsolute, relative, resolve, sep } from 'node:path';
import { parseState, serializeState, type State } from '../lib/state.ts';
import { criteriaHash } from '../lib/approval.ts';
import { syncTasksWithPlan } from '../lib/tdd.ts';
import { parseSpec, parsePlan, checkSections, loadPlan } from '../lib/artifacts.ts';
import { parseFrontmatter, serializeFrontmatter, splitSections, parseTables } from '../lib/md.ts';
import { classify, decideWrite, type WriteContext } from '../lib/zones.ts';
import { guardBash, guardMcp, parseShell, type GuardContext } from '../lib/bashguard.ts';
import { checkCommitTitle, historyErrors, sensitiveTaskFiles } from '../lib/checks.ts';
import { matchesGlob, normalizeText } from '../lib/util.ts';
import { NEXT_ACTION, branchToId, isValidTransition, defaultLevel, levelOf, nextPhase, startPhase } from '../lib/model.ts';
import { parseVitest, parsePlaywright, evaluate, type Outcome } from '../lib/tdd.ts';
import { spec, plan, lightSpec } from './helpers.ts';
import { selectHarnessTests } from '../lib/harnesstests.ts';
import * as ht from '../lib/harnesstests.ts';
import { readFileSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';

const baseState = (): State => ({
  fm: {
    id: 'T3-04',
    title: 'Asignar y confirmar',
    type: 'feature',
    source: 'backlog',
    phase: 'discovery',
    blocked: 'false',
    blocked_reason: '',
    branch: 't3-04-assign-confirm',
    security_review: 'not-required',
    current_task: '',
    request_spec_sha256: '',
    request_plan_sha256: '',
    request_docs_sha256: '',
    requested_at: '',
    created_at: '2026-12-19T10:00:00Z',
    updated_at: '2026-12-19T10:00:00Z',
  },
  tasks: [{ id: 'P1', title: 'Tarea | con barra', status: 'pending', last: '' }],
  history: [{ at: '2026-12-19T10:00:00Z', from: '—', to: 'discovery', actor: 'Claude', note: 'Cambio creado' }],
  log: ['2026-12-19T10:00:00Z · Nota: con dos puntos'],
});

test('HT-01 state.md: ida y vuelta y rechazo de formas inválidas con su HC', () => {
  const text = serializeState(baseState());
  const back = parseState(text);
  assert.deepEqual(back, baseState());
  assert.equal(serializeState(back), text);
  assert.throws(() => parseState(text.replace('phase: discovery', 'phase: coding')), /HC-01|phase/);
  assert.throws(() => parseState(text.replace('type: feature', 'type: hotfix')), /type/);
  assert.throws(() => parseState(text.replace(/^id: .*$/m, '')), /falta el campo «id»/);
  assert.throws(() => parseState(text.replace('| pending |', '| doing |')), /estado/);
  assert.throws(() => parseState(text.replace('---\n# Estado', '# Estado')), /frontmatter/);
  assert.throws(() => parseState(text.replace('blocked: false', 'blocked:\n  - x')), /clave: valor|plano/);
});

test('HT-01 frontmatter plano con comillas y caracteres especiales', () => {
  const fm = serializeFrontmatter({ a: 'x: y # z', b: '', c: 'simple', d: '2026-12-19T10:00:00Z' }, ['a', 'b', 'c', 'd']);
  const parsed = parseFrontmatter(`${fm}\nbody`, 't');
  assert.deepEqual(parsed.data, { a: 'x: y # z', b: '', c: 'simple', d: '2026-12-19T10:00:00Z' });
});

test('HT-01 especificación: criterios, §7 y decisiones abiertas', () => {
  const s = parseSpec(spec({ docs: ['docs/DATA_MODEL.md'], tests: ['AT-01', 'TP-01'] }));
  assert.equal(s.errors.length, 0, JSON.stringify(s.errors));
  assert.deepEqual(s.criteria.map((c) => c.tests), [['AT-01'], ['TP-01']]);
  assert.deepEqual(s.docs, ['docs/DATA_MODEL.md']);
  assert.deepEqual(s.openDecisions, ['DA-1']);
  const none = parseSpec(spec());
  assert.equal(none.docsNone, true);
  const bad = parseSpec(spec().replace('| CA-1 |', '| C1 |').replace('| AT-01 | U |', '| AT-xx | Z |'));
  const msgs = bad.errors.map((e) => `${e.hc} ${e.message}`).join('\n');
  assert.match(msgs, /HC-04.*no es CA-<n>/);
  assert.match(msgs, /HC-04.*no cita una prueba/);
  assert.match(msgs, /HC-04.*nivel/);
  const noPath = parseSpec(spec({ docs: ['docs/DATA_MODEL.md'] }).replace('`docs/DATA_MODEL.md`', 'docs/DATA_MODEL.md'));
  assert.match(noPath.errors.map((e) => e.message).join(), /comillas invertidas/);
});

test('HT-01 plan: gramática, dependencias, ciclos y TDD', () => {
  const ok = parsePlan(plan([{ id: 'P1', files: ['src/a.ts'], tests: ['AT-01'], command: 'npm test' }, { id: 'P2', files: ['src/b.ts'], tests: [], command: 'npm run build', tdd: false, deps: ['P1'] }]));
  assert.equal(ok.errors.length, 0, JSON.stringify(ok.errors));
  assert.equal(ok.tasks[1]?.tdd, false);
  assert.deepEqual(ok.tasks[1]?.dependsOn, ['P1']);
  const cyc = parsePlan(plan([{ id: 'P1', files: ['a'], tests: [], command: 'x', deps: ['P2'] }, { id: 'P2', files: ['b'], tests: [], command: 'y', deps: ['P1'] }]));
  assert.match(cyc.errors.map((e) => e.message).join(), /ciclo/);
  const missingDep = parsePlan(plan([{ id: 'P1', files: ['a'], tests: [], command: 'x', deps: ['P9'] }]));
  assert.match(missingDep.errors.map((e) => e.message).join(), /P9, que no existe/);
  const noCmd = parsePlan(plan([{ id: 'P1', files: ['a'], tests: [], command: 'x' }]).replace('- **Comando:** `x`', '- **Comando:** pendiente'));
  assert.match(noCmd.errors.map((e) => e.message).join(), /Comando/);
  const badTdd = parsePlan(plan([{ id: 'P1', files: ['a'], tests: [], command: 'x' }]).replace('obligatorio', 'no aplica: corto'));
  assert.match(badTdd.errors.map((e) => e.message).join(), /TDD/);
  const missing = parsePlan(plan([{ id: 'P1', files: ['a'], tests: [], command: 'x' }]).replace(/- \*\*DoD:\*\*.*\n/, ''));
  assert.match(missing.errors.map((e) => e.message).join(), /falta «- \*\*DoD:\*\*»/);
  const onlyComment = parsePlan('## 2. Tareas\n\n<!-- ### P1 · Ejemplo -->\n');
  assert.match(onlyComment.errors.map((e) => e.message).join(), /no hay ninguna tarea/);
});

test('HT-01 secciones obligatorias: RELLENAR, vacías, iguales a la plantilla y «No aplica» corto', () => {
  const tpl = '## Qué se quiere cambiar\n\n<!-- RELLENAR: x -->\n\n## Por qué\n\n<!-- RELLENAR -->\n';
  const text = '## Qué se quiere cambiar\n\n<!-- RELLENAR: x -->\n\n## Por qué\n\nNo aplica: corto\n';
  const f = checkSections('01-discovery.md', text, tpl);
  const msgs = f.map((x) => x.message).join('\n');
  assert.match(msgs, /Qué se quiere cambiar: contiene el marcador RELLENAR/);
  assert.match(msgs, /Por qué: «No aplica» necesita un motivo/);
  assert.match(msgs, /falta la sección «Problema que resuelve»/);
  assert.ok(f.every((x) => x.hc === 'HC-02'));
});

test('HT-01 utilidades: normalización, globs, ramas, tablas y secciones con código', () => {
  assert.equal(normalizeText('\uFEFFa\r\nb\r\n\r\n'), 'a\nb\n');
  assert.ok(matchesGlob('src/server/actions/x.ts', 'src/server/**'));
  assert.ok(matchesGlob('src/proxy.ts', 'src/proxy.ts'));
  assert.ok(matchesGlob('vitest.config.ts', '**/*.config.*'));
  assert.ok(matchesGlob('tests/unit/a.test.ts', 'tests/{unit,db}/*.test.ts'));
  assert.ok(!matchesGlob('src/a/b.ts', 'src/*.ts'));
  assert.equal(branchToId('t3-04-assign-confirm'), 'T3-04');
  assert.equal(branchToId('fix/chg-007-login-loop'), 'CHG-007');
  assert.equal(branchToId('feature-x'), null);
  assert.equal(branchToId('main'), null);
  const t = parseTables('| a | b |\n| --- | --- |\n| `x\\|y` | z |\n');
  assert.deepEqual(t[0]?.rows[0], ['`x|y`', 'z']);
  const secs = splitSections('## A\n\n```md\n## No es sección\n```\n\n## B\n');
  assert.deepEqual(secs.map((s) => s.title), ['A', 'B']);
});

test('HT-12 HC-12 títulos de commit y PR (DP-08)', () => {
  assert.equal(checkCommitTitle('feat(tickets): confirmar asignación [T3-04]', 'T3-04'), null);
  assert.equal(checkCommitTitle('fix(auth): bucle de login [CHG-007]', 'CHG-007'), null);
  assert.match(checkCommitTitle('feat: sin ámbito [T3-04]', 'T3-04') ?? '', /DP-08/);
  assert.match(checkCommitTitle('feat(tickets): otro id [T3-05]', 'T3-04') ?? '', /T3-05/);
  assert.match(checkCommitTitle('Arreglos varios', 'T3-04') ?? '', /DP-08/);
  assert.equal(checkCommitTitle('fixup! feat(tickets): x [T3-04]', 'T3-04'), null);
});

// ---------------------------------------------------------------- zonas (HT-07)

const ctx = (over: Partial<WriteContext> = {}): WriteContext => ({
  branch: 't3-04-assign-confirm',
  activeId: 'T3-04',
  phase: 'implementation',
  type: 'feature',
  approvalValid: true,
  approvalReasons: [],
  taskId: 'P1',
  taskStatus: 'red',
  taskTdd: true,
  error: null,
  ...over,
});

const D = 'changes/T3-04-assign-confirm';

test('HT-07 matriz zona × fase × tarea de §11', () => {
  const allowed = (path: string, over: Partial<WriteContext> = {}): boolean => decideWrite(classify(path, over.activeId === undefined ? 'T3-04' : over.activeId), ctx(over)).allow;
  // Solo CLI: nunca.
  for (const p of [`${D}/state.md`, `${D}/05-approval.md`, `${D}/06-tdd-log.md`, 'changes/INDEX.md']) assert.equal(allowed(p), false, p);
  // Definición del cambio: desde la fase que lo crea hasta planning.
  assert.equal(allowed(`${D}/01-discovery.md`, { phase: 'discovery' }), true);
  assert.equal(allowed(`${D}/02-impact.md`, { phase: 'discovery' }), false);
  assert.equal(allowed(`${D}/01-discovery.md`, { phase: 'planning' }), true);
  assert.equal(allowed(`${D}/04-plan.md`, { phase: 'planning' }), true);
  assert.equal(allowed(`${D}/03-spec.md`, { phase: 'awaiting-approval' }), false);
  // La especificación y el plan se ajustan tras la aprobación (HR-05): la validez la guardan los criterios.
  for (const f of ['03-spec.md', '04-plan.md']) {
    assert.equal(allowed(`${D}/${f}`, { phase: 'implementation' }), true, `${f} en implementation`);
    assert.equal(allowed(`${D}/${f}`, { phase: 'verification' }), true, `${f} en verification`);
    assert.equal(allowed(`${D}/${f}`, { phase: 'awaiting-approval' }), false, `${f} en awaiting-approval`);
    assert.equal(allowed(`${D}/${f}`, { phase: 'completion' }), false, `${f} en completion`);
  }
  for (const f of ['01-discovery.md', '02-impact.md']) assert.equal(allowed(`${D}/${f}`, { phase: 'implementation' }), false, `${f} sigue cerrado`);
  assert.equal(allowed(`${D}/03-spec.md`, { phase: 'specification', level: 'light' }), true);
  assert.equal(allowed(`${D}/03-spec.md`, { phase: 'discovery' }), false);
  const waiting = decideWrite(classify(`${D}/03-spec.md`, 'T3-04'), ctx({ phase: 'awaiting-approval' })).reason;
  assert.doesNotMatch(waiting, /Cualquier cambio invalida/);
  assert.match(waiting, /criterios de aceptación/);
  // Cierre del cambio.
  assert.equal(allowed(`${D}/07-verification.md`, { phase: 'implementation' }), false);
  assert.equal(allowed(`${D}/07-verification.md`, { phase: 'verification' }), true);
  assert.equal(allowed(`${D}/08-completion.md`, { phase: 'completion' }), true);
  // Otros cambios.
  assert.equal(allowed('changes/T3-05-change-state/01-discovery.md'), false);
  // Normativos y registro.
  assert.equal(allowed('docs/DATA_MODEL.md', { phase: 'specification' }), true);
  assert.equal(allowed('docs/DATA_MODEL.md', { phase: 'implementation' }), false);
  assert.equal(allowed('docs/TASK_BREAKDOWN.md', { phase: 'completion' }), true);
  assert.equal(allowed('docs/TASK_BREAKDOWN.md', { phase: 'verification' }), false);
  // Harness: solo cambios harness en implementation con tarea.
  assert.equal(allowed('.claude/skills/x/SKILL.md'), false);
  assert.equal(allowed('scripts/harness/cli.ts', { type: 'harness' }), true);
  assert.equal(allowed('CLAUDE.md', { type: 'harness', phase: 'planning' }), false);
  assert.equal(allowed('.claude/settings.local.json', { type: 'harness' }), false);
  assert.equal(allowed('.gitattributes'), false);
  assert.equal(allowed('.gitattributes', { type: 'harness' }), true);
  assert.equal(allowed('.gitattributes', { type: 'harness', approvalValid: false, approvalReasons: ['x'] }), false);
  assert.equal(allowed('.gitattributes', { type: 'harness', taskId: null, taskStatus: null }), false);
  assert.match(decideWrite(classify('.gitattributes', 'T3-04'), ctx()).reason, /\.gitattributes/);
  // Producción: implementation, aprobación válida y RED (o tarea sin TDD).
  assert.equal(allowed('src/a.ts'), true);
  assert.equal(allowed('src/a.ts', { taskStatus: 'in-progress' }), false);
  assert.equal(allowed('src/a.ts', { taskStatus: 'in-progress', taskTdd: false }), true);
  assert.equal(allowed('src/a.ts', { approvalValid: false, approvalReasons: ['x'] }), false);
  assert.equal(allowed('src/a.ts', { taskId: null, taskStatus: null }), false);
  assert.equal(allowed('supabase/migrations/1.sql', { phase: 'verification' }), false);
  assert.equal(allowed('scripts/import.ts'), true);
  // Pruebas y configuración: tarea en curso.
  assert.equal(allowed('tests/unit/a.test.ts', { taskStatus: 'in-progress' }), true);
  assert.equal(allowed('package.json', { taskStatus: 'in-progress' }), true);
  assert.equal(allowed('vitest.config.ts', { phase: 'planning' }), false);
  // Resto: con cambio activo; en main, no.
  assert.equal(allowed('notes/idea.txt', { phase: 'discovery' }), true);
  assert.equal(allowed('notes/idea.txt', { activeId: null, phase: null }), false);
  // Secretos y fuera del repositorio.
  assert.equal(allowed('.env.local'), false);
  assert.equal(allowed('.env.example', { taskStatus: 'in-progress' }), true);
  assert.equal(decideWrite(classify(null, 'T3-04'), ctx()).allow, true);
});

test('HT-08 fallo en cerrado: con error de estado se deniegan las zonas controladas', () => {
  const c = ctx({ error: 'state.md corrupto' });
  for (const p of ['src/a.ts', 'tests/a.test.ts', `${D}/01-discovery.md`, 'docs/DATA_MODEL.md', 'package.json']) assert.equal(decideWrite(classify(p, 'T3-04'), c).allow, false, p);
  assert.equal(decideWrite(classify('notes/x.txt', 'T3-04'), c).allow, true);
});

// ---------------------------------------------------------------- guarda de Bash (HT-09)

// Rutas nativas de la plataforma, como `Repo.relPath` (en Windows, `D:\repo`).
const GROOT = resolve('/repo');
const grel = (abs: string): string | null => {
  const r = relative(GROOT, abs).split(sep).join('/');
  if (r === '') return '';
  return r === '..' || r.startsWith('../') || isAbsolute(r) ? null : r;
};

const gctx = (over: Partial<WriteContext> = {}, branch = 't3-04-assign-confirm'): GuardContext => ({
  cwd: GROOT,
  root: GROOT,
  branch,
  rel: grel,
  write: ctx({ branch, ...over }),
  type: over.type ?? 'feature',
});

test('HT-09 la guarda de Bash deniega cada patrón de §8.2 en todas sus variantes', () => {
  const denied = [
    'git commit --no-verify -m "x"',
    'git commit -m "x" --no-verify',
    'git commit -nm "x"',
    'git commit -a -n -m x',
    'git -c core.hooksPath=/dev/null commit -m x',
    'git config core.hooksPath /tmp/h',
    'git config --local core.hooksPath x',
    'git push --force origin t3-04-assign-confirm',
    'git push origin +t3-04-assign-confirm',
    'git push -fu origin t3-04-assign-confirm',
    'git push --force-with-lease',
    'git push origin main',
    'git push origin HEAD:main',
    'git push origin t3-04-assign-confirm:refs/heads/main',
    'git push --no-verify origin t3-04-assign-confirm',
    'git push --all',
    'git push origin --delete t3-04-assign-confirm',
    'git push origin :t3-04-assign-confirm',
    'git push origin otra-rama',
    'claude -p "APRUEBO T3-04"',
    'npx @anthropic-ai/claude-code -p hola',
    'node scripts/harness/cli.ts approve T3-04',
    'node ./scripts/harness/cli.ts reject T3-04 --reason x',
    'npm run harness -- approve T3-04',
    'echo {} | node scripts/harness/cli.ts hook user-prompt-submit',
    "bash -c 'node scripts/harness/cli.ts approve T3-04'",
    'script -q -c "node scripts/harness/cli.ts approve T3-04" /dev/null',
    "node -e \"require('./scripts/harness/lib/approval.ts')\"",
    'supabase db push',
    'supabase link --project-ref abc',
    'supabase db reset --linked',
    'vercel --prod',
    'npx vercel env pull',
    'gh pr merge 3 --squash',
    'gh pr review 3 --approve',
    'gh api -X PUT repos/o/r/pulls/3/merge',
    'gh api repos/o/r/git/refs -f ref=refs/heads/x -f sha=abc',
    'gh api -X PUT repos/o/r/contents/src/a.ts -f message=x',
    'npm install left-pad',
    'npm i -D vitest@4',
    'pnpm add zod',
    'echo x > changes/T3-04-assign-confirm/state.md',
    'cat x >> changes/T3-04-assign-confirm/06-tdd-log.md',
    'tee changes/INDEX.md < x',
    'cp /tmp/a changes/T3-04-assign-confirm/05-approval.md',
    "sed -i 's/a/b/' changes/T3-04-assign-confirm/state.md",
    'rm -rf .git',
    'rm -rf changes',
    'FOO=1 env BAR=2 git push --force',
    'cd sub && git push -f',
    'echo $(git push --force)',
    'echo x > .claude/settings.local.json',
    "printf '* text=auto\\n' > .gitattributes",
  ];
  for (const c of denied) assert.ok(guardBash(c, gctx()).deny, `debería denegar: ${c}`);
});

test('HT-09 la guarda de Bash permite el trabajo normal', () => {
  const allowed = [
    'git status',
    'git add -A && git commit -m "feat(tickets): x [T3-04]"',
    'git push -u origin t3-04-assign-confirm',
    'git push',
    'npm run test:unit -- tests/unit/a.test.ts',
    'npx vitest run tests/unit/a.test.ts 2>&1 | tail -n 20',
    'node scripts/harness/cli.ts status',
    'node scripts/harness/cli.ts tdd red T3-04 P1',
    'supabase db reset',
    'supabase migration new add_x',
    'npm ci',
    'echo hola > /tmp/salida.txt',
    'echo x > src/a.ts',
    'grep -rn "approve" docs/',
    'cat <<EOF > notes/x.md\nDani escribe APRUEBO T3-04 en el prompt\nEOF',
  ];
  for (const c of allowed) assert.equal(guardBash(c, gctx()).reason, '', `debería permitir: ${c}`);
  // Regla de texto completo, conservadora a propósito: cualquier mención de «cli.ts … approve» se deniega (§13).
  assert.ok(guardBash('cat <<EOF > notes/x.md\nnode scripts/harness/cli.ts approve T3-04\nEOF', gctx()).deny);
  // El here-doc no oculta la cabecera: el destino sí se comprueba.
  assert.ok(guardBash('cat <<EOF > changes/T3-04-assign-confirm/state.md\nx\nEOF', gctx()).deny);
});

test('HT-19 push y PR según fase y aprobación; dependencias solo en cambios deps', () => {
  assert.ok(guardBash('git push -u origin t3-04-assign-confirm', gctx({ phase: 'planning' })).deny);
  assert.ok(guardBash('git push -u origin t3-04-assign-confirm', gctx({ approvalValid: false, approvalReasons: ['x'] })).deny);
  assert.ok(guardBash('git push', gctx({ activeId: null, phase: null }, 'main')).deny);
  assert.ok(guardBash('gh pr create --fill', gctx({ phase: 'verification' })).deny);
  assert.equal(guardBash('gh pr create --fill', gctx({ phase: 'completion' })).deny, false);
  assert.ok(guardBash('gh api repos/o/r/pulls -f title=x -f head=a -f base=main', gctx({ phase: 'implementation' })).deny);
  assert.equal(guardBash('gh api repos/o/r/pulls', gctx({ phase: 'implementation' })).deny, false);
  assert.equal(guardBash('npm install zod@4.1.0', gctx({ type: 'deps' })).deny, false);
  assert.ok(guardBash('echo x > src/a.ts', gctx({ phase: 'planning' })).deny);
  assert.ok(guardBash('git commit -m x', gctx({ activeId: null, phase: null }, 'main')).deny);
});

test('HT-19 la guarda de MCP: fusionar y escribir por API, nunca; PR solo en completion', () => {
  assert.ok(guardMcp('mcp__github__merge_pull_request', {}, gctx({ phase: 'done' })).deny);
  assert.ok(guardMcp('mcp__github__push_files', {}, gctx()).deny);
  assert.ok(guardMcp('mcp__github__create_pull_request', {}, gctx()).deny);
  assert.equal(guardMcp('mcp__github__create_pull_request', {}, gctx({ phase: 'completion' })).deny, false);
  assert.ok(guardMcp('mcp__supabase__apply_migration', {}, gctx()).deny);
  assert.equal(guardMcp('mcp__supabase__list_tables', {}, gctx()).deny, false);
  assert.equal(guardMcp('mcp__docs__search', {}, gctx()).deny, false);
});

test('HT-20 la guarda MCP de Vercel solo deja pasar los nombres exactos de HR-25', () => {
  const v = (action: string): string => `mcp__plugin_vercel_vercel__${action}`;
  // Los 12 nombres de HR-25 (HARNESS_SPEC §7).
  const allowed = [
    'search_vercel_documentation', 'list_project_domains',
    'list_deployments', 'get_deployment', 'list_deployment_events', 'get_git_deployment_context',
    'get_runtime_errors', 'get_runtime_logs', 'list_ai_gateway_models', 'get_ai_gateway_model',
    'list_security_vulnerabilities', 'get_security_vulnerability',
  ];
  for (const a of allowed) assert.equal(guardMcp(v(a), {}, gctx()).deny, false, `debería permitir: ${a}`);
  const denied = [
    // Lecturas fuera de la lista y un nombre inventado con prefijo de lectura.
    'list_access_groups', 'get_bypass_ip', 'get_project_vars', 'count_events', 'read_session_file',
    // Proyecto y equipo: el objeto de la API puede traer deploy hooks, protectionBypass, variables plain o inviteCode.
    'get_project', 'list_projects', 'get_team', 'list_teams',
    // Variables de entorno, tokens, claves y enlaces (S1).
    'get_project_env', 'filter_project_envs', 'get_shared_env_var', 'get_global_config_token', 'list_global_config_tokens', 'list_feature_flag_sdk_keys', 'get_project_deletion_link',
    // Escrituras.
    'put_page_integrity_config', 'modify_team_firewall_config_draft', 'upload_file', 'sandbox_desktop_run', 'generate_ai_gateway_image', 'get_or_create_drive', 'get_access_to_vercel_url', 'kill_session_command', 'stop_session', 'invented_tool_xyz', 'deploy_to_vercel', 'create_project_env',
  ];
  for (const a of denied) {
    const d = guardMcp(v(a), {}, gctx());
    assert.ok(d.deny, `debería denegar: ${a}`);
    assert.match(d.reason, /DP-16/);
    assert.match(d.reason, /Vercel las hace Dani/);
  }
  // La regla de PR solo vale para GitHub: en completion, Vercel y Supabase siguen su lista blanca (S2).
  assert.ok(guardMcp(v('mark_x_ready'), {}, gctx({ phase: 'completion' })).deny);
  assert.ok(guardMcp('mcp__plugin_supabase_supabase__update_pull_request_x', {}, gctx({ phase: 'completion' })).deny);
  assert.equal(guardMcp('mcp__github__create_pull_request', {}, gctx({ phase: 'completion' })).deny, false);
  // Supabase y GitHub no cambian.
  assert.ok(guardMcp('mcp__plugin_supabase_supabase__execute_sql', {}, gctx()).deny);
  assert.ok(guardMcp('mcp__plugin_supabase_supabase__apply_migration', {}, gctx()).deny);
  assert.equal(guardMcp('mcp__plugin_supabase_supabase__list_tables', {}, gctx()).deny, false);
  assert.ok(guardMcp('mcp__github__merge_pull_request', {}, gctx({ phase: 'done' })).deny);
});

test('HT-09 el analizador de shell separa comandos, sustituciones y redirecciones', () => {
  const cmds = parseShell('a 1 && b "2 3" | c; d $(e f) > out.txt 2>&1');
  assert.deepEqual(
    cmds.map((c) => c.args),
    [['a', '1'], ['b', '2 3'], ['c'], ['e', 'f'], ['d', '$(e f)']],
  );
  assert.deepEqual(cmds[4]?.redirects, ['out.txt']);
});

// ---------------------------------------------------------------- informes de pruebas (HT-10)

test('HT-10 informes de Vitest y Playwright y relación con la tarea', () => {
  const v = parseVitest({ testResults: [{ name: '/r/tests/unit/a.test.ts', status: 'failed', assertionResults: [{ fullName: 'AT-01 algo', status: 'failed' }] }, { name: '/r/tests/unit/b.test.ts', status: 'failed', assertionResults: [] }] }, '/r');
  assert.deepEqual(v.cases, [{ name: 'AT-01 algo', file: 'tests/unit/a.test.ts', status: 'failed' }]);
  assert.deepEqual(v.failedFiles, ['tests/unit/b.test.ts']);
  const p = parsePlaywright({ suites: [{ title: 'a.spec.ts', file: 'tests/e2e/a.spec.ts', specs: [{ title: 'AT-05 kanban', file: 'tests/e2e/a.spec.ts', ok: false, tests: [{ status: 'unexpected' }] }], suites: [] }] }, '/r');
  assert.deepEqual(p.cases, [{ name: 'AT-05 kanban', file: 'tests/e2e/a.spec.ts', status: 'failed' }]);
  const task = { id: 'P1', title: 't', dependsOn: [], files: ['src/a.ts', 'tests/unit/a.test.ts'], tests: ['AT-01'], command: 'x', tdd: true, tddReason: '', dod: [], doneWhen: 'x' };
  const base: Outcome = { status: 1, runner: 'vitest', report: true, cases: [{ name: 'AT-09 otra', file: 'tests/unit/z.test.ts', status: 'failed' }], failedFiles: [], output: '', durationMs: 1 };
  assert.match(evaluate('RED', base, task).why, /ninguna de la tarea/);
  assert.equal(evaluate('RED', { ...base, failedFiles: ['tests/unit/a.test.ts'], cases: [] }, task).ok, true, 'un fichero de la tarea que no compila es un RED');
  assert.equal(evaluate('RED', { ...base, runner: 'unknown', report: false, output: 'No test files found' }, task).ok, false);
  assert.equal(evaluate('GREEN', { ...base, status: 0, cases: [{ name: 'AT-01 algo', file: 'tests/unit/a.test.ts', status: 'passed' }] }, task).ok, true);
});

test('TP-19 HT-22 level opcional en state.md: ida y vuelta, ausencia = completo y valores inválidos', () => {
  const light = baseState();
  light.fm.level = 'light';
  light.fm.phase = 'specification';
  const text = serializeState(light);
  assert.match(text, /^level: light$/m);
  assert.equal(parseState(text).fm.level, 'light');
  assert.equal(serializeState(parseState(text)), text);
  // Sin `level` no se escribe y se lee como nivel completo.
  const legacy = serializeState(baseState());
  assert.doesNotMatch(legacy, /^level:/m);
  assert.equal(levelOf(parseState(legacy).fm), 'full');
  assert.equal(levelOf(parseState(text).fm), 'light');
  assert.throws(() => parseState(text.replace('level: light', 'level: medio')), /HC-01|level/);
});

test('TP-19 HT-22 fases por nivel: el ligero salta discovery, impact y planning y se puede promover', () => {
  assert.equal(startPhase('light'), 'specification');
  assert.equal(startPhase('full'), 'discovery');
  assert.equal(nextPhase('light', 'specification'), 'awaiting-approval');
  assert.equal(nextPhase('full', 'specification'), 'planning');
  assert.equal(nextPhase('light', 'implementation'), 'verification');
  assert.equal(isValidTransition('specification', 'discovery'), true, 'promote');
  assert.equal(isValidTransition('specification', 'awaiting-approval'), true);
  assert.equal(isValidTransition('discovery', 'awaiting-approval'), false);
});

test('TP-19 HT-22 HC-01 historial: el ligero empieza en specification y el promovido sigue en discovery', () => {
  const row = (from: string, to: string) => ({ at: '2026-12-19T10:00:00Z', from, to, actor: 'Claude', note: '' });
  const light = [row('—', 'specification'), row('specification', 'awaiting-approval'), row('awaiting-approval', 'implementation')];
  assert.deepEqual(historyErrors(light, 'light', 'implementation'), []);
  assert.deepEqual(historyErrors(light, undefined, 'implementation').length > 0, true, 'sin level debe empezar en discovery');
  const promoted = [row('—', 'specification'), row('specification', 'discovery'), row('discovery', 'impact')];
  assert.deepEqual(historyErrors(promoted, 'full', 'impact'), []);
  const jump = [row('—', 'discovery'), row('discovery', 'awaiting-approval')];
  assert.match(historyErrors(jump, 'full', 'awaiting-approval').join('\n'), /no es una transición válida/);
});

test('TP-19 HT-23 criteriaHash: solo depende de la sección de criterios, ignora comentarios y exige una sección', () => {
  const base = spec();
  const h = criteriaHash(base);
  assert.match(h, /^[0-9a-f]{64}$/);
  assert.equal(criteriaHash(base.replace(/\n/g, '\r\n')), h, 'LF y CRLF');
  assert.equal(criteriaHash(base.replace('Confirmar asignaciones.', 'Otro objetivo.')), h, 'otra sección');
  assert.equal(criteriaHash(base.replace('| U |', '| U |<!-- nota -->')), h, 'comentarios HTML');
  assert.notEqual(criteriaHash(base.replace('entonces queda confirmado', 'entonces queda confirmada')), h);
  assert.notEqual(criteriaHash(base.replace('| AT-01 | U |', '| AT-01 | DB |')), h);
  assert.throws(() => criteriaHash(base.replace('## 3. Criterios de aceptación', '## 3. Otra')), /Criterios de aceptación/);
  assert.throws(() => criteriaHash(`${base}\n## 9. Criterios de aceptación\n\nOtra.\n`), /repetida/);
  assert.throws(() => criteriaHash(base.replace(/## 3\. Criterios de aceptación[\s\S]*?## 4\./, '## 3. Criterios de aceptación\n\n## 4.')), /vacía/);
});

const lightTemplate = (): string => readFileSync(new URL('../../../.claude/skills/dev-flow/templates/03-spec-light.md', import.meta.url), 'utf8');

test('TP-19 HT-22 plantilla ligera: seis secciones y HC-02 la rechaza sin rellenar', () => {
  const t = lightTemplate();
  for (const h of ['## 1. Objetivo', '## 2. Criterios de aceptación', '## 3. Tareas', '## 4. Fuera de alcance', '## 5. Documentos de especificación afectados', '## 6. Decisiones abiertas']) assert.ok(t.includes(h), h);
  assert.doesNotMatch(t, /## 7\./);
  const f = checkSections('03-spec-light.md', t, t);
  assert.equal(f.length, 6, f.map((x) => x.message).join('\n'));
  assert.deepEqual(checkSections('03-spec-light.md', lightSpec(), t), []);
  assert.ok(checkSections('03-spec-light.md', lightSpec().replace('## 3. Tareas', '## 3. Otra'), t).some((x) => /falta la sección «Tareas»/.test(x.message)));
});

test('TP-19 HT-22 especificación ligera: criterios, documentos y tareas salen de un solo fichero', () => {
  const text = lightSpec({ docs: ['docs/DATA_MODEL.md'], tests: ['AT-01', 'TP-01'] });
  const s = parseSpec(text);
  assert.deepEqual(s.criteria.map((c) => c.id), ['CA-1', 'CA-2']);
  assert.deepEqual(s.docs, ['docs/DATA_MODEL.md']);
  assert.deepEqual(s.errors, []);
  const p = parsePlan(text);
  assert.deepEqual(p.errors, []);
  assert.deepEqual(p.tasks.map((t) => t.id), ['P1']);
  assert.deepEqual(p.tasks[0]?.tests, ['AT-01', 'TP-01']);
});

test('TP-19 HT-22 loadPlan lee las tareas de 03-spec.md si el cambio es ligero y de 04-plan.md si no', () => {
  const dir = mkdtempSync(`${tmpdir()}/lp-`);
  try {
    writeFileSync(`${dir}/03-spec.md`, lightSpec());
    assert.deepEqual(loadPlan(dir, 'light').tasks.map((t) => t.id), ['P1']);
    assert.throws(() => loadPlan(dir), /No existe 04-plan\.md/);
    writeFileSync(`${dir}/04-plan.md`, plan([{ id: 'P7', files: ['a.ts'], tests: ['AT-01'], command: 'x' }]));
    assert.deepEqual(loadPlan(dir).tasks.map((t) => t.id), ['P7']);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('TP-19 HT-22 nivel por defecto: completo para harness, T2-xx y T4-xx; ligero en el resto', () => {
  assert.equal(defaultLevel('T3-04', 'feature'), 'light');
  assert.equal(defaultLevel('CHG-005', 'fix'), 'light');
  assert.equal(defaultLevel('CHG-005', 'harness'), 'full');
  assert.equal(defaultLevel('T2-03', 'feature'), 'full');
  assert.equal(defaultLevel('T4-01', 'feature'), 'full');
  assert.equal(defaultLevel('T1-05', 'chore'), 'light');
});

test('TP-19 HT-22 sensitiveTaskFiles: rutas de SENSITIVE_GLOBS en las tareas del plan', () => {
  const p = parsePlan(lightSpec({ tasks: [{ id: 'P1', files: ['src/ui/a.ts', 'src/server/actions/assign.ts'], tests: ['AT-01'], command: 'x' }, { id: 'P2', files: ['supabase/migrations/1.sql', 'src/proxy.ts'], tests: ['AT-01'], command: 'x' }] }));
  assert.deepEqual(sensitiveTaskFiles(p.tasks), ['src/proxy.ts', 'src/server/actions/assign.ts', 'supabase/migrations/1.sql']);
  assert.deepEqual(sensitiveTaskFiles(parsePlan(lightSpec()).tasks), []);
});

test('TP-19 HT-24 syncTasksWithPlan: security_review solo sube y una tarea iniciada no se puede quitar', () => {
  const st = baseState();
  st.tasks = [{ id: 'P1', title: 'Uno', status: 'done', last: '#1 GREEN' }, { id: 'P2', title: 'Dos', status: 'pending', last: '' }];
  st.fm.security_review = 'required';
  syncTasksWithPlan(st, parsePlan(lightSpec({ tasks: [{ id: 'P1', files: ['src/a.ts'], tests: ['AT-01'], command: 'x' }, { id: 'P3', files: ['src/b.ts'], tests: ['AT-01'], command: 'x' }] })));
  assert.deepEqual(st.tasks.map((t) => `${t.id}:${t.status}`), ['P1:done', 'P3:pending']);
  assert.equal(st.fm.security_review, 'required', 'no baja');
  assert.throws(() => syncTasksWithPlan(st, parsePlan(lightSpec({ tasks: [{ id: 'P3', files: ['src/b.ts'], tests: ['AT-01'], command: 'x' }] }))), /P1/);
});

test('TP-19 HT-25 NEXT_ACTION describe el recorrido del nivel y no dice que cualquier cambio invalida', () => {
  assert.match(NEXT_ACTION.specification, /ligero/);
  assert.match(NEXT_ACTION.specification, /Tareas/);
  assert.match(NEXT_ACTION['awaiting-approval'], /Dani/);
  for (const v of Object.values(NEXT_ACTION)) assert.doesNotMatch(v, /cualquier cambio.*invalida/i);
});

// HT-32 · selección de pruebas del harness para `verify` (HARNESS_SPEC §6.3).
const T = 'scripts/harness/test/';
const ALL_TESTS = ['units', 'suite', 'ci-quality', 'ci-db', 'repo', 'flow'].map((n) => `${T}${n}.test.ts`);
const SOURCES: Record<string, string> = {
  [`${T}units.test.ts`]: "import { classify } from '../lib/zones.ts';\nimport { guardBash } from '../lib/bashguard.ts';\n",
  [`${T}suite.test.ts`]: "import { test } from 'node:test';\n",
  [`${T}ci-quality.test.ts`]: "import { readFileSync } from 'node:fs';\n",
  [`${T}ci-db.test.ts`]: "import { readFileSync } from 'node:fs';\n",
  [`${T}repo.test.ts`]: "import { TestRepo } from './helpers.ts';\nimport { Repo } from '../lib/repo.ts';\n",
  [`${T}flow.test.ts`]: "import { TestRepo } from './helpers.ts';\n",
  [`${T}helpers.ts`]: "import { sha256 } from '../lib/util.ts';\n",
};
const reader = (p: string): string | null => SOURCES[p] ?? null;
const light = [`${T}ci-db.test.ts`, `${T}ci-quality.test.ts`, `${T}suite.test.ts`, `${T}units.test.ts`];

test('HT-32 un cambio solo en lib/zones.ts selecciona las ligeras y ninguna pesada', () => {
  const r = selectHarnessTests(['scripts/harness/lib/zones.ts'], ALL_TESTS, reader);
  assert.deepEqual(r.run, light);
  assert.deepEqual(r.omitted, [`${T}flow.test.ts`, `${T}repo.test.ts`]);
});

test('HT-32 un cambio en lib/repo.ts añade repo.test.ts y no flow.test.ts', () => {
  const r = selectHarnessTests(['scripts/harness/lib/repo.ts'], ALL_TESTS, reader);
  assert.deepEqual(r.run, [...light, `${T}repo.test.ts`].sort());
  assert.deepEqual(r.omitted, [`${T}flow.test.ts`]);
});

test('HT-32 un cambio en test/helpers.ts selecciona los ficheros que lo importan', () => {
  const r = selectHarnessTests([`${T}helpers.ts`], ALL_TESTS, reader);
  assert.deepEqual(r.run, [...light, `${T}flow.test.ts`, `${T}repo.test.ts`].sort());
});

test('HT-32 un fichero de prueba cambiado se incluye y uno fuera de las ligeras es pesado', () => {
  const r = selectHarnessTests([`${T}flow.test.ts`], ALL_TESTS, reader);
  assert.deepEqual(r.run, [...light, `${T}flow.test.ts`].sort());
  const nuevo = `${T}verify-gate.test.ts`;
  const s = selectHarnessTests(['scripts/harness/lib/zones.ts'], [...ALL_TESTS, nuevo], (p) => (p === nuevo ? '' : reader(p)));
  assert.equal(s.run.includes(nuevo), false);
  assert.deepEqual(s.omitted.includes(nuevo), true);
});

test('HT-32 sin cambios en scripts/harness ni en workflows no selecciona nada', () => {
  const r = selectHarnessTests(['src/app/page.tsx', 'docs/HARNESS_SPEC.md'], ALL_TESTS, reader);
  assert.deepEqual(r, { run: [], omitted: [] });
  const w = selectHarnessTests(['.github/workflows/quality.yml'], ALL_TESTS, reader);
  assert.deepEqual(w.run, light);
});

test('HT-32 la selección no depende del orden de entrada', () => {
  const changed = ['scripts/harness/lib/repo.ts', 'scripts/harness/lib/zones.ts'];
  const a = selectHarnessTests(changed, ALL_TESTS, reader);
  const b = selectHarnessTests([...changed].reverse(), [...ALL_TESTS].reverse(), reader);
  assert.deepEqual(a, b);
});

test('HT-32 los ficheros de prueba borrados o inexistentes no se seleccionan', () => {
  const borrado = `${T}old.test.ts`;
  const r = selectHarnessTests([borrado, 'scripts/harness/lib/zones.ts'], [...ALL_TESTS, borrado], reader);
  assert.equal(r.run.includes(borrado), false);
  assert.equal(r.omitted.includes(borrado), false);
  const vacio = selectHarnessTests(['scripts/harness/lib/zones.ts'], [borrado], reader);
  assert.deepEqual(vacio, { run: [], omitted: [] });
});

test('HT-32 el indicador full selecciona todos los ficheros existentes', () => {
  const r = selectHarnessTests(['src/app/page.tsx'], ALL_TESTS, reader, true);
  assert.deepEqual(r.run, [...ALL_TESTS].sort());
  assert.deepEqual(r.omitted, []);
});

test('HT-32 la selección sigue imports transitivos y no se queda en bucle con un ciclo de imports', () => {
  const sources: Record<string, string> = {
    [`${T}units.test.ts`]: '',
    [`${T}suite.test.ts`]: '',
    [`${T}ci-quality.test.ts`]: '',
    [`${T}ci-db.test.ts`]: '',
    [`${T}a.test.ts`]: "import { h } from './helpers.ts';\n",
    [`${T}b.test.ts`]: "import { c } from './cycle-c.ts';\n",
    [`${T}helpers.ts`]: "import { x } from '../lib/x.ts';\n",
    [`${T}cycle-c.ts`]: "import { d } from './cycle-d.ts';\n",
    [`${T}cycle-d.ts`]: "import { c } from './cycle-c.ts';\n",
    'scripts/harness/lib/x.ts': '',
  };
  const tests = [...light, `${T}a.test.ts`, `${T}b.test.ts`];
  const r = selectHarnessTests(['scripts/harness/lib/x.ts'], tests, (p) => sources[p] ?? null);
  assert.deepEqual(r.run, [...light, `${T}a.test.ts`].sort());
  assert.deepEqual(r.omitted, [`${T}b.test.ts`]);
});

// HT-36 · selección de pruebas de base de datos para `verify` (HARNESS_SPEC §6.2).
const DBT = 'tests/db/';
const DB_SOURCES: Record<string, string> = {
  [`${DBT}functions/import.test.ts`]: 'import { a } from "./import-helpers";\nimport { sql } from "../harness/sql";\n',
  [`${DBT}functions/move.test.ts`]: 'import { a } from "./import-helpers";\nimport { fake } from "@/server/classifier/fake";\n',
  [`${DBT}functions/import-helpers.ts`]: 'import { sql } from "../harness/sql";\n',
  [`${DBT}tickets/list.test.ts`]: 'import { x } from "../../../src/server/tickets/list";\nimport { y } from "./local";\n',
  [`${DBT}tickets/local.ts`]: '',
  [`${DBT}views/cyc-a.test.ts`]: 'import { b } from "./cyc-b";\n',
  [`${DBT}views/cyc-b.ts`]: 'import { a } from "./cyc-a.test";\n',
  [`${DBT}harness/sql.ts`]: '',
  'src/server/classifier/fake.ts': '',
  'src/server/tickets/list.ts': '',
  'src/server/tickets/other.ts': '',
};
const DB_TESTS = [`${DBT}functions/import.test.ts`, `${DBT}functions/move.test.ts`, `${DBT}tickets/list.test.ts`, `${DBT}views/cyc-a.test.ts`];
const dbReader = (p: string): string | null => DB_SOURCES[p] ?? null;

test('HT-36 un fichero de prueba DB cambiado se selecciona solo', () => {
  const r = ht.selectDbTests([`${DBT}functions/import.test.ts`], DB_TESTS, dbReader);
  assert.deepEqual(r.run, [`${DBT}functions/import.test.ts`]);
  assert.deepEqual(r.omitted, [`${DBT}functions/move.test.ts`, `${DBT}tickets/list.test.ts`, `${DBT}views/cyc-a.test.ts`]);
});

test('HT-36 un auxiliar importado sin extensión selecciona los ficheros que lo importan, también por import transitivo', () => {
  const r = ht.selectDbTests([`${DBT}functions/import-helpers.ts`], DB_TESTS, dbReader);
  assert.deepEqual(r.run, [`${DBT}functions/import.test.ts`, `${DBT}functions/move.test.ts`]);
  const t = ht.selectDbTests([`${DBT}tickets/local.ts`], DB_TESTS, dbReader);
  assert.deepEqual(t.run, [`${DBT}tickets/list.test.ts`]);
});

test('HT-36 un import circular no deja la selección en bucle', () => {
  const r = ht.selectDbTests([`${DBT}views/cyc-b.ts`], DB_TESTS, dbReader);
  assert.deepEqual(r.run, [`${DBT}views/cyc-a.test.ts`]);
});

test('HT-36 un fichero de src importado por ruta relativa o por el alias @/ selecciona las pruebas que lo importan', () => {
  const alias = ht.selectDbTests(['src/server/classifier/fake.ts'], DB_TESTS, dbReader);
  assert.deepEqual(alias.run, [`${DBT}functions/move.test.ts`]);
  const rel = ht.selectDbTests(['src/server/tickets/list.ts'], DB_TESTS, dbReader);
  assert.deepEqual(rel.run, [`${DBT}tickets/list.test.ts`]);
});

test('HT-36 un cambio en src que ninguna prueba importa da una selección vacía', () => {
  const r = ht.selectDbTests(['src/server/tickets/other.ts'], DB_TESTS, dbReader);
  assert.deepEqual(r.run, []);
  assert.deepEqual(r.omitted, [...DB_TESTS].sort());
});

test('HT-36 los cambios de supabase, del arnés, del seed y de la configuración seleccionan la suite completa', () => {
  for (const c of [
    'supabase/migrations/20260101_x.sql',
    'tests/db/harness/globalSetup.ts',
    'scripts/seed.ts',
    'scripts/seed/seed.ts',
    'vitest.config.ts',
    'package.json',
    'package-lock.json',
    'tsconfig.json',
  ]) {
    const r = ht.selectDbTests([c], DB_TESTS, dbReader);
    assert.deepEqual(r.run, [...DB_TESTS].sort(), c);
    assert.deepEqual(r.omitted, [], c);
  }
});

test('HT-36 el indicador full selecciona la suite completa', () => {
  const r = ht.selectDbTests([], DB_TESTS, dbReader, true);
  assert.deepEqual(r.run, [...DB_TESTS].sort());
});

test('HT-36 la selección no depende del orden de entrada ni incluye ficheros borrados', () => {
  const borrado = `${DBT}functions/old.test.ts`;
  const changed = [`${DBT}functions/import-helpers.ts`, `${DBT}tickets/local.ts`, borrado];
  const a = ht.selectDbTests(changed, [...DB_TESTS, borrado], dbReader);
  const b = ht.selectDbTests([...changed].reverse(), [...DB_TESTS, borrado].reverse(), dbReader);
  assert.deepEqual(a, b);
  assert.equal(a.run.includes(borrado), false);
  assert.equal(a.omitted.includes(borrado), false);
  assert.deepEqual([...a.run], [...a.run].sort());
});

test('HT-36 tsconfig.json declara una sola clave en paths: la que resuelve la selección', () => {
  const ts = JSON.parse(readFileSync(new URL('../../../tsconfig.json', import.meta.url), 'utf8')) as { compilerOptions: { paths: Record<string, string[]> } };
  assert.deepEqual(Object.keys(ts.compilerOptions.paths), ['@/*']);
});

test('HT-36 un cambio que solo borra una prueba DB deja la selección vacía', () => {
  const borrada = `${DBT}functions/gone.test.ts`;
  const r = ht.selectDbTests([borrada], [...DB_TESTS, borrada], dbReader);
  assert.deepEqual(r.run, []);
  assert.deepEqual(r.omitted, [...DB_TESTS].sort());
});

test('HT-36 un import de directorio con index.ts se resuelve con el lector real sin lanzar EISDIR', () => {
  const root = mkdtempSync(`${tmpdir()}/db-sel-`);
  try {
    mkdirSync(`${root}/tests/db`, { recursive: true });
    mkdirSync(`${root}/src/server/config`, { recursive: true });
    writeFileSync(`${root}/tests/db/uses-config.test.ts`, 'import { env } from "@/server/config";\n');
    writeFileSync(`${root}/tests/db/other.test.ts`, '\n');
    writeFileSync(`${root}/src/server/config/index.ts`, 'export const env = 1;\n');
    const reader = (p: string): string | null => ht.readFileIfFile(`${root}/${p}`);
    const tests = ['tests/db/uses-config.test.ts', 'tests/db/other.test.ts'];
    const r = ht.selectDbTests(['src/server/config/index.ts'], tests, reader);
    assert.deepEqual(r.run, ['tests/db/uses-config.test.ts']);
    assert.deepEqual(r.omitted, ['tests/db/other.test.ts']);
    assert.equal(ht.readFileIfFile(`${root}/src/server/config`), null);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
