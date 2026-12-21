// Repositorios de ejemplo para las pruebas del harness (docs/HARNESS_SPEC.md §12).
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { normalizeText, sha256 } from '../lib/util.ts';

/** Raíz del kit (el repositorio que contiene scripts/harness). */
export const KIT_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');

const KIT_PATHS = ['CLAUDE.md', '.claude', 'scripts/harness', '.githooks', 'changes/README.md', 'docs/HARNESS_SPEC.md', 'docs/process/DEV_FLOW.md', '.github/workflows/harness.yml'];

export const FIXTURE_DOCS: Record<string, string> = {
  'docs/FUNCTIONAL_REQUIREMENTS.md': doc('FUNCTIONAL_REQUIREMENTS', 'v1.4', ['| Id | Requisito |', '| --- | --- |', '| RF-01 | Importar correos. |', '| RF-02 | Clasificar tickets. |', '| RNF-01 | TypeScript estricto. |']),
  'docs/DOMAIN_MODEL.md': doc('DOMAIN_MODEL', 'v1.1', ['| Id | Invariante |', '| --- | --- |', '| INV-01 | Un ticket clasificado tiene responsable. |', '', '| Id | Regla |', '| --- | --- |', '| RN-01 | Cuatro categorías. |']),
  'docs/ARCHITECTURE.md': doc('ARCHITECTURE', 'v1.3', ['| Id | Decisión |', '| --- | --- |', '| AD-01 | Monolito Next.js. |']),
  'docs/SECURITY_SPEC.md': doc('SECURITY_SPEC', 'v1.3', ['## 10. Índice', '', '| Id | Control | Dónde | Severidad |', '| --- | --- | --- | --- |', '| SEC-01 | Aislamiento con RLS | §1 | Crítico |', '| SEC-12 | Cabeceras | §5 | Alto |']),
  'docs/ACCEPTANCE_TESTS.md': doc('ACCEPTANCE_TESTS', 'v1.4', ['| Id | Nivel | Escenario | Requisitos |', '| --- | --- | --- | --- |', '| AT-01 | U | Dado … | RF-01 |', '| AT-02 | DB | Dado … | RF-02 |']),
  'docs/TEST_PLAN.md': doc('TEST_PLAN', 'v1.2', ['## 3. Pruebas', '', '| Id | Nivel | Qué | Fuente | Tarea |', '| --- | --- | --- | --- | --- |', '| TP-01 | U (lint) | Reglas de lint | AD-01 | T1-03 |', '| VER-01 | Despliegue | Variables | SEC-01 | T8-04 |', '| REV-01 | Revisión | Historial | RNF-01 | T8-08 |']),
  'docs/IMPLEMENTATION_PLAN.md': doc('IMPLEMENTATION_PLAN', 'v1.2', ['| Id | Contrato |', '| --- | --- |', '| C-01 | Tablas |', '', '| Id | Decisión |', '| --- | --- |', '| DP-01 | Esqueleto |', '| DP-08 | Commits |']),
  'docs/DEFINITION_OF_DONE.md': doc('DEFINITION_OF_DONE', 'v1.1', ['## 1. Condición de inicio', '', 'x', '', '## 2. Lista común', '', '### 2.1 Alcance', '', 'x', '', '### 2.3 Pruebas', '', 'x', '', '## 3. Por tipo', '', '### 3.3 Servicios', '', 'x']),
  'docs/TASK_BREAKDOWN.md': doc('TASK_BREAKDOWN', 'v1.2', [
    '## 3. Tareas',
    '',
    '### F1. Foundation & tooling',
    '',
    '#### T1-01 · Repositorio',
    '',
    'Alcance: repositorio.',
    '',
    '#### T1-11 · Especificaciones',
    '',
    '**Estado:** hecha el 19/12/2026.',
    '',
    '### F3. Ticket domain',
    '',
    '#### T3-04 · Asignar y confirmar',
    '',
    'Alcance: asignar.',
    '',
    '#### T3-05 · Cambiar estado',
    '',
    'Alcance: estado.',
  ]),
  'docs/TRACEABILITY_MATRIX.md': doc('TRACEABILITY_MATRIX', 'v1.1', ['| Requisito | Tareas |', '| --- | --- |', '| RF-01 | T3-04 |']),
  'docs/PRODUCT_SPEC.md': doc('PRODUCT_SPEC', 'v1.1', ['Producto.']),
  'docs/DATA_MODEL.md': doc('DATA_MODEL', 'v1.2', ['Modelo.']),
  'docs/AI_SPECIFICATION.md': doc('AI_SPECIFICATION', 'v3', ['IA.']),
  'docs/DEPLOYMENT_PLAN.md': doc('DEPLOYMENT_PLAN', 'v1.2', ['Despliegue.']),
  '.gitignore': 'outcome.json\nnode_modules/\n',
  'tools/fake-vitest.mjs': '',
  'analisis/04-decisiones.md': '# Decisiones\n\n| Id | Decisión |\n| --- | --- |\n| D-01 | Medición |\n',
  'analisis/05-riesgos.md': '# Riesgos\n\n| Id | Riesgo |\n| --- | --- |\n| R-01 | Pausa |\n',
  'analisis/03-ambiguedades-y-supuestos.md': '# Ambigüedades\n\n| Id | Ambigüedad |\n| --- | --- |\n| A-01 | Fichero |\n',
};

function doc(name: string, version: string, body: string[]): string {
  return [`# ${name}`, '', '| | |', '| --- | --- |', `| Estado | Borrador ${version}, 19/12/2026 |`, '', ...body, ''].join('\n');
}

export interface Result {
  status: number;
  stdout: string;
  stderr: string;
}

export function sh(cwd: string, cmd: string, args: readonly string[], env?: NodeJS.ProcessEnv, input?: string): Result {
  const r = spawnSync(cmd, args as string[], { cwd, encoding: 'utf8', env: env ?? process.env, input });
  return { status: r.status ?? 1, stdout: r.stdout ?? '', stderr: r.stderr ?? '' };
}

export function git(cwd: string, ...args: string[]): string {
  const r = sh(cwd, 'git', args);
  if (r.status !== 0) throw new Error(`git ${args.join(' ')}: ${r.stderr}`);
  return r.stdout.trim();
}

export const baseEnv = (): NodeJS.ProcessEnv => {
  const env: NodeJS.ProcessEnv = { ...process.env, HARNESS_NOW: '2026-12-19T10:00:00Z', HARNESS_ACTOR: 'Claude', GIT_AUTHOR_DATE: '2026-12-19T10:00:00Z', GIT_COMMITTER_DATE: '2026-12-19T10:00:00Z' };
  delete env.HARNESS_BRANCH;
  delete env.CLAUDE_PROJECT_DIR;
  delete env.CLAUDE_CODE_ENTRYPOINT;
  delete env.PR_TITLE;
  // Un `node --test` lanzado desde una prueba heredaría el contexto del ejecutor y saldría siempre con 0 (HT-31).
  delete env.NODE_TEST_CONTEXT;
  return env;
};

export class TestRepo {
  root: string;

  constructor(root: string) {
    this.root = root;
  }

  static create(opts: { hooks?: boolean } = {}): TestRepo {
    const root = mkdtempSync(join(tmpdir(), 'harness-test-'));
    git(root, 'init', '-q', '-b', 'main');
    git(root, 'config', 'user.name', 'Dani Pons');
    git(root, 'config', 'user.email', 'dani@example.com');
    git(root, 'config', 'commit.gpgsign', 'false');
    for (const p of KIT_PATHS) {
      const src = join(KIT_ROOT, p);
      if (!existsSync(src)) continue;
      cpSync(src, join(root, p), { recursive: true, filter: (s) => !s.includes('node_modules') });
    }
    for (const [p, content] of Object.entries(FIXTURE_DOCS)) {
      mkdirSync(dirname(join(root, p)), { recursive: true });
      writeFileSync(join(root, p), p === 'tools/fake-vitest.mjs' ? FAKE_VITEST : content);
    }
    const repo = new TestRepo(root);
    repo.cli(['index']);
    repo.commitAll('chore(repo): estado inicial [T1-01]');
    if (opts.hooks) repo.cli(['install']);
    return repo;
  }

  path(p: string): string {
    return join(this.root, p);
  }

  read(p: string): string {
    return readFileSync(this.path(p), 'utf8');
  }

  write(p: string, content: string): void {
    mkdirSync(dirname(this.path(p)), { recursive: true });
    writeFileSync(this.path(p), content);
  }

  exists(p: string): boolean {
    return existsSync(this.path(p));
  }

  remove(p: string): void {
    rmSync(this.path(p), { force: true });
  }

  /** Informe falso con la prueba AT-01 de tests/unit/assign.test.ts en rojo. */
  setOutcomeRed(): void {
    setOutcome(this, { exit: 1, files: [{ name: 'tests/unit/assign.test.ts', status: 'failed', cases: [{ title: 'AT-01 confirma', status: 'failed' }] }] });
  }

  git(...args: string[]): string {
    return git(this.root, ...args);
  }

  commitAll(message: string): void {
    git(this.root, 'add', '-A');
    const r = sh(this.root, 'git', ['commit', '-q', '--no-verify', '-m', message], baseEnv());
    if (r.status !== 0 && !/nothing to commit/.test(r.stdout + r.stderr)) throw new Error(`commit: ${r.stdout}${r.stderr}`);
  }

  /** Commit pasando por los git hooks (si están instalados). */
  commitWithHooks(message: string, paths: string[] = ['-A']): Result {
    git(this.root, 'add', ...paths);
    return sh(this.root, 'git', ['commit', '-q', '-m', message], baseEnv());
  }

  cli(args: string[], env: NodeJS.ProcessEnv = {}, input?: string): Result {
    return sh(this.root, process.execPath, [this.path('scripts/harness/cli.ts'), ...args], { ...baseEnv(), ...env }, input);
  }

  hook(event: string, payload: Record<string, unknown>, env: NodeJS.ProcessEnv = {}): Record<string, unknown> | null {
    const r = this.cli(['hook', event], env, JSON.stringify({ cwd: this.root, session_id: 's', transcript_path: '/tmp/t.jsonl', ...payload }));
    if (r.status !== 0) throw new Error(`hook ${event} salió con ${r.status}: ${r.stderr}`);
    return r.stdout.trim() ? (JSON.parse(r.stdout) as Record<string, unknown>) : null;
  }

  /** Decisión del hook PreToolUse: null si permite, o el motivo si deniega. */
  denyReason(tool: string, toolInput: Record<string, unknown>, env: NodeJS.ProcessEnv = {}): string | null {
    const out = this.hook('pre-tool-use', { hook_event_name: 'PreToolUse', tool_name: tool, tool_input: toolInput }, env);
    const h = out?.hookSpecificOutput as { permissionDecision?: string; permissionDecisionReason?: string } | undefined;
    return h?.permissionDecision === 'deny' ? (h.permissionDecisionReason ?? '') : null;
  }

  writeDenied(rel: string): string | null {
    return this.denyReason('Write', { file_path: this.path(rel), content: 'x\n' });
  }

  bashDenied(command: string): string | null {
    return this.denyReason('Bash', { command });
  }

  changeDir(id: string): string {
    const out = git(this.root, 'ls-files', '--others', '--cached', '--', 'changes');
    const line = out.split('\n').find((l) => l.startsWith(`changes/${id}-`));
    if (!line) throw new Error(`sin carpeta para ${id}`);
    return line.split('/').slice(0, 2).join('/');
  }

  cleanup(): void {
    rmSync(this.root, { recursive: true, force: true });
  }
}

// ---------------------------------------------------------------- artefactos completos

export function discovery(id: string): string {
  return `# Discovery · ${id}

## Qué se quiere cambiar

Que el responsable confirme la asignación de un ticket (RF-01).

## Por qué

RF-01 y AD-01 lo piden; sin esto no hay flujo.

## Problema que resuelve

Los responsables no pueden confirmar sus tickets hoy.

## Origen

Ficha ${id} de TASK_BREAKDOWN.

## Fuera de alcance

Notificaciones por correo (otra tarea).

## Preguntas abiertas

Ninguna.
`;
}

export function impact(secs = 'SEC-12'): string {
  const sections = ['Requisitos', 'Arquitectura', 'Modelo de datos', 'Seguridad', 'Clasificador IA', 'Funcionalidades afectadas', 'Dependencias y contratos', 'Riesgos', 'Skills aplicadas'];
  return `# Impact\n\n${sections.map((s) => `## ${s}\n\n${s === 'Seguridad' ? `Aplica ${secs}.` : s === 'Clasificador IA' ? 'No aplica: el cambio no toca el clasificador.' : `Análisis de ${s.toLowerCase()} con RF-01 y C-01.`}\n`).join('\n')}`;
}

export interface SpecOpts {
  docs?: string[];
  tests?: string[];
}

export function spec(opts: SpecOpts = {}): string {
  const tests = opts.tests ?? ['AT-01'];
  const docs = opts.docs ?? [];
  const docsBody = docs.length ? ['| Documento | Versión anterior | Versión nueva | Cambio |', '| --- | --- | --- | --- |', ...docs.map((d) => `| \`${d}\` | v1.1 | v1.2 | Ajuste |`)].join('\n') : 'Ninguno.';
  return `# Especificación

## 1. Objetivo

Confirmar asignaciones.

## 2. Requisitos

| Id | Requisito | Existente, nuevo o modificado | Dónde se define |
| --- | --- | --- | --- |
| RF-01 | Importar | Existente | FUNCTIONAL_REQUIREMENTS |

## 3. Criterios de aceptación

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
${tests.map((t, i) => `| CA-${i + 1} | Dado un ticket, cuando se confirma, entonces queda confirmado | ${t} | U |`).join('\n')}

## 4. Decisiones de diseño

Ninguna nueva; se sigue AD-01.

## 5. Contratos

Usa C-01, congelado.

## 6. Fuera de alcance

Notificaciones.

## 7. Documentos de especificación afectados

${docsBody}

## 8. Decisiones abiertas

> **DA-1.** ¿Se confirma en bloque? **Propuesta:** no, uno a uno, porque es más simple.
`;
}

export interface PlanTaskOpts {
  id: string;
  files: string[];
  tests: string[];
  command: string;
  tdd?: boolean;
  deps?: string[];
}

export function plan(tasks: PlanTaskOpts[]): string {
  const body = tasks
    .map(
      (t) => `### ${t.id} · Tarea ${t.id}

- **Depende de:** ${t.deps?.length ? t.deps.join(', ') : '—'}
- **Ficheros:** ${t.files.map((f) => `\`${f}\``).join(', ')}
- **Pruebas:** ${t.tests.join(', ') || '—'}
- **Comando:** \`${t.command}\`
- **TDD:** ${t.tdd === false ? 'no aplica: solo configuración sin lógica' : 'obligatorio'}
- **DoD:** §2, §3.3
- **Hecho cuando:** las pruebas pasan
`,
    )
    .join('\n');
  return `# Plan

## 1. Estrategia

Pruebas unitarias primero.

## 2. Tareas

${body}
## 3. Orden y paralelismo

En orden.

## 4. Riesgos del plan

Ninguno relevante: cambio pequeño.

## 5. Definition of Done aplicable

§2 y §3.3.

## 6. Revisión previa

spec-reviewer: Veredicto: aprobado.
`;
}

/** Ejecutor de pruebas falso con informe JSON compatible con Vitest. */
export const FAKE_VITEST = `import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const args = process.argv.slice(2);
const out = args.find((a) => a.startsWith('--outputFile='));
const outcome = existsSync('outcome.json') ? JSON.parse(readFileSync('outcome.json', 'utf8')) : { exit: 0, files: [] };
const report = { numTotalTests: 0, testResults: outcome.files.map((f) => ({ name: process.cwd() + '/' + f.name, status: f.status, assertionResults: (f.cases || []).map((c) => ({ fullName: c.title, title: c.title, status: c.status, ancestorTitles: [] })) })) };
if (out && !outcome.noReport) writeFileSync(out.slice('--outputFile='.length).replace(/^"|"$/g, ''), JSON.stringify(report));
process.exit(outcome.exit);
`;

export function setOutcome(repo: TestRepo, outcome: unknown): void {
  repo.write('outcome.json', JSON.stringify(outcome));
}

export const CMD = 'node tools/fake-vitest.mjs run tests/unit/assign.test.ts';

/** Lleva T3-04 hasta implementation con la aprobación confirmada. */
export function toImplementation(r: TestRepo, opts: { docs?: string[]; type?: string; bump?: boolean } = {}): void {
  const dir = 'changes/T3-04-assign-confirm';
  const run = (args: string[]): void => {
    const o = r.cli(args);
    if (o.status !== 0) throw new Error(`${args.join(' ')}: ${o.stdout}${o.stderr}`);
  };
  run(['new', 'T3-04', 'assign-confirm', '--type', opts.type ?? 'feature', '--level', 'full']);
  r.write(`${dir}/01-discovery.md`, discovery('T3-04'));
  run(['advance', 'T3-04']);
  r.write(`${dir}/02-impact.md`, impact());
  run(['advance', 'T3-04']);
  r.write(`${dir}/03-spec.md`, spec({ docs: opts.docs }));
  const bump = opts.bump ?? (opts.type === 'docs' || opts.type === 'harness');
  // Sin subir la versión (cambios que no son docs ni harness), el documento cambia solo en su contenido.
  for (const d of opts.docs ?? []) r.write(d, bump ? r.read(d).replace(/v(\d+)\.(\d+)/, (_m, a: string, b: string) => `v${a}.${Number(b) + 1}`) : `${r.read(d)}\nCambio de contenido.\n`);
  run(['advance', 'T3-04']);
  r.write(`${dir}/04-plan.md`, plan([{ id: 'P1', files: ['src/assign.ts', 'tests/unit/assign.test.ts'], tests: ['AT-01'], command: CMD }]));
  r.commitAll('docs(tickets): especificación y plan [T3-04]');
  run(['advance', 'T3-04']);
  const h = r.hook('user-prompt-submit', { prompt: 'APRUEBO T3-04' });
  if (!/aprobado/.test(String(h?.systemMessage))) throw new Error(`no aprobó: ${JSON.stringify(h)}`);
  r.commitAll('chore(tickets): aprobación registrada [T3-04]');
}

/** Lleva T3-04 desde implementation hasta completion, con `08-completion.md` escrito y todo confirmado (HT-27). */
export function toCompletion(r: TestRepo): void {
  const dir = 'changes/T3-04-assign-confirm';
  const run = (args: string[]): void => {
    const o = r.cli(args);
    if (o.status !== 0) throw new Error(`${args.join(' ')}: ${o.stdout}${o.stderr}`);
  };
  const outcome = (status: 'passed' | 'failed') => ({ exit: status === 'passed' ? 0 : 1, files: [{ name: 'tests/unit/assign.test.ts', status, cases: [{ title: 'AT-01 confirma la asignación', status }] }] });
  run(['task', 'start', 'T3-04', 'P1']);
  r.write('tests/unit/assign.test.ts', "import { it } from 'vitest';\nit('AT-01 confirma la asignación', () => {});\n");
  setOutcome(r, outcome('failed'));
  run(['tdd', 'red', 'T3-04', 'P1']);
  r.write('src/assign.ts', 'export const assign = (): boolean => true;\n');
  setOutcome(r, outcome('passed'));
  run(['tdd', 'green', 'T3-04', 'P1']);
  run(['tdd', 'refactor', 'T3-04', 'P1']);
  run(['task', 'done', 'T3-04', 'P1']);
  r.commitAll('feat(tickets): confirmar asignación [T3-04]');
  run(['advance', 'T3-04']);
  run(['verify', 'T3-04']);
  const ver = r
    .read(`${dir}/07-verification.md`)
    .replace(/## 2\. Criterios de aceptación[\s\S]*?(?=## 3\.)/, '## 2. Criterios de aceptación\n\n| CA | Prueba | Resultado | Evidencia |\n| --- | --- | --- | --- |\n| CA-1 | AT-01 | verde | gate unit, commit verificado |\n\n')
    .replace(/## 3\. Definition of Done[\s\S]*?(?=## 4\.)/, '## 3. Definition of Done\n\n§2 cumplido con evidencia en los gates; §3.3 cumplido.\n\n')
    .replace(/## 4\. Revisión de código[\s\S]*?(?=## 5\.)/, '## 4. Revisión de código\n\nVeredicto: aprobado\n\n')
    .replace(/## 5\. Revisión de seguridad[\s\S]*?(?=## 6\.)/, '## 5. Revisión de seguridad\n\n**Veredicto:** aprobado. Sin hallazgos.\n\n')
    .replace(/## 6\. Ficheros fuera del alcance del plan[\s\S]*$/, '## 6. Ficheros fuera del alcance del plan\n\nNinguno.\n');
  r.write(`${dir}/07-verification.md`, ver);
  r.commitAll('docs(tickets): verificación [T3-04]');
  run(['advance', 'T3-04']);
  r.write(`${dir}/08-completion.md`, ['# Cierre', '', ...['Resumen', 'Documentación actualizada', 'Trazabilidad', 'Estado del proyecto', 'Desviaciones', 'Trabajo nuevo propuesto'].map((t, i) => `## ${i + 1}. ${t}\n\nContenido de ${t.toLowerCase()} del cambio.\n`), '## 7. Pull request', '', 'https://github.com/o/r/pull/12', ''].join('\n'));
  r.commitAll('docs(tickets): cierre [T3-04]');
}

/** Lleva T3-04 desde completion hasta done: ficha de TASK_BREAKDOWN hecha, índice regenerado y `advance` (HT-28). */
export function toDone(r: TestRepo): void {
  const run = (args: string[]): void => {
    const o = r.cli(args);
    if (o.status !== 0) throw new Error(`${args.join(' ')}: ${o.stdout}${o.stderr}`);
  };
  r.write('docs/TASK_BREAKDOWN.md', r.read('docs/TASK_BREAKDOWN.md').replace('#### T3-04 · Asignar y confirmar\n\n', '#### T3-04 · Asignar y confirmar\n\n**Estado:** hecha el 21/12/2026.\n\n'));
  run(['index']);
  r.commitAll('docs(tickets): registro del proyecto [T3-04]');
  run(['advance', 'T3-04']);
  r.commitAll('chore(tickets): cambio terminado, pendiente de fusión [T3-04]');
}

/**
 * Convierte la solicitud y la aprobación de un cambio al formato de la v1.4 (hashes completos de
 * especificación y plan, `plan_sha256` y `docs_sha256` no vacíos, sin `level`), como los de los carriles
 * creados antes de la v1.5 (HT-26).
 */
export function toLegacyFormat(r: TestRepo, dir: string): void {
  const specHash = sha256(normalizeText(r.read(`${dir}/03-spec.md`)));
  const planHash = sha256(normalizeText(r.read(`${dir}/04-plan.md`)));
  const docsHash = sha256('docs');
  const state = r.read(`${dir}/state.md`).replace(/^level: .*\n/m, '');
  r.write(`${dir}/state.md`, state);
  if (/^request_spec_sha256: [0-9a-f]{64}$/m.test(state)) {
    r.write(`${dir}/state.md`, state.replace(/^request_spec_sha256: .*$/m, `request_spec_sha256: ${specHash}`).replace(/^request_plan_sha256: .*$/m, `request_plan_sha256: ${planHash}`).replace(/^request_docs_sha256: .*$/m, `request_docs_sha256: ${docsHash}`));
  }
  if (r.exists(`${dir}/05-approval.md`)) {
    const a = r.read(`${dir}/05-approval.md`);
    r.write(`${dir}/05-approval.md`, a.replace(/^spec_sha256: .*$/m, `spec_sha256: ${specHash}`).replace(/^plan_sha256: .*$/m, `plan_sha256: ${planHash}`).replace(/^docs_sha256: .*$/m, `docs_sha256: ${docsHash}`));
  }
}

/** Especificación ligera (§3.3.2): criterios, tareas con la gramática del plan y documentos en un solo fichero. */
export function lightSpec(opts: { tests?: string[]; docs?: string[]; tasks?: PlanTaskOpts[] } = {}): string {
  const tests = opts.tests ?? ['AT-01'];
  const docs = opts.docs ?? [];
  const tasks = opts.tasks ?? [{ id: 'P1', files: ['src/assign.ts', 'tests/unit/assign.test.ts'], tests, command: 'node --test' }];
  const taskBody = plan(tasks).split('## 2. Tareas')[1]?.split('## 3. Orden')[0] ?? '';
  const docsBody = docs.length ? ['| Documento | Versión anterior | Versión nueva | Cambio |', '| --- | --- | --- | --- |', ...docs.map((d) => `| \`${d}\` | v1.1 | pendiente | Ajuste |`)].join('\n') : 'Ninguno.';
  return `# Especificación ligera

## 1. Objetivo

Confirmar asignaciones.

## 2. Criterios de aceptación

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
${tests.map((t, i) => `| CA-${i + 1} | Dado un ticket, cuando se confirma, entonces queda confirmado | ${t} | U |`).join('\n')}

## 3. Tareas
${taskBody}
## 4. Fuera de alcance

Nada más que la confirmación.

## 5. Documentos de especificación afectados

${docsBody}

## 6. Decisiones abiertas

Ninguna.
`;
}
