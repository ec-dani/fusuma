// Pruebas sobre repositorios de ejemplo: HC del diff, HC-07, hooks, índice, worktrees y latencia.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { TestRepo, discovery, sh, toImplementation } from './helpers.ts';
import { Repo } from '../lib/repo.ts';
import { hasTestTitle } from '../lib/checks.ts';

const DIR = 'changes/T3-04-assign-confirm';

test('HT-12 HC-07 detecta un commit de producción anterior al de la aprobación', () => {
  const r = TestRepo.create();
  try {
    assert.equal(r.cli(['new', 'T3-04', 'assign-confirm', '--type', 'feature', '--level', 'full']).status, 0);
    r.write('src/assign.ts', 'export const x = 1;\n');
    r.commitAll('feat(tickets): código adelantado [T3-04]');
    const out = r.cli(['check', '--ci', '--base', 'main'], { HARNESS_BRANCH: 't3-04-assign-confirm' });
    assert.equal(out.status, 1);
    assert.match(out.stdout, /HC-07 .*antes de la aprobación/);
  } finally {
    r.cleanup();
  }
});

test('HT-12 HC-07 acepta código posterior a la aprobación confirmada', () => {
  const r = TestRepo.create();
  try {
    toImplementation(r);
    assert.equal(r.cli(['task', 'start', 'T3-04', 'P1']).status, 0);
    r.write('tests/unit/assign.test.ts', "it('AT-01 x', () => {});\n");
    r.commitAll('test(tickets): prueba [T3-04]');
    const out = r.cli(['check', '--ci', '--base', 'main'], { HARNESS_BRANCH: 't3-04-assign-confirm' });
    assert.doesNotMatch(out.stdout, /HC-07/);
  } finally {
    r.cleanup();
  }
});

test('HT-13 HC-13, HC-14, HC-15 y HC-18 en el pre-commit sobre diffs de ejemplo', () => {
  const r = TestRepo.create({ hooks: true });
  try {
    // Migración ya fusionada en main.
    r.git('checkout', '-q', 'main');
    r.write('supabase/migrations/0001_init.sql', 'create table t (id int);\n');
    r.write('package.json', JSON.stringify({ name: 'x', private: true, scripts: {}, dependencies: { zod: '4.1.0' } }, null, 2));
    r.commitAll('chore(repo): base [T1-01]');
    toImplementation(r);
    assert.equal(r.cli(['task', 'start', 'T3-04', 'P1']).status, 0);
    const only = 'it' + '.only';
    const cases: Array<[string, string, string, RegExp]> = [
      ['tests/unit/assign.test.ts', `${only}('AT-01 x', () => {});\n`, 'test(tickets): x [T3-04]', /HC-13/],
      ['supabase/migrations/0001_init.sql', 'create table t (id bigint);\n', 'feat(db): x [T3-04]', /HC-14/],
      ['package.json', JSON.stringify({ name: 'x', private: true, scripts: {}, dependencies: { zod: '^4.1.0' } }, null, 2), 'build(deps): x [T3-04]', /HC-15.*exacta[\s\S]*HC-15.*deps/],
      ['src/config.ts', `export const k = '${'sb_' + 'secret_' + 'a'.repeat(30)}';\n`, 'feat(tickets): x [T3-04]', /HC-18/],
      ['.env.local', 'X=1\n', 'chore(tickets): x [T3-04]', /HC-18/],
    ];
    r.setOutcomeRed();
    assert.equal(r.cli(['tdd', 'red', 'T3-04', 'P1']).status, 0);
    for (const [file, content, msg, re] of cases) {
      const before = r.exists(file) ? r.read(file) : null;
      r.write(file, content);
      const c = r.commitWithHooks(msg, [file, '-f']);
      assert.notEqual(c.status, 0, `${file} debería rechazarse`);
      assert.match(c.stdout + c.stderr, re, file);
      r.git('reset', '-q');
      if (before === null) r.remove(file);
      else r.write(file, before);
    }
  } finally {
    r.cleanup();
  }
});

test('HT-13 HC-06 en pre-commit: código sin la aprobación confirmada en HEAD se rechaza', () => {
  const r = TestRepo.create({ hooks: true });
  try {
    assert.equal(r.cli(['new', 'T3-04', 'assign-confirm', '--type', 'feature', '--level', 'full']).status, 0);
    r.write('src/a.ts', 'export {};\n');
    const c = r.commitWithHooks('feat(tickets): x [T3-04]');
    assert.notEqual(c.status, 0);
    assert.match(c.stdout + c.stderr, /HC-06/);
  } finally {
    r.cleanup();
  }
});

test('HT-13 HC-16: documentos de §7 con versión subida y ninguno más', () => {
  const r = TestRepo.create();
  try {
    toImplementation(r, { docs: ['docs/DATA_MODEL.md'], type: 'docs' });
    assert.match(r.read('docs/DATA_MODEL.md'), /v1\.3/);
    let out = r.cli(['check']);
    assert.doesNotMatch(out.stdout, /HC-16/);
    // Un normativo no listado que cambia rompe HC-16.
    r.write('docs/ARCHITECTURE.md', `${r.read('docs/ARCHITECTURE.md')}\nCambio.\n`);
    out = r.cli(['check']);
    assert.match(out.stdout, /HC-16 docs\/ARCHITECTURE\.md cambia en la rama pero no está en la §7/);
  } finally {
    r.cleanup();
  }
});

test('TP-19 HT-13 HC-16: la versión sube en docs y harness; en otros tipos con level la sube la consolidación', () => {
  const r = TestRepo.create();
  try {
    // Tipo docs: si no sube la versión, falla.
    toImplementation(r, { docs: ['docs/DATA_MODEL.md'], type: 'docs' });
    assert.doesNotMatch(r.cli(['check']).stdout, /HC-16/);
    r.write('docs/DATA_MODEL.md', r.read('docs/DATA_MODEL.md').replace(/v1\.3/, 'v1.2').concat('\nOtro cambio.\n'));
    assert.match(r.cli(['check']).stdout, /HC-16 docs\/DATA_MODEL\.md: la versión .* no sube/);
  } finally {
    r.cleanup();
  }
  const f = TestRepo.create();
  try {
    // Tipo feature con level: subir la versión es un error y no subirla, lo correcto.
    toImplementation(f, { docs: ['docs/DATA_MODEL.md'], type: 'feature', bump: false });
    assert.doesNotMatch(f.cli(['check']).stdout, /HC-16/);
    f.write('docs/DATA_MODEL.md', f.read('docs/DATA_MODEL.md').replace(/v(\d+)\.(\d+)/, (_m, a: string, b: string) => `v${a}.${Number(b) + 1}`));
    const out = f.cli(['check']).stdout;
    assert.match(out, /HC-16 docs\/DATA_MODEL\.md.*consolidación/);
    assert.match(out, /pendiente/);
  } finally {
    f.cleanup();
  }
  const g = TestRepo.create();
  try {
    // Sin level (cambio anterior a la v1.5): HC-16 no exige ni prohíbe subir la versión.
    toImplementation(g, { docs: ['docs/DATA_MODEL.md'], type: 'feature', bump: false });
    const dir = 'changes/T3-04-assign-confirm';
    g.write(`${dir}/state.md`, g.read(`${dir}/state.md`).replace(/^level: .*\n/m, ''));
    assert.doesNotMatch(g.cli(['check']).stdout, /HC-16/);
    g.write('docs/DATA_MODEL.md', g.read('docs/DATA_MODEL.md').replace(/v(\d+)\.(\d+)/, (_m, a: string, b: string) => `v${a}.${Number(b) + 1}`));
    assert.doesNotMatch(g.cli(['check']).stdout, /HC-16/);
  } finally {
    g.cleanup();
  }
});

test('HT-08 el hook de escritura deniega en zonas controladas si state.md está corrupto', () => {
  const r = TestRepo.create();
  try {
    assert.equal(r.cli(['new', 'T3-04', 'assign-confirm', '--type', 'feature', '--level', 'full']).status, 0);
    r.write(`${DIR}/state.md`, 'no es un state.md\n');
    assert.match(r.writeDenied(`${DIR}/01-discovery.md`) ?? '', /HR-08/);
    assert.match(r.writeDenied('src/a.ts') ?? '', /HR-08/);
    assert.equal(r.writeDenied('notes/a.txt'), null);
    // Entrada ilegible del hook: deniega.
    const out = r.cli(['hook', 'pre-tool-use'], {}, '{no es json');
    assert.match(out.stdout, /"deny"/);
  } finally {
    r.cleanup();
  }
});

test('HT-14 index es determinista', () => {
  const r = TestRepo.create();
  try {
    assert.equal(r.cli(['new', 'T3-04', 'assign-confirm', '--type', 'feature', '--level', 'full']).status, 0);
    const first = r.read('changes/INDEX.md');
    assert.match(first, /T3-04.*discovery/);
    assert.match(first, /F3\. Ticket domain \| 2 \| 0 \| 1 \(T3-04\)/);
    assert.match(r.cli(['index']).stdout, /ya estaba al día/);
    assert.equal(r.read('changes/INDEX.md'), first);
    r.write('changes/INDEX.md', 'editado\n');
    assert.match(r.cli(['check']).stdout, /HC-19 changes\/INDEX\.md no coincide/);
  } finally {
    r.cleanup();
  }
});

test('HT-15 SessionStart inyecta fase y siguiente acción en menos de 2.000 caracteres', () => {
  const r = TestRepo.create();
  try {
    let out = r.hook('session-start', { hook_event_name: 'SessionStart', source: 'startup' });
    let ctx = String((out?.hookSpecificOutput as { additionalContext?: string }).additionalContext);
    assert.match(ctx, /sin cambio activo/);
    assert.equal(r.cli(['new', 'T3-04', 'assign-confirm', '--type', 'feature', '--level', 'full']).status, 0);
    for (let i = 0; i < 30; i++) r.cli(['note', 'T3-04', `Decisión número ${i} con bastante texto para ocupar sitio en la bitácora del cambio`]);
    out = r.hook('session-start', { hook_event_name: 'SessionStart', source: 'compact' });
    ctx = String((out?.hookSpecificOutput as { additionalContext?: string }).additionalContext);
    assert.match(ctx, /Fase: discovery/);
    assert.match(ctx, /Siguiente acción: /);
    assert.match(ctx, /Decisión número 29/);
    assert.ok(ctx.length <= 2000, `ocupa ${ctx.length}`);
  } finally {
    r.cleanup();
  }
});

test('TP-19 HT-25 SessionStart y status muestran el nivel del cambio', () => {
  const r = TestRepo.create();
  try {
    assert.equal(r.cli(['new', 'T3-04', 'assign-confirm', '--type', 'feature']).status, 0);
    const out = r.hook('session-start', { hook_event_name: 'SessionStart', source: 'startup' });
    const ctx = String((out?.hookSpecificOutput as { additionalContext?: string }).additionalContext);
    assert.match(ctx, /Fase: specification · nivel ligero/);
    assert.match(r.cli(['status']).stdout, /nivel ligero/);
  } finally {
    r.cleanup();
  }
});

test('HT-16 Stop bloquea una vez ante una incoherencia y respeta stop_hook_active', () => {
  const r = TestRepo.create();
  try {
    toImplementation(r);
    assert.equal(r.cli(['task', 'start', 'T3-04', 'P1']).status, 0);
    r.write('src/assign.ts', 'export {};\n');
    const out = r.hook('stop', { hook_event_name: 'Stop', stop_hook_active: false });
    assert.equal(out?.decision, 'block');
    assert.match(String(out?.reason), /sin tarea en curso con RED|HR-06/);
    assert.equal(r.hook('stop', { hook_event_name: 'Stop', stop_hook_active: true }), null);
  } finally {
    r.cleanup();
  }
});

test('HT-18 trabajo en paralelo: un worktree por cambio, cada sesión ve y protege su propio cambio', () => {
  const r = TestRepo.create();
  try {
    toImplementation(r);
    r.git('checkout', '-q', 'main');
    const wt = `${r.root}-wt-t3-05`;
    let out = r.cli(['new', 'T3-05', 'change-state', '--type', 'feature', '--level', 'full', '--worktree', wt]);
    assert.equal(out.status, 0, out.stdout + out.stderr);
    assert.equal(sh(wt, 'git', ['branch', '--show-current']).stdout.trim(), 't3-05-change-state');
    // La sesión del worktree ve T3-05 en discovery; producción bloqueada allí aunque T3-04 esté aprobado.
    const wtRepo = new TestRepo(wt);
    out = wtRepo.cli(['status']);
    assert.match(out.stdout, /T3-05.*\n.*Fase: discovery/);
    assert.match(wtRepo.writeDenied('src/a.ts') ?? '', /T3-05 está en `discovery`/);
    assert.match(wtRepo.writeDenied(join('changes', 'T3-04-assign-confirm', '01-discovery.md')) ?? '', /otro cambio/);
    // La aprobación de T3-04 no se puede dar desde la sesión de T3-05.
    wtRepo.write('changes/T3-05-change-state/01-discovery.md', discovery('T3-05'));
    const h = wtRepo.hook('user-prompt-submit', { prompt: 'APRUEBO T3-04' });
    assert.match(String(h?.systemMessage), /No se registró/);
    sh(r.root, 'git', ['worktree', 'remove', '--force', wt]);
  } finally {
    r.cleanup();
  }
});

test('HT-19 pre-push: nunca a main y la rama solo con aprobación válida', () => {
  const r = TestRepo.create();
  try {
    assert.equal(r.cli(['new', 'T3-04', 'assign-confirm', '--type', 'feature', '--level', 'full']).status, 0);
    const line = (remote: string): string => `refs/heads/t3-04-assign-confirm abc ${remote} 000\n`;
    let out = r.cli(['pre-push', 'origin'], {}, line('refs/heads/main'));
    assert.equal(out.status, 1);
    assert.match(out.stdout, /main/);
    out = r.cli(['pre-push', 'origin'], {}, line('refs/heads/t3-04-assign-confirm'));
    assert.equal(out.status, 1);
    assert.match(out.stdout, /después de la aprobación/);
  } finally {
    r.cleanup();
  }
});

test('HT-17 el hook de escritura responde en menos de 500 ms (p95) en Linux y macOS; en Windows solo informa', (t) => {
  const r = TestRepo.create();
  try {
    toImplementation(r);
    const times: number[] = [];
    for (let i = 0; i < 12; i++) {
      const t0 = performance.now();
      r.writeDenied('src/a.ts');
      times.push(performance.now() - t0);
    }
    times.sort((a, b) => a - b);
    const p50 = times[Math.ceil(times.length * 0.5) - 1] ?? 0;
    const p95 = times[Math.ceil(times.length * 0.95) - 1] ?? 0;
    const summary = `p50 = ${Math.round(p50)} ms · p95 = ${Math.round(p95)} ms`;
    // En Windows el tiempo lo dominan el arranque de Node y de git y varía con la carga (HARNESS_SPEC §12, DD-7 de T1-09).
    if (process.platform === 'win32') t.diagnostic(`HT-17 (informativa en Windows): ${summary}`);
    else assert.ok(p95 < 500, summary);
  } finally {
    r.cleanup();
  }
});

test('HT-21 HC-08 cuenta las pruebas de scripts/harness/test/ solo en cambios harness', () => {
  const r = TestRepo.create();
  try {
    r.write('tests/unit/a.test.ts', "test('TP-07 una prueba de la aplicación', () => {});\n");
    r.write('scripts/harness/test/b.test.ts', "test('TP-19 una prueba del harness', () => {});\n");
    const repo = new Repo(r.root);
    // tests/ cuenta siempre.
    assert.equal(hasTestTitle(repo, 'TP-07', 'feature'), true);
    assert.equal(hasTestTitle(repo, 'TP-07', 'harness'), true);
    // scripts/harness/test/ solo en un cambio harness.
    assert.equal(hasTestTitle(repo, 'TP-19', 'harness'), true);
    assert.equal(hasTestTitle(repo, 'TP-19', 'feature'), false);
    // Un id sin prueba no se encuentra en ningún caso.
    assert.equal(hasTestTitle(repo, 'TP-18', 'harness'), false);
  } finally {
    r.cleanup();
  }
});
