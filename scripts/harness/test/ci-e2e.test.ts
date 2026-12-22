// HT-34: el workflow de E2E (e2e.yml) ejecuta Playwright contra Supabase local en el runner, sin secretos.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const E2E = join(ROOT, '.github', 'workflows', 'e2e.yml');
const DB = join(ROOT, '.github', 'workflows', 'db.yml');
const HARNESS = join(ROOT, '.github', 'workflows', 'harness.yml');
const QUALITY = join(ROOT, '.github', 'workflows', 'quality.yml');
const EXPECTED_RUNS = [
  'npm ci',
  'supabase start',
  'supabase db reset',
  'npx playwright install --with-deps chromium',
  'npm run test:e2e',
  'npm run test:e2e:db',
];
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

// Devuelve los fallos del texto del workflow de E2E; vacío si cumple.
// Sin parser YAML (DP-15: sin dependencias nuevas): se lee el texto.
export function checkE2e(text: string, reference: string): string[] {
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
  const allowed = ['actions/checkout', 'actions/setup-node', 'supabase/setup-cli', 'actions/upload-artifact'];
  if (JSON.stringify(used) !== JSON.stringify(allowed)) f.push(`acciones usadas: ${JSON.stringify(used)}`);
  if (!/^\s*timeout-minutes:\s*30\s*$/m.test(text)) f.push('falta timeout-minutes: 30');
  if (!/uses:\s*actions\/upload-artifact@v4\s*$/m.test(text)) f.push('falta actions/upload-artifact@v4');
  if (!/^\s*-?\s*if:\s*failure\(\)\s*$/m.test(text)) f.push('la subida del artefacto debe ir con if: failure()');
  if (!/^\s*path:\s*test-results\/\s*$/m.test(text)) f.push('falta path: test-results/');
  if (!/^\s*retention-days:\s*7\s*$/m.test(text)) f.push('falta retention-days: 7');
  if (/^\s*env:/m.test(text)) f.push('no debe definir env: (sin variables de entorno)');
  if (!/^ {2}e2e:\s*$/m.test(text)) f.push('el job debe llamarse e2e');
  if (!/^\s*persist-credentials:\s*false\s*$/m.test(text)) f.push('falta persist-credentials: false');
  const checkoutRef = /^\s*ref:\s*\$\{\{ github\.event\.pull_request\.head\.sha \|\| github\.sha \}\}\s*$/m;
  if (!checkoutRef.test(text)) f.push('el checkout debe usar el ref de quality.yml');
  const group = text.match(/^concurrency:\s*\n\s+group:\s*(.+)$/m)?.[1] ?? '';
  if (!group.startsWith('e2e-') || !group.includes('github.event_name')) {
    f.push('el grupo de concurrency debe empezar por e2e- e incluir github.event_name (un run cancelado bloquea el check obligatorio)');
  }
  if (/continue-on-error/.test(text)) f.push('continue-on-error anula el check');
  for (const bad of FORBIDDEN) {
    if (text.includes(bad)) f.push(`referencia ${bad}`);
  }
  return f;
}

test('HT-34 existe .github/workflows/e2e.yml', () => {
  assert.ok(existsSync(E2E), 'falta e2e.yml');
});

test('HT-34 e2e.yml cumple: CLI fijada antes de seis pasos en orden, caché, versiones, disparadores, permisos, timeout, sin secretos ni env', () => {
  const real = readFileSync(E2E, 'utf8');
  const reference = readFileSync(DB, 'utf8');
  assert.deepEqual(checkE2e(real, reference), []);
});

test('HT-34 e2e.yml no apunta a un proyecto remoto ni usa más claves que las locales', () => {
  const real = readFileSync(E2E, 'utf8');
  for (const bad of FORBIDDEN) assert.ok(!real.includes(bad), `contiene ${bad}`);
  assert.doesNotMatch(real, /^\s*env:/m);
  assert.doesNotMatch(real, /continue-on-error/);
});

const GOOD = `name: e2e
on:
  pull_request:
    types: [opened, synchronize]
  push:
    branches-ignore: [main]
permissions:
  contents: read
concurrency:
  group: e2e-\${{ github.event_name }}-\${{ github.head_ref || github.ref_name }}
  cancel-in-progress: true
jobs:
  e2e:
    runs-on: ubuntu-latest
    timeout-minutes: 30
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
      - run: npx playwright install --with-deps chromium
      - run: npm run test:e2e
      - run: npm run test:e2e:db
      - if: failure()
        uses: actions/upload-artifact@v4
        with:
          name: test-results
          path: test-results/
          retention-days: 7
`;
const REF = 'uses: actions/checkout@v7\nuses: actions/setup-node@v7\n';
const SETUP = '      - uses: supabase/setup-cli@v3\n        with:\n          version: 3.7.0\n';
const UPLOAD =
  '      - if: failure()\n        uses: actions/upload-artifact@v4\n        with:\n          name: test-results\n          path: test-results/\n          retention-days: 7\n';

test('HT-34 checkE2e acepta el ejemplo bueno y rechaza cada defecto', () => {
  assert.deepEqual(checkE2e(GOOD, REF), []);
  const defects: Array<[string, string]> = [
    ['sin db reset', GOOD.replace('      - run: supabase db reset\n', '')],
    ['sin start', GOOD.replace('      - run: supabase start\n', '')],
    ['sin instalar Chromium', GOOD.replace('      - run: npx playwright install --with-deps chromium\n', '')],
    ['Chromium sin dependencias del sistema', GOOD.replace('install --with-deps chromium', 'install chromium')],
    ['sin test:e2e', GOOD.replace('      - run: npm run test:e2e\n', '')],
    ['sin test:e2e:db', GOOD.replace('      - run: npm run test:e2e:db\n', '')],
    ['pasos desordenados', GOOD.replace('supabase start\n      - run: supabase db reset', 'supabase db reset\n      - run: supabase start')],
    ['Chromium después de las pruebas', GOOD.replace('      - run: npx playwright install --with-deps chromium\n      - run: npm run test:e2e\n', '      - run: npm run test:e2e\n      - run: npx playwright install --with-deps chromium\n')],
    ['CLI con latest', GOOD.replace('version: 3.7.0', 'version: latest')],
    ['CLI con otra versión', GOOD.replace('version: 3.7.0', 'version: 3.6.0')],
    ['CLI de otra versión mayor', GOOD.replace('setup-cli@v3', 'setup-cli@v4')],
    ['sin CLI', GOOD.replace(SETUP, '')],
    ['CLI después de supabase start', GOOD.replace(SETUP, '').replace('      - run: supabase start\n', '      - run: supabase start\n' + SETUP)],
    ['otra versión de Node', GOOD.replace('node-version: 24', 'node-version: 22')],
    ['secreto en with', GOOD.replace('          version: 3.7.0\n', '          version: 3.7.0\n          access-token: ${{ secrets.X }}\n')],
    ['clave de proveedor', GOOD.replace('cache: npm\n', 'cache: npm # OPENAI\n')],
    ['clave del gateway', GOOD.replace('cache: npm\n', 'cache: npm # AI_GATEWAY_API_KEY\n')],
    ['pull_request_target', GOOD.replace('  pull_request:\n', '  pull_request_target:\n  pull_request:\n')],
    ['acción de terceros extra', GOOD.replace('      - run: npm ci\n', '      - uses: otro/accion@v1\n      - run: npm ci\n')],
    ['subida del artefacto con otra versión', GOOD.replace('upload-artifact@v4', 'upload-artifact@v3')],
    ['subida del artefacto sin if: failure()', GOOD.replace('      - if: failure()\n        uses', '      - uses')],
    ['subida de otra ruta', GOOD.replace('path: test-results/', 'path: .')],
    ['subida sin retención', GOOD.replace('          retention-days: 7\n', '')],
    ['subida sin artefacto (sin la acción)', GOOD.replace(UPLOAD, '')],
    ['permisos anidados en el job', GOOD.replace('    timeout-minutes: 30\n', '    timeout-minutes: 30\n    permissions:\n      contents: write\n')],
    ['bloque env', GOOD.replace('      - run: npm run test:e2e:db', '      - run: npm run test:e2e:db\n        env:\n          X: "1"')],
    ['secreto', GOOD.replace('      - run: npm ci', '      - run: npm ci\n        env: { T: "${{ secrets.X }}" }')],
    ['continue-on-error', GOOD.replace('      - run: npm run test:e2e:db', '      - run: npm run test:e2e:db\n        continue-on-error: true')],
    ['proyecto remoto con link', GOOD.replace('      - run: supabase start\n', '      - run: supabase link --project-ref x\n      - run: supabase start\n')],
    ['db push', GOOD.replace('supabase db reset', 'supabase db push')],
    ['db reset --linked', GOOD.replace('supabase db reset', 'supabase db reset --linked')],
    ['db reset --db-url', GOOD.replace('supabase db reset', 'supabase db reset --db-url x')],
    ['filtro de rutas', GOOD.replace('    types: [opened, synchronize]', '    types: [opened, synchronize]\n    paths: [tests/**]')],
    ['sin pull_request', GOOD.replace('  pull_request:\n    types: [opened, synchronize]\n', '')],
    ['sin branches-ignore', GOOD.replace('    branches-ignore: [main]', '    branches: [main]')],
    ['permisos amplios', GOOD.replace('  contents: read', '  contents: write')],
    ['permiso extra', GOOD.replace('  contents: read', '  contents: read\n  id-token: write')],
    ['job con otro nombre', GOOD.replace('  e2e:\n', '  browser:\n')],
    ['timeout distinto de 30', GOOD.replace('timeout-minutes: 30', 'timeout-minutes: 20')],
    ['sin timeout', GOOD.replace('    timeout-minutes: 30\n', '')],
    ['sin caché', GOOD.replace('          cache: npm\n', '')],
    ['credenciales persistentes', GOOD.replace('          persist-credentials: false\n', '')],
    ['ref del checkout distinto', GOOD.replace('github.event.pull_request.head.sha || github.sha', 'github.ref')],
    ['grupo de concurrencia sin evento', GOOD.replace('e2e-\${{ github.event_name }}-', 'e2e-')],
    ['grupo de concurrencia con otro prefijo', GOOD.replace('group: e2e-', 'group: db-')],
    ['versión de checkout distinta', GOOD.replace('checkout@v7', 'checkout@v6')],
  ];
  for (const [name, text] of defects) assert.notDeepEqual(checkE2e(text, REF), [], name);
});

test('HT-34 harness.yml, quality.yml y db.yml conservan sus jobs', () => {
  const h = readFileSync(HARNESS, 'utf8');
  assert.match(h, /^ {2}harness-consistency:\s*$/m);
  assert.match(h, /^ {2}harness-ready:\s*$/m);
  assert.match(readFileSync(QUALITY, 'utf8'), /^ {2}quality:\s*$/m);
  assert.match(readFileSync(DB, 'utf8'), /^ {2}db:\s*$/m);
});
