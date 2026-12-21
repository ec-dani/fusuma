// HT-29: el workflow de calidad (quality.yml) ejecuta typecheck, lint y format:check sin secretos.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const QUALITY = join(ROOT, '.github', 'workflows', 'quality.yml');
const HARNESS = join(ROOT, '.github', 'workflows', 'harness.yml');
const EXPECTED_RUNS = ['npm ci', 'npm run typecheck', 'npm run lint', 'npm run format:check'];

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
  if (!/^\s*timeout-minutes:\s*\d+/m.test(text)) f.push('falta timeout-minutes');
  if (!/^ {2}quality:\s*$/m.test(text)) f.push('el job debe llamarse quality');
  if (!/^\s*persist-credentials:\s*false\s*$/m.test(text)) f.push('falta persist-credentials: false');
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
jobs:
  quality:
    runs-on: ubuntu-latest
    timeout-minutes: 10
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
`;
const REF = 'uses: actions/checkout@v7\nuses: actions/setup-node@v7\n';

test('HT-29 existe .github/workflows/quality.yml', () => {
  assert.ok(existsSync(QUALITY), 'falta quality.yml');
});

test('TP-02 HT-29 quality.yml cumple: pasos en orden, caché, versiones, disparadores, permisos y sin secretos', () => {
  const real = readFileSync(QUALITY, 'utf8');
  const reference = readFileSync(HARNESS, 'utf8');
  assert.deepEqual(checkQuality(real, reference), []);
});

test('HT-29 checkQuality acepta el ejemplo bueno y rechaza cada defecto', () => {
  assert.deepEqual(checkQuality(GOOD, REF), []);
  const defects: Array<[string, string]> = [
    ['pasos desordenados', GOOD.replace('npm run lint\n      - run: npm run format:check', 'npm run format:check\n      - run: npm run lint')],
    ['sin typecheck', GOOD.replace('      - run: npm run typecheck\n', '')],
    ['sin caché', GOOD.replace('          cache: npm\n', '')],
    ['sin pull_request', GOOD.replace('  pull_request:\n    types: [opened, synchronize]\n', '')],
    ['sin branches-ignore', GOOD.replace('    branches-ignore: [main]', '    branches: [main]')],
    ['permisos amplios', GOOD.replace('  contents: read', '  contents: write')],
    ['permiso extra', GOOD.replace('  contents: read', '  contents: read\n  id-token: write')],
    ['sin timeout', GOOD.replace('    timeout-minutes: 10\n', '')],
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
