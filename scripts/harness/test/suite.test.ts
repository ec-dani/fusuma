// TP-19: la suite del harness se ejecuta entera (TEST_PLAN §3.2, HC-13).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const MARKERS = ['only', 'skip', 'todo'].join('|');
/** Marcador como método de test, it, describe o suite. */
const METHOD = new RegExp(`\\b(?:test|it|describe|suite)\\.(?:${MARKERS})\\s*\\(`);
/** Marcador como opción en el objeto que se pasa a la prueba. */
const OPTION = new RegExp(`\\{[^}]*\\b(?:${MARKERS})\\s*:`);

function markers(source: string): string[] {
  return source.split('\n').filter((line) => METHOD.test(line) || OPTION.test(line));
}

test('TP-19 ninguna prueba del harness usa .only, .skip ni .todo', () => {
  // El detector reconoce cada forma (texto construido por partes para no detectarse a sí mismo).
  for (const m of ['only', 'skip', 'todo']) {
    assert.equal(markers(`test.${m}('x', () => {});`).length, 1, `método ${m}`);
    assert.equal(markers(`test('x', { ${m}: true }, () => {});`).length, 1, `opción ${m}`);
    assert.equal(markers(`test('x', (t) => { t.${m}('motivo'); });`).length, 1, `contexto t.${m}`);
    assert.equal(markers(`test('x', {\n  timeout: 10,\n  ${m}: true,\n}, () => {});`).length, 1, `opción ${m} en varias líneas`);
  }
  assert.equal(markers("test('TP-19 normal', () => {});").length, 0);

  const dir = dirname(fileURLToPath(import.meta.url));
  const files = readdirSync(dir).filter((f) => f.endsWith('.test.ts'));
  assert.ok(files.length > 0, 'sin ficheros de prueba');
  const found = files.flatMap((f) => markers(readFileSync(join(dir, f), 'utf8')).map((l) => `${f}: ${l.trim()}`));
  assert.deepEqual(found, []);
});
