// HT-30: el workflow de base de datos (db.yml) levanta Supabase local en el runner sin secretos.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const DB = join(ROOT, '.github', 'workflows', 'db.yml');
const HARNESS = join(ROOT, '.github', 'workflows', 'harness.yml');
const QUALITY = join(ROOT, '.github', 'workflows', 'quality.yml');
const EXPECTED_RUNS = ['npm ci', 'supabase start', 'supabase db reset', 'npm run test:db'];
const CLI_VERSION = '3.7.0';
const FORBIDDEN = [
  'secrets.',
  'AI_GATEWAY',
  'ANTHROPIC',
  'OPENAI',
  'supabase link',
  'db push',
  '--linked',
  '--db-url',
];

function actionVersions(text: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const m of text.matchAll(/uses:\s*(actions\/[\w-]+)@(\S+)/g)) {
    const [, name, version] = m;
    if (name && version) out[name] = version;
  }
  return out;
}

// Devuelve los fallos del texto de un workflow de base de datos; vacío si cumple.
// Sin parser YAML (DP-15: sin dependencias nuevas): se lee el texto.
export function checkDb(text: string, reference: string): string[] {
  const f: string[] = [];
  const runs = [...text.matchAll(/^\s*-?\s*run:\s*(.+?)\s*$/gm)].map((m) => m[1] ?? '');
  if (JSON.stringify(runs) !== JSON.stringify(EXPECTED_RUNS)) f.push(`pasos run: ${JSON.stringify(runs)}`);
  const cli = text.match(/^\s*-?\s*uses:\s*supabase\/setup-cli@v3\s*$/m);
  const version = text.match(/supabase\/setup-cli@v3\s*\n\s*with:\s*\n\s*version:\s*(\S+)\s*\n/)?.[1];
  if (!cli) f.push('falta supabase/setup-cli@v3');
  if (version !== CLI_VERSION) f.push(`versión de la CLI: ${version}`);
  const firstRun = text.search(/^\s*-?\s*run:/m);
  if (cli?.index === undefined || firstRun < 0 || cli.index > firstRun) {
    f.push('supabase/setup-cli debe ir antes de todos los pasos run');
  }
  if (!/^\s*cache:\s*npm\s*$/m.test(text)) f.push('falta cache: npm');
  if (!/^\s*node-version:\s*24\s*$/m.test(text)) f.push('falta node-version: 24');
  const mine = actionVersions(text);
  const ref = actionVersions(reference);
  for (const a of ['actions/checkout', 'actions/setup-node']) {
    if (!mine[a] || mine[a] !== ref[a]) f.push(`versión de ${a}: ${mine[a]} frente a ${ref[a]}`);
  }
  if (!/^\s*pull_request:/m.test(text)) f.push('falta pull_request');
  if (!/^\s*push:/m.test(text) || !/branches-ignore:\s*\[main\]/.test(text)) {
    f.push('falta push con branches-ignore: [main]');
  }
  if (/^\s*paths(-ignore)?:/m.test(text)) f.push('un check obligatorio no puede filtrar por rutas');
  const perms = text.match(/^permissions:\s*\n((?:[ \t]+\S.*\n?)+)/m);
  const permLines = perms?.[1]
    ? perms[1]
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean)
    : [];
  if (JSON.stringify(permLines) !== JSON.stringify(['contents: read'])) {
    f.push(`permissions: ${JSON.stringify(permLines)}`);
  }
  if (/^\s*pull_request_target:/m.test(text)) f.push('pull_request_target da acceso a secretos a código ajeno');
  if ((text.match(/^\s*permissions:/gm) ?? []).length !== 1) f.push('debe haber un único bloque permissions');
  const used = [...text.matchAll(/^\s*-?\s*uses:\s*([^@\s]+)@\S+\s*$/gm)].map((m) => m[1]);
  const allowed = ['actions/checkout', 'actions/setup-node', 'supabase/setup-cli'];
  if (JSON.stringify(used) !== JSON.stringify(allowed)) f.push(`acciones usadas: ${JSON.stringify(used)}`);
  if (!/^\s*timeout-minutes:\s*20\s*$/m.test(text)) f.push('falta timeout-minutes: 20');
  if (/^\s*env:/m.test(text)) f.push('no debe definir env: (sin variables de entorno)');
  if (!/^ {2}db:\s*$/m.test(text)) f.push('el job debe llamarse db');
  if (!/^\s*persist-credentials:\s*false\s*$/m.test(text)) f.push('falta persist-credentials: false');
  const checkoutRef = /^\s*ref:\s*\$\{\{ github\.event\.pull_request\.head\.sha \|\| github\.sha \}\}\s*$/m;
  if (!checkoutRef.test(text)) f.push('el checkout debe usar el ref de quality.yml');
  const group = text.match(/^concurrency:\s*\n\s+group:\s*(.+)$/m)?.[1] ?? '';
  if (!group.includes('github.event_name')) {
    f.push('el grupo de concurrency debe incluir github.event_name (un run cancelado bloquea el check obligatorio)');
  }
  if (/continue-on-error/.test(text)) f.push('continue-on-error anula el check');
  for (const bad of FORBIDDEN) {
    if (text.includes(bad)) f.push(`referencia ${bad}`);
  }
  return f;
}

test('HT-30 existe .github/workflows/db.yml', () => {
  assert.ok(existsSync(DB), 'falta db.yml');
});

test('HT-30 db.yml cumple: CLI fijada antes de cuatro pasos en orden, caché, versiones, disparadores, permisos, timeout, sin secretos ni env', () => {
  const real = readFileSync(DB, 'utf8');
  const reference = readFileSync(HARNESS, 'utf8');
  assert.deepEqual(checkDb(real, reference), []);
});

test('HT-30 db.yml no apunta a un proyecto remoto ni usa más claves que las locales', () => {
  const real = readFileSync(DB, 'utf8');
  for (const bad of FORBIDDEN) assert.ok(!real.includes(bad), `contiene ${bad}`);
  assert.doesNotMatch(real, /^\s*env:/m);
  assert.doesNotMatch(real, /continue-on-error/);
});

const GOOD = `name: db
on:
  pull_request:
    types: [opened, synchronize]
  push:
    branches-ignore: [main]
permissions:
  contents: read
concurrency:
  group: db-\${{ github.event_name }}-\${{ github.head_ref || github.ref_name }}
  cancel-in-progress: true
jobs:
  db:
    runs-on: ubuntu-latest
    timeout-minutes: 20
    steps:
      - uses: actions/checkout@v7
        with:
          ref: \${{ github.event.pull_request.head.sha || github.sha }}
          persist-credentials: false
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm
      - uses: supabase/setup-cli@v3
        with:
          version: 3.7.0
      - run: npm ci
      - run: supabase start
      - run: supabase db reset
      - run: npm run test:db
`;
const REF = 'uses: actions/checkout@v7\nuses: actions/setup-node@v7\n';
const SETUP = '      - uses: supabase/setup-cli@v3\n        with:\n          version: 3.7.0\n';

test('HT-30 checkDb acepta el ejemplo bueno y rechaza cada defecto', () => {
  assert.deepEqual(checkDb(GOOD, REF), []);
  const defects: Array<[string, string]> = [
    ['sin db reset', GOOD.replace('      - run: supabase db reset\n', '')],
    ['sin start', GOOD.replace('      - run: supabase start\n', '')],
    ['sin test:db', GOOD.replace('      - run: npm run test:db\n', '')],
    ['pasos desordenados', GOOD.replace('supabase start\n      - run: supabase db reset', 'supabase db reset\n      - run: supabase start')],
    ['CLI con latest', GOOD.replace('version: 3.7.0', 'version: latest')],
    ['CLI con otra versión', GOOD.replace('version: 3.7.0', 'version: 3.6.0')],
    ['CLI de otra versión mayor', GOOD.replace('setup-cli@v3', 'setup-cli@v4')],
    ['sin CLI', GOOD.replace(SETUP, '')],
    ['CLI después de supabase start', GOOD.replace(SETUP, '').replace('      - run: supabase start\n', '      - run: supabase start\n' + SETUP)],
    ['versión fijada en otro paso', GOOD.replace(SETUP, '      - uses: supabase/setup-cli@v3\n        with:\n          version: latest\n').replace('          persist-credentials: false\n', '          persist-credentials: false\n          version: 3.7.0\n')],
    ['otra versión de Node', GOOD.replace('node-version: 24', 'node-version: 22')],
    ['secreto en with', GOOD.replace('          version: 3.7.0\n', '          version: 3.7.0\n          access-token: ${{ secrets.X }}\n')],
    ['clave de proveedor', GOOD.replace('cache: npm\n', 'cache: npm # OPENAI\n')],
    ['pull_request_target', GOOD.replace('  pull_request:\n', '  pull_request_target:\n  pull_request:\n')],
    ['acción de terceros extra', GOOD.replace('      - run: npm ci\n', '      - uses: otro/accion@v1\n      - run: npm ci\n')],
    ['permisos anidados en el job', GOOD.replace('    timeout-minutes: 20\n', '    timeout-minutes: 20\n    permissions:\n      contents: write\n')],
    ['bloque env', GOOD.replace('      - run: npm run test:db', '      - run: npm run test:db\n        env:\n          X: "1"')],
    ['secreto', GOOD.replace('      - run: npm ci', '      - run: npm ci\n        env: { T: "${{ secrets.X }}" }')],
    ['continue-on-error', GOOD.replace('      - run: npm run test:db', '      - run: npm run test:db\n        continue-on-error: true')],
    ['proyecto remoto con link', GOOD.replace('      - run: supabase start\n', '      - run: supabase link --project-ref x\n      - run: supabase start\n')],
    ['db push', GOOD.replace('supabase db reset', 'supabase db push')],
    ['db reset --linked', GOOD.replace('supabase db reset', 'supabase db reset --linked')],
    ['db reset --db-url', GOOD.replace('supabase db reset', 'supabase db reset --db-url x')],
    ['filtro de rutas', GOOD.replace('    types: [opened, synchronize]', '    types: [opened, synchronize]\n    paths: [supabase/**]')],
    ['sin pull_request', GOOD.replace('  pull_request:\n    types: [opened, synchronize]\n', '')],
    ['sin branches-ignore', GOOD.replace('    branches-ignore: [main]', '    branches: [main]')],
    ['permisos amplios', GOOD.replace('  contents: read', '  contents: write')],
    ['permiso extra', GOOD.replace('  contents: read', '  contents: read\n  id-token: write')],
    ['job con otro nombre', GOOD.replace('  db:\n', '  database:\n')],
    ['timeout distinto de 20', GOOD.replace('timeout-minutes: 20', 'timeout-minutes: 30')],
    ['sin timeout', GOOD.replace('    timeout-minutes: 20\n', '')],
    ['sin caché', GOOD.replace('          cache: npm\n', '')],
    ['credenciales persistentes', GOOD.replace('          persist-credentials: false\n', '')],
    ['ref del checkout distinto', GOOD.replace('github.event.pull_request.head.sha || github.sha', 'github.ref')],
    ['grupo de concurrencia sin evento', GOOD.replace('db-\${{ github.event_name }}-', 'db-')],
    ['versión de checkout distinta', GOOD.replace('checkout@v7', 'checkout@v6')],
  ];
  for (const [name, text] of defects) assert.notDeepEqual(checkDb(text, REF), [], name);
});

test('HT-30 harness.yml conserva sus dos jobs y quality.yml su job quality', () => {
  const h = readFileSync(HARNESS, 'utf8');
  assert.match(h, /^ {2}harness-consistency:\s*$/m);
  assert.match(h, /^ {2}harness-ready:\s*$/m);
  assert.match(readFileSync(QUALITY, 'utf8'), /^ {2}quality:\s*$/m);
});
