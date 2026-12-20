// Huella de los documentos de CHG-001 que el hash de la aprobación no cubre (DD-4 de 03-spec.md).
// Normaliza como HARNESS_SPEC §3.3.8: sin BOM, fines de línea LF y un único salto final.
// Uso, desde la raíz del repositorio:
//   node changes/CHG-001-mvp-scope/tools/hashes.mjs           imprime las huellas
//   node changes/CHG-001-mvp-scope/tools/hashes.mjs --check   las compara con las de 04-plan.md §1; sale con 1 si alguna difiere
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const DOCS = ['docs/MVP_SCOPE.md', 'docs/TASK_BREAKDOWN.md', 'docs/TRACEABILITY_MATRIX.md'];
const PLAN = 'changes/CHG-001-mvp-scope/04-plan.md';

const normalize = (text) => text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').replace(/\n*$/, '\n');
const sha = (path) => createHash('sha256').update(normalize(readFileSync(path, 'utf8')), 'utf8').digest('hex');

const current = new Map(DOCS.map((d) => [d, sha(d)]));
if (!process.argv.includes('--check')) {
  for (const [d, h] of current) console.log(`| \`${d}\` | \`${h}\` |`);
  process.exit(0);
}
const plan = readFileSync(PLAN, 'utf8');
let bad = 0;
for (const [d, h] of current) {
  const m = new RegExp(`\\| \`${d.replace(/[.]/g, '\\.')}\` \\| \`([0-9a-f]{64})\` \\|`).exec(plan);
  if (!m) { console.log(`${d}: no está en ${PLAN}`); bad++; continue; }
  if (m[1] !== h) { console.log(`${d}: ha cambiado desde la solicitud (${m[1].slice(0, 12)}… → ${h.slice(0, 12)}…)`); bad++; continue; }
  console.log(`${d}: igual que en la solicitud`);
}
process.exit(bad ? 1 : 0);
