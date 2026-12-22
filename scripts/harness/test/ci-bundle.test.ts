// HT-35: el workflow del bundle (bundle.yml) compila con centinelas generados al azar y comprueba que no llegan al cliente.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const BUNDLE = join(ROOT, '.github', 'workflows', 'bundle.yml');
const DB = join(ROOT, '.github', 'workflows', 'db.yml');
const HARNESS = join(ROOT, '.github', 'workflows', 'harness.yml');
const QUALITY = join(ROOT, '.github', 'workflows', 'quality.yml');
const EXPECTED_RUNS = [
  'npm ci',
  'echo "SUPABASE_SECRET_KEY=sb_secret_$(openssl rand -hex 16)" >> "$GITHUB_ENV"',
  'echo "AI_GATEWAY_API_KEY=$(openssl rand -hex 16)" >> "$GITHUB_ENV"',
  'npm run build',
  'npx tsx scripts/check-bundle-secrets.ts',
];
const FORBIDDEN = [
  '{{ secrets.',
  'ANTHROPIC',
  'OPENAI',
  'supabase link',
  'db push',
  '--linked',
  '--db-url',
  'npx -y',
  'npx --yes',
];

function actionVersions(text: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const m of text.matchAll(/uses:\s*(actions\/[\w-]+)@(\S+)/g)) {
    const [, name, version] = m;
    if (name && version) out[name] = version;
  }
  return out;
}

// Devuelve los fallos del texto del workflow del bundle; vacío si cumple.
// Sin parser YAML (DP-15: sin dependencias nuevas): se lee el texto.
export function checkBundle(text: string, reference: string): string[] {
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
  const allowed = ['actions/checkout', 'actions/setup-node'];
  if (JSON.stringify(used) !== JSON.stringify(allowed)) f.push(`acciones usadas: ${JSON.stringify(used)}`);
  if (!/^\s*timeout-minutes:\s*15\s*$/m.test(text)) f.push('falta timeout-minutes: 15');
  if (/^\s*env:/m.test(text)) f.push('no debe definir env: (sin variables de entorno)');
  if (!/^ {2}bundle:\s*$/m.test(text)) f.push('el job debe llamarse bundle');
  if (!/^\s*persist-credentials:\s*false\s*$/m.test(text)) f.push('falta persist-credentials: false');
  const checkoutRef = /^\s*ref:\s*\$\{\{ github\.event\.pull_request\.head\.sha \|\| github\.sha \}\}\s*$/m;
  if (!checkoutRef.test(text)) f.push('el checkout debe usar el ref de quality.yml');
  const group = text.match(/^concurrency:\s*\n\s+group:\s*(.+)$/m)?.[1] ?? '';
  if (!group.startsWith('bundle-') || !group.includes('github.event_name')) {
    f.push('el grupo de concurrency debe empezar por bundle- e incluir github.event_name (un run cancelado bloquea el check obligatorio)');
  }
  if (/sb_secret_[A-Za-z0-9]{8,}/.test(text) || /AI_GATEWAY_API_KEY=[A-Za-z0-9]{8,}/.test(text)) {
    f.push('un centinela literal: deben generarse al azar en cada ejecución');
  }
  if (/continue-on-error/.test(text)) f.push('continue-on-error anula el check');
  if (/\$\{\{\s*secrets\./.test(text)) f.push('referencia a secrets de GitHub');
  for (const bad of FORBIDDEN) {
    if (text.includes(bad)) f.push(`referencia ${bad}`);
  }
  return f;
}

test('HT-35 existe .github/workflows/bundle.yml', () => {
  assert.ok(existsSync(BUNDLE), 'falta bundle.yml');
});

test('HT-35 bundle.yml cumple: cinco pasos en orden, centinelas al azar, caché, versiones, disparadores, permisos, timeout, sin secretos ni env', () => {
  const real = readFileSync(BUNDLE, 'utf8');
  const reference = readFileSync(DB, 'utf8');
  assert.deepEqual(checkBundle(real, reference), []);
});

test('HT-35 bundle.yml no usa secretos de GitHub ni claves de proveedores ni continue-on-error', () => {
  const real = readFileSync(BUNDLE, 'utf8');
  for (const bad of FORBIDDEN) assert.ok(!real.includes(bad), `contiene ${bad}`);
  assert.doesNotMatch(real, /^\s*env:/m);
  assert.doesNotMatch(real, /continue-on-error/);
});

const SECRET_STEP = '      - run: echo "SUPABASE_SECRET_KEY=sb_secret_$(openssl rand -hex 16)" >> "$GITHUB_ENV"\n';
const GATEWAY_STEP = '      - run: echo "AI_GATEWAY_API_KEY=$(openssl rand -hex 16)" >> "$GITHUB_ENV"\n';
const GOOD = `name: bundle
on:
  pull_request:
    types: [opened, synchronize]
  push:
    branches-ignore: [main]
permissions:
  contents: read
concurrency:
  group: bundle-\${{ github.event_name }}-\${{ github.head_ref || github.ref_name }}
  cancel-in-progress: true
jobs:
  bundle:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v7
        with:
          ref: \${{ github.event.pull_request.head.sha || github.sha }}
          persist-credentials: false
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm
      - run: npm ci
${SECRET_STEP}${GATEWAY_STEP}      - run: npm run build
      - run: npx tsx scripts/check-bundle-secrets.ts
`;
const REF = 'uses: actions/checkout@v7\nuses: actions/setup-node@v7\n';

test('HT-35 checkBundle acepta el ejemplo bueno y rechaza cada defecto', () => {
  assert.deepEqual(checkBundle(GOOD, REF), []);
  const defects: Array<[string, string]> = [
    ['sin generar el centinela secreto', GOOD.replace(SECRET_STEP, '')],
    ['sin generar el centinela del gateway', GOOD.replace(GATEWAY_STEP, '')],
    ['centinela secreto literal', GOOD.replace('$(openssl rand -hex 16)', 'abcdefgh12345678')],
    ['centinela del gateway literal', GOOD.replace(GATEWAY_STEP, GATEWAY_STEP.replace('$(openssl rand -hex 16)', ['abcdefgh', '12345678'].join('')))],
    ['centinela secreto sin prefijo', GOOD.replace('sb_secret_$(openssl rand -hex 16)', '$(openssl rand -hex 16)')],
    ['sin build', GOOD.replace('      - run: npm run build\n', '')],
    ['sin comprobación', GOOD.replace('      - run: npx tsx scripts/check-bundle-secrets.ts\n', '')],
    ['comprobación antes del build', GOOD.replace('      - run: npm run build\n      - run: npx tsx scripts/check-bundle-secrets.ts\n', '      - run: npx tsx scripts/check-bundle-secrets.ts\n      - run: npm run build\n')],
    ['centinelas después del build', GOOD.replace(SECRET_STEP + GATEWAY_STEP + '      - run: npm run build\n', '      - run: npm run build\n' + SECRET_STEP + GATEWAY_STEP)],
    ['npx con descarga sin versión', GOOD.replace('npx tsx', 'npx -y tsx')],
    ['otra versión de Node', GOOD.replace('node-version: 24', 'node-version: 22')],
    ['secreto de GitHub', GOOD.replace('      - run: npm ci\n', '      - run: npm ci\n        env: { T: "${{ secrets.X }}" }\n')],
    ['bloque env con un centinela', GOOD.replace('      - run: npm run build', '      - run: npm run build\n        env:\n          X: "1"')],
    ['clave de proveedor', GOOD.replace('cache: npm\n', 'cache: npm # OPENAI\n')],
    ['pull_request_target', GOOD.replace('  pull_request:\n', '  pull_request_target:\n  pull_request:\n')],
    ['acción de terceros', GOOD.replace('      - run: npm ci\n', '      - uses: supabase/setup-cli@v3\n      - run: npm ci\n')],
    ['permisos anidados en el job', GOOD.replace('    timeout-minutes: 15\n', '    timeout-minutes: 15\n    permissions:\n      contents: write\n')],
    ['permisos amplios', GOOD.replace('  contents: read', '  contents: write')],
    ['continue-on-error', GOOD.replace('      - run: npm run build', '      - run: npm run build\n        continue-on-error: true')],
    ['filtro de rutas', GOOD.replace('    types: [opened, synchronize]', '    types: [opened, synchronize]\n    paths: [src/**]')],
    ['sin pull_request', GOOD.replace('  pull_request:\n    types: [opened, synchronize]\n', '')],
    ['sin branches-ignore', GOOD.replace('    branches-ignore: [main]', '    branches: [main]')],
    ['job con otro nombre', GOOD.replace('  bundle:\n', '  secretos:\n')],
    ['timeout distinto de 15', GOOD.replace('timeout-minutes: 15', 'timeout-minutes: 30')],
    ['sin timeout', GOOD.replace('    timeout-minutes: 15\n', '')],
    ['sin caché', GOOD.replace('          cache: npm\n', '')],
    ['credenciales persistentes', GOOD.replace('          persist-credentials: false\n', '')],
    ['ref del checkout distinto', GOOD.replace('github.event.pull_request.head.sha || github.sha', 'github.ref')],
    ['grupo de concurrencia sin evento', GOOD.replace('bundle-\${{ github.event_name }}-', 'bundle-')],
    ['grupo de concurrencia con otro prefijo', GOOD.replace('group: bundle-', 'group: db-')],
    ['versión de checkout distinta', GOOD.replace('checkout@v7', 'checkout@v6')],
  ];
  for (const [name, text] of defects) assert.notDeepEqual(checkBundle(text, REF), [], name);
});

test('HT-35 los otros workflows conservan sus jobs', () => {
  assert.match(readFileSync(HARNESS, 'utf8'), /^ {2}harness-consistency:\s*$/m);
  assert.match(readFileSync(QUALITY, 'utf8'), /^ {2}quality:\s*$/m);
  assert.match(readFileSync(DB, 'utf8'), /^ {2}db:\s*$/m);
});
