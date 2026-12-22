// HT-29: el workflow de calidad (quality.yml) ejecuta typecheck, lint y format:check sin secretos.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const QUALITY = join(ROOT, '.github', 'workflows', 'quality.yml');
const HARNESS = join(ROOT, '.github', 'workflows', 'harness.yml');
const EXPECTED_RUNS = [
  'npm ci',
  'npm run typecheck',
  'npm run lint',
  'npm run format:check',
  'npm run test:unit',
  'npm run build',
  'npm audit --audit-level=high',
];

function actionVersions(text: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const m of text.matchAll(/uses:\s*(actions\/[\w-]+)@(\S+)/g)) {
    const [, name, version] = m;
    if (name && version) out[name] = version;
  }
  return out;
}

// Devuelve los fallos del texto de un workflow de calidad; vacío si cumple.
// Sin parser YAML (DP-15: sin dependencias nuevas): se lee el texto.
export function checkQuality(text: string, reference: string): string[] {
  const f: string[] = [];
  const runs = [...text.matchAll(/^\s*-?\s*run:\s*(.+?)\s*$/gm)].map((m) => m[1] ?? '');
  if (JSON.stringify(runs) !== JSON.stringify(EXPECTED_RUNS)) f.push(`pasos run: ${JSON.stringify(runs)}`);
  if (!/^\s*cache:\s*npm\s*$/m.test(text)) f.push('falta cache: npm');
  if (!/^\s*node-version:\s*24\s*$/m.test(text)) f.push('falta node-version: 24');
  const mine = actionVersions(text);
  const ref = actionVersions(reference);
  for (const a of ['actions/checkout', 'actions/setup-node']) {
    if (!mine[a] || mine[a] !== ref[a]) f.push(`versión de ${a}: ${mine[a]} frente a ${ref[a]}`);
  }
  if (!/^\s*pull_request:/m.test(text)) f.push('falta pull_request');
  if (!/^\s*push:/m.test(text) || !/branches-ignore:\s*\[main\]/.test(text)) f.push('falta push con branches-ignore: [main]');
  const perms = text.match(/^permissions:\s*\n((?:[ \t]+\S.*\n?)+)/m);
  const permLines = perms?.[1] ? perms[1].split('\n').map((l) => l.trim()).filter(Boolean) : [];
  if (JSON.stringify(permLines) !== JSON.stringify(['contents: read'])) f.push(`permissions: ${JSON.stringify(permLines)}`);
  if (!/^\s*timeout-minutes:\s*15\s*$/m.test(text)) f.push('falta timeout-minutes: 15');
  if (/^\s*env:/m.test(text)) f.push('no debe definir env: (sin variables de entorno)');
  if (!/^ {2}quality:\s*$/m.test(text)) f.push('el job debe llamarse quality');
  if (!/^\s*persist-credentials:\s*false\s*$/m.test(text)) f.push('falta persist-credentials: false');
  const group = text.match(/^concurrency:\s*\n\s+group:\s*(.+)$/m)?.[1] ?? '';
  if (!group.includes('github.event_name')) f.push('el grupo de concurrency debe incluir github.event_name (un run cancelado bloquea el check obligatorio)');
  if (/continue-on-error/.test(text)) f.push('continue-on-error anula el check');
  for (const bad of ['secrets.', 'AI_GATEWAY', 'ANTHROPIC', 'OPENAI']) {
    if (text.includes(bad)) f.push(`referencia ${bad}`);
  }
  return f;
}

const GOOD = `name: quality
on:
  pull_request:
    types: [opened, synchronize]
  push:
    branches-ignore: [main]
permissions:
  contents: read
concurrency:
  group: quality-\${{ github.event_name }}-\${{ github.head_ref || github.ref_name }}
  cancel-in-progress: true
jobs:
  quality:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v7
        with:
          persist-credentials: false
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npm run typecheck
      - run: npm run lint
      - run: npm run format:check
      - run: npm run test:unit
      - run: npm run build
      - run: npm audit --audit-level=high
`;
const REF = 'uses: actions/checkout@v7\nuses: actions/setup-node@v7\n';

test('HT-29 existe .github/workflows/quality.yml', () => {
  assert.ok(existsSync(QUALITY), 'falta quality.yml');
});

test('TP-02 HT-29 quality.yml cumple: siete pasos en orden, caché, versiones, disparadores, permisos, timeout y sin secretos ni env', () => {
  const real = readFileSync(QUALITY, 'utf8');
  const reference = readFileSync(HARNESS, 'utf8');
  assert.deepEqual(checkQuality(real, reference), []);
});

test('TP-14 HT-29 quality.yml ejecuta npm audit --audit-level=high sin anularlo', () => {
  const real = readFileSync(QUALITY, 'utf8');
  const audit = [...real.matchAll(/^\s*-?\s*run:\s*(npm audit.*?)\s*$/gm)].map((m) => m[1]);
  assert.deepEqual(audit, ['npm audit --audit-level=high']);
  assert.doesNotMatch(real, /npm audit[^\n]*\|\|/);
});

test('HT-29 checkQuality acepta el ejemplo bueno y rechaza cada defecto', () => {
  assert.deepEqual(checkQuality(GOOD, REF), []);
  const defects: Array<[string, string]> = [
    ['pasos desordenados', GOOD.replace('npm run lint\n      - run: npm run format:check', 'npm run format:check\n      - run: npm run lint')],
    ['sin test:unit', GOOD.replace('      - run: npm run test:unit\n', '')],
    ['sin build', GOOD.replace('      - run: npm run build\n', '')],
    ['sin audit', GOOD.replace('      - run: npm audit --audit-level=high\n', '')],
    ['audit con nivel moderate', GOOD.replace('--audit-level=high', '--audit-level=moderate')],
    ['audit anulado', GOOD.replace('npm audit --audit-level=high', 'npm audit --audit-level=high || true')],
    ['bloque env', GOOD.replace('      - run: npm run build', '      - run: npm run build\n        env:\n          X: "1"')],
    ['timeout distinto de 15', GOOD.replace('timeout-minutes: 15', 'timeout-minutes: 10')],
    ['grupo de concurrencia sin evento', GOOD.replace('quality-\${{ github.event_name }}-', 'quality-')],
    ['sin typecheck', GOOD.replace('      - run: npm run typecheck\n', '')],
    ['sin caché', GOOD.replace('          cache: npm\n', '')],
    ['sin pull_request', GOOD.replace('  pull_request:\n    types: [opened, synchronize]\n', '')],
    ['sin branches-ignore', GOOD.replace('    branches-ignore: [main]', '    branches: [main]')],
    ['permisos amplios', GOOD.replace('  contents: read', '  contents: write')],
    ['permiso extra', GOOD.replace('  contents: read', '  contents: read\n  id-token: write')],
    ['sin timeout', GOOD.replace('    timeout-minutes: 15\n', '')],
    ['continue-on-error', GOOD.replace('      - run: npm run lint', '      - run: npm run lint\n        continue-on-error: true')],
    ['secreto', GOOD.replace('      - run: npm ci', '      - run: npm ci\n        env: { T: "${{ secrets.X }}" }')],
    ['job con otro nombre', GOOD.replace('  quality:\n', '  checks:\n')],
    ['credenciales persistentes', GOOD.replace('          persist-credentials: false\n', '')],
    ['versión distinta', GOOD.replace('checkout@v7', 'checkout@v6')],
  ];
  for (const [name, text] of defects) assert.notDeepEqual(checkQuality(text, REF), [], name);
});

test('HT-29 harness.yml conserva sus dos jobs y HARNESS_SPEC §10 cita quality.yml', () => {
  const h = readFileSync(HARNESS, 'utf8');
  assert.match(h, /^ {2}harness-consistency:/m);
  assert.match(h, /^ {2}harness-ready:/m);
  const spec = readFileSync(join(ROOT, 'docs', 'HARNESS_SPEC.md'), 'utf8');
  const s10 = spec.slice(spec.indexOf('## 10. CI'), spec.indexOf('## 11.'));
  assert.ok(s10.includes('quality.yml') && s10.includes('`quality`'));
});

// HT-31: la concurrencia de harness.yml incluye el evento, como quality.yml y db.yml. Sin parser YAML (DP-15).
const HARNESS_GROUP = 'harness-${{ github.event_name }}-${{ github.head_ref || github.ref_name }}';

export function checkHarnessConcurrency(text: string): string[] {
  const f: string[] = [];
  const m = text.match(/^concurrency:\s*\n\s+group:\s*(.+)\s*\n\s+cancel-in-progress:\s*(\S+)\s*$/m);
  if (!m) return ['falta el bloque concurrency con group y cancel-in-progress'];
  if (m[1]?.trim() !== HARNESS_GROUP) f.push(`group: ${m[1]?.trim()} (se esperaba ${HARNESS_GROUP})`);
  if (m[2] !== 'true') f.push(`cancel-in-progress: ${m[2]} (se esperaba true)`);
  return f;
}

test('TP-19 HT-31 harness.yml agrupa la concurrencia por evento y rama (CA-1)', () => {
  assert.deepEqual(checkHarnessConcurrency(readFileSync(HARNESS, 'utf8')), []);
});

test('TP-19 HT-31 checkHarnessConcurrency detecta un grupo sin evento y un cancel-in-progress ausente (CA-2)', () => {
  const ok = `concurrency:\n  group: ${HARNESS_GROUP}\n  cancel-in-progress: true\n`;
  assert.deepEqual(checkHarnessConcurrency(ok), []);
  const sinEvento = ok.replace('${{ github.event_name }}-', '');
  assert.equal(checkHarnessConcurrency(sinEvento).length, 1);
  const sinCancelar = ok.replace('cancel-in-progress: true', 'cancel-in-progress: false');
  assert.equal(checkHarnessConcurrency(sinCancelar).length, 1);
  assert.equal(checkHarnessConcurrency(ok.replace(/cancel-in-progress.*\n/, '')).length, 1);
  assert.equal(checkHarnessConcurrency('name: harness\n').length, 1);
});

test('TP-19 HT-31 se conservan los jobs de harness.yml y el evento en quality.yml y db.yml (CA-3)', () => {
  const h = readFileSync(HARNESS, 'utf8');
  assert.match(h, /^ {2}harness-consistency:/m);
  assert.match(h, /^ {2}harness-ready:/m);
  assert.ok(h.includes('node --test "scripts/harness/test/*.test.ts"'));
  for (const name of ['quality.yml', 'db.yml']) {
    const t = readFileSync(join(ROOT, '.github', 'workflows', name), 'utf8');
    const g = t.match(/^concurrency:\s*\n\s+group:\s*(.+)$/m)?.[1] ?? '';
    assert.ok(g.includes('github.event_name'), `${name}: ${g}`);
  }
});

test('TP-19 HT-31 HARNESS_SPEC §10 contiene el grupo de concurrencia con evento (CA-4)', () => {
  const spec = readFileSync(join(ROOT, 'docs', 'HARNESS_SPEC.md'), 'utf8');
  const s10 = spec.slice(spec.indexOf('## 10. CI'), spec.indexOf('## 11.'));
  assert.ok(s10.includes(HARNESS_GROUP));
  assert.ok(s10.includes('HT-31'));
});
