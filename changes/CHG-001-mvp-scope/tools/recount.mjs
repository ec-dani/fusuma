// Recuento de CHG-001 para REV-05 (TEST_PLAN §3.2). Solo lee; no escribe nada.
// Uso, desde la raíz del repositorio: node changes/CHG-001-mvp-scope/tools/recount.mjs
// Sale con 1 si encuentra una incoherencia; imprime las cifras que citan los documentos.
import { readFileSync } from 'node:fs';

const read = (p) => readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const tb = read('docs/TASK_BREAKDOWN.md');
const tm = read('docs/TRACEABILITY_MATRIX.md');
const ip = read('docs/IMPLEMENTATION_PLAN.md');
const ms = read('docs/MVP_SCOPE.md');
const tp = read('docs/TEST_PLAN.md');

const problems = [];
const fail = (msg) => problems.push(msg);
const sorted = (xs) => [...xs].sort();
const same = (a, b) => JSON.stringify(sorted(a)) === JSON.stringify(sorted(b));

// 1. Índice de TASK_BREAKDOWN §2
const tasks = new Map();
for (const row of tb.split('\n').filter((l) => /^\| T\d-\d{2} \|/.test(l))) {
  const [id, title, phase, size, , deps, wave] = row.split('|').slice(1, -1).map((s) => s.trim());
  tasks.set(id, { id, title, phase, size, wave, deps: deps === '—' ? [] : deps.split(',').map((s) => s.trim()), post: /\(fuera del MVP\)/.test(title) });
}

// 2. Fichas
const fichas = new Map();
const parts = tb.split(/^#### (T\d-\d{2}) · /m);
for (let i = 1; i < parts.length; i += 2) {
  let body = parts[i + 1];
  const cut = body.search(/^### /m);
  if (cut >= 0) body = body.slice(0, cut);
  const k = body.indexOf('**Criterios de aceptación:**');
  const caBlock = k < 0 ? '' : body.slice(k).split(/^\*\*Pruebas:\*\*/m)[0];
  const header = (body.match(/Depende de: (.*)$/m) ?? [, ''])[1];
  const meta = /^Fase (F\d) · Tamaño \*\*([SM])\*\*/m.exec(body) ?? [];
  fichas.set(parts[i], {
    cas: (caBlock.match(/^- \[[ x]\] /gm) ?? []).length,
    phase: meta[1], size: meta[2],
    tests: [...((body.match(/^\*\*Pruebas:\*\*(.*)$/m) ?? [, ''])[1].matchAll(/\b(?:AT|TP)-\d{2}\b/g))].map((m) => m[0]),
    deps: header.startsWith('—') ? [] : [...header.replace(/\(.*?\)/g, '').matchAll(/T\d-\d{2}/g)].map((m) => m[0]),
    post: /\*\*Fuera del MVP\*\*/.test(body),
    done: /\*\*Estado:\*\*\s*hecha/i.test(body),
    cubre: (body.match(/^\*\*Cubre:\*\*(.*)$/m) ?? [, ''])[1].match(/\b(?:RF|RNF|SEC)-\d{2}\b/g) ?? [],
  });
}
if (!same(tasks.keys(), fichas.keys())) fail('El índice y las fichas no tienen las mismas tareas.');
for (const [id, t] of tasks) {
  const f = fichas.get(id);
  if (!f) continue;
  if (!same(t.deps, f.deps)) fail(`${id}: dependencias del índice (${t.deps.join(', ') || '—'}) distintas de las de la ficha (${f.deps.join(', ') || '—'}).`);
  if (t.post !== f.post) fail(`${id}: «fuera del MVP» no coincide entre el índice y la ficha.`);
  if (t.phase !== f.phase || t.size !== f.size) fail(`${id}: fase y tamaño ${t.phase} ${t.size} en el índice, ${f.phase} ${f.size} en la ficha.`);
  if (f.cas === 0) fail(`${id}: ficha sin criterios de aceptación.`);
}

// 3. Grafo: dependencias existentes, fase, ciclos, redundancia, MVP cerrado
let depCount = 0;
const ph = (id) => Number(id[1]);
for (const t of tasks.values()) {
  for (const d of t.deps) {
    depCount++;
    if (!tasks.has(d)) fail(`${t.id} depende de ${d}, que no existe.`);
    else {
      if (ph(d) > ph(t.id)) fail(`${t.id} depende de ${d}, de una fase posterior.`);
      if (!t.post && tasks.get(d).post) fail(`${t.id}, del MVP, depende de ${d}, que está fuera.`);
    }
  }
}
const order = [];
const mark = new Map();
const visit = (id, stack) => {
  if (mark.get(id) === 2) return;
  if (mark.get(id) === 1) return fail(`Ciclo: ${[...stack, id].join(' → ')}`);
  mark.set(id, 1);
  for (const d of tasks.get(id)?.deps ?? []) if (tasks.has(d)) visit(d, [...stack, id]);
  mark.set(id, 2);
  order.push(id);
};
for (const id of tasks.keys()) visit(id, []);
const anc = new Map();
for (const id of order) {
  const s = new Set();
  for (const d of tasks.get(id).deps) { s.add(d); for (const a of anc.get(d) ?? []) s.add(a); }
  anc.set(id, s);
}
for (const t of tasks.values()) for (const d of t.deps) for (const o of t.deps) if (o !== d && anc.get(o)?.has(d)) fail(`${t.id}: ${d} es redundante (ya llega por ${o}).`);

// 4. Oleadas del MVP frente a la columna del índice y a IMPLEMENTATION_PLAN §6.1
const wave = new Map();
for (const id of order) {
  const t = tasks.get(id);
  if (t.post) continue;
  wave.set(id, t.deps.length ? Math.max(...t.deps.map((d) => wave.get(d))) + 1 : 1);
}
for (const t of tasks.values()) {
  const expected = t.post ? '—' : String(wave.get(t.id));
  if (t.wave !== expected) fail(`${t.id}: oleada ${t.wave} en el índice; la calculada es ${expected}.`);
}
const byWave = new Map();
for (const [id, w] of wave) byWave.set(w, [...(byWave.get(w) ?? []), id]);
const ipWaves = ip.slice(ip.indexOf('### 6.1'), ip.indexOf('### 6.2'));
const ipRows = [...ipWaves.matchAll(/^\| (\d+) \| (T.*?) \|$/gm)].map((m) => [Number(m[1]), m[2].split(', ')]);
if (ipRows.length !== byWave.size) fail(`IMPLEMENTATION_PLAN §6.1 tiene ${ipRows.length} oleadas; las calculadas son ${byWave.size}.`);
for (const [w, ids] of ipRows) if (!same(ids, byWave.get(w) ?? [])) fail(`IMPLEMENTATION_PLAN §6.1, oleada ${w}: ${ids.join(', ')}; la calculada es ${sorted(byWave.get(w) ?? []).join(', ')}.`);

// 5. Ruta crítica del MVP (S = ½, M = 1), con y sin las tareas hechas
const critical = (zeroDone) => {
  const best = new Map();
  for (const id of order) {
    const t = tasks.get(id);
    if (t.post) continue;
    const u = zeroDone && fichas.get(id)?.done ? 0 : t.size === 'M' ? 1 : 0.5;
    let b = { len: 0, path: [] };
    for (const d of t.deps) if (best.get(d).len > b.len) b = best.get(d);
    best.set(id, { len: b.len + u, path: [...b.path, id] });
  }
  const end = [...best.values()].sort((a, b) => b.len - a.len)[0];
  const effort = [...tasks.values()].filter((t) => !t.post).reduce((s, t) => s + (zeroDone && fichas.get(t.id)?.done ? 0 : t.size === 'M' ? 1 : 0.5), 0);
  const path = zeroDone ? end.path.filter((id) => !fichas.get(id)?.done) : end.path;
  return { units: end.len, path, effort };
};
const all = critical(false);
const pending = critical(true);
const arrow = (p) => p.join(' → ');
if (!ip.includes(arrow(all.path))) fail(`IMPLEMENTATION_PLAN §6.2 no contiene la ruta calculada: ${arrow(all.path)}`);
if (!ms.includes(arrow(pending.path))) fail(`MVP_SCOPE §5 no contiene la ruta calculada sin hechas: ${arrow(pending.path)}`);

// 6. TRACEABILITY_MATRIX §2 a §4 frente al «Cubre» de las fichas
const cov = new Map();
for (const [id, f] of fichas) for (const r of f.cubre) cov.set(r, [...(cov.get(r) ?? []), id]);
const matrix = tm.slice(tm.indexOf('## 2. Requisitos funcionales'));
for (const line of matrix.split('\n')) {
  const m = /^\| ((?:RF|RNF|SEC)-\d{2}) \|/.exec(line);
  if (!m) continue;
  const cell = line.split('|').map((c) => c.trim()).find((c) => /T\d-\d{2}/.test(c)) ?? '';
  const listed = cell.match(/T\d-\d{2}/g) ?? [];
  if (!same(listed, cov.get(m[1]) ?? [])) fail(`TRACEABILITY_MATRIX ${m[1]}: ${listed.join(', ')}; según «Cubre»: ${sorted(cov.get(m[1]) ?? []).join(', ')}.`);
}

// 7. TEST_PLAN §3.1 y §3.2 frente al campo «Pruebas» de las fichas, en los dos sentidos
const planned = new Map();
for (const line of tp.split('\n')) {
  const m = /^\| ((?:AT|TP)-\d{2}) \|/.exec(line);
  if (!m) continue;
  const cells = line.split('|').map((c) => c.trim()).filter(Boolean);
  const cell = cells.length === 2 ? cells[1] : cells[cells.length - 1]; // §3.1: | AT | tareas |; §3.2 y §3.3: la última columna
  planned.set(m[1], new Set(cell.match(/T\d-\d{2}/g) ?? []));
}
// T7-01 no escribe pruebas: cierra la suite y cita rangos («AT-01 a AT-37»).
for (const [id, f] of fichas) for (const t of f.tests) if (id !== 'T7-01' && planned.has(t) && !planned.get(t).has(id)) fail(`${id} escribe ${t} según su ficha, pero TEST_PLAN no la asigna a ${id}.`);
for (const [t, ids] of planned) for (const id of ids) if (fichas.has(id) && !fichas.get(id).tests.includes(t)) fail(`TEST_PLAN asigna ${t} a ${id}, pero su ficha no la lista en «Pruebas».`);
const atParts = { 'AT-27': ['T3-04', 'T6-13'], 'AT-28': ['T3-09', 'T6-09', 'T3-04', 'T6-13'] };
for (const [at, ids] of Object.entries(atParts)) for (const id of ids) if (!planned.get(at)?.has(id)) fail(`TEST_PLAN §3.1: ${at} sin ${id}.`);

// Cifras
const mvp = [...tasks.values()].filter((t) => !t.post);
const fmt = (n) => String(n).replace('.', ',');
const caTotal = [...fichas.values()].reduce((s, f) => s + f.cas, 0);
const widest = Math.max(...[...byWave.values()].map((x) => x.length));
const claims = [
  [tm, `datos de las ${tasks.size} tareas`], [tm, `${depCount} de ${depCount}`], [tm, `(${caTotal} casillas en total`],
  [tm, `${mvp.reduce((s, t) => s + fichas.get(t.id).cas, 0)} en las ${mvp.length} del MVP`],
  [tm, `**${byWave.size} oleadas** para las ${mvp.length} tareas del MVP; la más ancha (oleada 10) tiene ${widest} tareas`],
  [tm, `Ruta crítica del MVP de ${all.path.length} tareas** (${fmt(all.units)} unidades frente a ${fmt(all.effort)} de esfuerzo total del MVP; ${fmt(pending.units)} y ${fmt(pending.effort)}`],
  [ip, `Son ${all.path.length} tareas.`], [ip, `suma ${fmt(all.units)} unidades (${fmt(pending.units)} sin T1-01, ya hecha) frente a ${fmt(all.effort)} de esfuerzo total del MVP (${fmt(pending.effort)} pendientes)`],
  [ip, `${tasks.size - 3} tareas del núcleo, más tres opcionales`], [ip, `son ${mvp.length} de esas tareas`],
  [ms, `El MVP son ${mvp.length} de las ${tasks.size} tareas`], [ms, `el MVP pasa a ${fmt(pending.effort)}`],
  [ms, `| MVP con DM-02 y DM-04 | **${fmt(pending.units)}** | **${pending.path.length}** | ${byWave.size} |`],
  [ms, `| **Total** | **${mvp.length}** | **${tasks.size - mvp.length}** |`],
];
for (const [doc, text] of claims) if (!doc.includes(text)) fail(`Cifra no encontrada en el documento: «${text}».`);
console.log(`Tareas: ${tasks.size} (MVP ${mvp.length}, fuera ${tasks.size - mvp.length}: ${[...tasks.values()].filter((t) => t.post).map((t) => t.id).join(', ')})`);
console.log(`Dependencias: ${depCount}`);
console.log(`Criterios de aceptación: ${[...fichas.values()].reduce((s, f) => s + f.cas, 0)} (MVP ${mvp.reduce((s, t) => s + fichas.get(t.id).cas, 0)})`);
console.log(`Oleadas del MVP: ${byWave.size}; la más ancha, ${Math.max(...[...byWave.values()].map((x) => x.length))} tareas`);
console.log(`Ruta crítica del MVP: ${fmt(all.units)} unidades, ${all.path.length} tareas, esfuerzo ${fmt(all.effort)}`);
console.log(`Sin las hechas: ${fmt(pending.units)} unidades, ${pending.path.length} tareas, esfuerzo ${fmt(pending.effort)}`);
if (problems.length) {
  console.log(`\n${problems.length} incoherencias:`);
  for (const p of problems) console.log(`- ${p}`);
  process.exit(1);
}
console.log('\nSin incoherencias.');
