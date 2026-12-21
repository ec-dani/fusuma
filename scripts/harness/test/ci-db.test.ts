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
  const version = text.match(/^\s*version:\s*(\S+)\s*$/m)?.[1];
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

export { QUALITY };
