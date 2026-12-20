// Artefactos del cambio: plantillas, secciones obligatorias, especificación y plan (§3.3.2 a §3.3.4).
import { join } from 'node:path';
import { existsSync } from 'node:fs';
import { readText, readTextIfExists, HarnessError, unique, matchesAny } from './util.ts';
import { stripComments, splitSections, normalizeTitle, findSection, firstTable, codeSpans } from './md.ts';
import { REQUIRED_SECTIONS, SENSITIVE_GLOBS, TEST_LEVELS } from './model.ts';
import type { Repo } from './repo.ts';

export const TEMPLATES_DIR = '.claude/skills/dev-flow/templates';

export function templatePath(repo: Repo, file: string): string {
  return repo.abs(join(TEMPLATES_DIR, file));
}

export function readTemplate(repo: Repo, file: string): string {
  const p = templatePath(repo, file);
  if (!existsSync(p)) throw new HarnessError(`Falta la plantilla ${TEMPLATES_DIR}/${file}.`, 'HC-19');
  return readText(p);
}

export function instantiate(template: string, id: string, title: string): string {
  return template.replace(/<id>/g, id).replace(/<título>/g, title);
}

export interface Finding {
  hc: string;
  level: 'error' | 'warn';
  message: string;
  fix?: string;
}

const ID_ANY = /(?<![A-Za-z0-9-])(?:T\d-\d{2}|CHG-\d{3}|(?:RNF|RF|INV|RN|AD|SEC|AT|TP|VER|REV|DP|IC|IR|HR|HC|HD|HT|HV|C|D|R|A)-\d{1,3})(?![A-Za-z0-9-])/g;

export function citedIds(text: string): string[] {
  return unique(stripComments(text).match(ID_ANY) ?? []);
}

function meaningful(text: string): string {
  return stripComments(text)
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l !== '' && !/^\|?\s*:?-{3,}/.test(l))
    .join('\n');
}

/** HC-02: secciones obligatorias completas. */
export function checkSections(file: string, text: string, template: string | null): Finding[] {
  const required = REQUIRED_SECTIONS[file];
  if (!required) return [];
  const findings: Finding[] = [];
  const sections = splitSections(text, 2);
  const tSections = template ? splitSections(template, 2) : [];
  for (const title of required) {
    const key = normalizeTitle(title);
    const sec = sections.find((s) => s.key === key);
    if (!sec) {
      findings.push({ hc: 'HC-02', level: 'error', message: `${file}: falta la sección «${title}».`, fix: 'Añádela con el título de la plantilla.' });
      continue;
    }
    if (/RELLENAR/.test(sec.content)) {
      findings.push({ hc: 'HC-02', level: 'error', message: `${file} § ${title}: contiene el marcador RELLENAR.`, fix: 'Complétala y borra el comentario RELLENAR.' });
      continue;
    }
    const body = meaningful(sec.content);
    const tSec = tSections.find((s) => s.key === key);
    const tBody = tSec ? meaningful(tSec.content) : '';
    const headerOnly = body.split('\n').every((l) => l.startsWith('|')) && body.split('\n').length <= 1;
    if (body === '' || body === tBody || headerOnly) {
      findings.push({ hc: 'HC-02', level: 'error', message: `${file} § ${title}: está vacía o igual que la plantilla.`, fix: 'Escribe el contenido o «No aplica: <motivo>».' });
      continue;
    }
    const na = /^no aplica:?\s*(.*)$/i.exec(body);
    if (na && (na[1] ?? '').trim().length < 10) {
      findings.push({ hc: 'HC-02', level: 'error', message: `${file} § ${title}: «No aplica» necesita un motivo de al menos 10 caracteres.` });
    }
  }
  return findings;
}

// ---------------------------------------------------------------- especificación

export interface AcceptanceCriterion {
  id: string;
  criterion: string;
  tests: string[];
  level: string;
}

export interface SpecInfo {
  criteria: AcceptanceCriterion[];
  /** Rutas de §7, o vacío si «Ninguno.» */
  docs: string[];
  docsNone: boolean;
  newRequirements: string[];
  openDecisions: string[];
  errors: Finding[];
}

export function parseSpec(text: string): SpecInfo {
  const body = stripComments(text);
  const errors: Finding[] = [];
  const criteria: AcceptanceCriterion[] = [];
  const caSec = findSection(body, 'Criterios de aceptación');
  const caTable = caSec ? firstTable(caSec.content) : undefined;
  if (!caTable || caTable.rows.length === 0) {
    errors.push({ hc: 'HC-04', level: 'error', message: '03-spec.md §3: falta la tabla | Id | Criterio | Prueba | Nivel | con al menos un criterio.' });
  } else {
    const seen = new Set<string>();
    for (const row of caTable.rows) {
      const [id = '', criterion = '', testCell = '', level = ''] = row;
      if (!/^CA-\d+$/.test(id)) errors.push({ hc: 'HC-04', level: 'error', message: `03-spec.md §3: id «${id}» no es CA-<n>.` });
      if (seen.has(id)) errors.push({ hc: 'HC-04', level: 'error', message: `03-spec.md §3: ${id} repetido.` });
      seen.add(id);
      const tests = testCell.match(/(?<![A-Za-z0-9-])(?:AT|TP|VER|REV)-\d{1,3}(?![A-Za-z0-9-])/g) ?? [];
      if (tests.length === 0) errors.push({ hc: 'HC-04', level: 'error', message: `03-spec.md §3: ${id} no cita una prueba AT, TP, VER o REV.` });
      const levels = level.split(/[,\s]+/).filter(Boolean);
      if (levels.length === 0 || levels.some((l) => !(TEST_LEVELS as readonly string[]).includes(l))) {
        errors.push({ hc: 'HC-04', level: 'error', message: `03-spec.md §3: ${id} tiene nivel «${level}»; usa ${TEST_LEVELS.join(', ')}.` });
      }
      if (criterion.includes('Dado …') || /-xx\b/.test(testCell)) {
        errors.push({ hc: 'HC-04', level: 'error', message: `03-spec.md §3: ${id} conserva texto de ejemplo de la plantilla.` });
      }
      criteria.push({ id, criterion, tests, level });
    }
  }

  let docs: string[] = [];
  let docsNone = false;
  const dSec = findSection(body, 'Documentos de especificación afectados');
  if (dSec) {
    const table = firstTable(dSec.content);
    const rows = table?.rows.filter((r) => (r[0] ?? '').trim() !== '') ?? [];
    if (rows.length > 0) {
      for (const r of rows) {
        const spans = codeSpans(r[0] ?? '');
        const path = spans[0];
        if (!path) errors.push({ hc: 'HC-16', level: 'error', message: `03-spec.md §7: la ruta «${r[0]}» debe ir entre comillas invertidas.` });
        else docs.push(path.replace(/^\.\//, ''));
      }
    } else if (/^\s*ningun[oa]\.?\s*$/im.test(dSec.content)) {
      docsNone = true;
    } else {
      errors.push({ hc: 'HC-16', level: 'error', message: '03-spec.md §7: debe tener la tabla de documentos o «Ninguno.».' });
    }
  }
  docs = unique(docs).sort();

  const newRequirements: string[] = [];
  const rSec = findSection(body, 'Requisitos');
  for (const row of (rSec ? firstTable(rSec.content)?.rows : undefined) ?? []) {
    if (/nuevo|modificado/i.test(row[2] ?? '') && row[0]) newRequirements.push(...(row[0].match(/(?:RNF|RF|INV|RN|SEC|AD)-\d{1,3}/g) ?? []));
  }

  const openDecisions: string[] = [];
  const oSec = findSection(body, 'Decisiones abiertas');
  if (oSec) {
    const blocks = oSec.content.match(/^>\s*\*\*DA-\d+\.\*\*.*$/gm) ?? [];
    for (const b of blocks) {
      const id = /DA-\d+/.exec(b)?.[0] ?? '';
      if (!/\*\*Propuesta:\*\*/.test(b)) errors.push({ hc: 'HC-02', level: 'error', message: `03-spec.md §8: ${id} no tiene **Propuesta:** en la misma línea.` });
      openDecisions.push(id);
    }
  }
  return { criteria, docs, docsNone, newRequirements, openDecisions, errors };
}

// ---------------------------------------------------------------- plan

export interface PlanTask {
  id: string;
  title: string;
  dependsOn: string[];
  files: string[];
  tests: string[];
  command: string;
  tdd: boolean;
  tddReason: string;
  dod: string[];
  doneWhen: string;
}

export interface PlanInfo {
  tasks: PlanTask[];
  errors: Finding[];
}

const PLAN_FIELDS = ['Depende de', 'Ficheros', 'Pruebas', 'Comando', 'TDD', 'DoD', 'Hecho cuando'] as const;

export function parsePlan(text: string): PlanInfo {
  const body = stripComments(text);
  const errors: Finding[] = [];
  const tasks: PlanTask[] = [];
  const sec = findSection(body, 'Tareas');
  if (!sec) return { tasks, errors: [{ hc: 'HC-05', level: 'error', message: '04-plan.md: falta la sección «## 2. Tareas».' }] };
  const subs = splitSections(sec.content, 3);
  for (const s of subs) {
    const hm = /^(P\d+)\s*·\s*(.+)$/.exec(s.title);
    if (!hm) {
      errors.push({ hc: 'HC-05', level: 'error', message: `04-plan.md: el encabezado «### ${s.title}» no es «### P<n> · <título>».` });
      continue;
    }
    const id = hm[1] as string;
    const fields = new Map<string, string>();
    for (const line of s.content.split('\n')) {
      const m = /^\s*-\s+\*\*([^*:]+):\*\*\s*(.*)$/.exec(line);
      if (!m) continue;
      const key = (m[1] as string).trim();
      if (fields.has(key)) errors.push({ hc: 'HC-05', level: 'error', message: `04-plan.md ${id}: «${key}» aparece dos veces.` });
      fields.set(key, (m[2] as string).trim());
    }
    for (const f of PLAN_FIELDS) if (!fields.has(f)) errors.push({ hc: 'HC-05', level: 'error', message: `04-plan.md ${id}: falta «- **${f}:**».` });
    const dep = fields.get('Depende de') ?? '';
    const dependsOn = /^(—|-|ninguna|ninguno)?$/i.test(dep) ? [] : dep.split(/[,\s]+/).filter(Boolean);
    const files = codeSpans(fields.get('Ficheros') ?? '');
    if (fields.has('Ficheros') && files.length === 0) errors.push({ hc: 'HC-05', level: 'error', message: `04-plan.md ${id}: «Ficheros» necesita al menos una ruta entre comillas invertidas.` });
    const tests = (fields.get('Pruebas') ?? '').match(/(?<![A-Za-z0-9-])(?:AT|TP|VER|REV)-\d{1,3}(?![A-Za-z0-9-])/g) ?? [];
    const command = codeSpans(fields.get('Comando') ?? '')[0] ?? '';
    const tddRaw = fields.get('TDD') ?? '';
    let tdd = true;
    let tddReason = '';
    if (/^obligatorio$/i.test(tddRaw)) tdd = true;
    else {
      const na = /^no aplica:\s*(.+)$/i.exec(tddRaw);
      if (na && (na[1] as string).trim().length >= 10) {
        tdd = false;
        tddReason = (na[1] as string).trim();
      } else if (fields.has('TDD')) {
        errors.push({ hc: 'HC-05', level: 'error', message: `04-plan.md ${id}: «TDD» debe ser «obligatorio» o «no aplica: <motivo de 10+ caracteres>».` });
      }
    }
    if (!command) errors.push({ hc: 'HC-05', level: 'error', message: `04-plan.md ${id}: «Comando» debe tener un comando entre comillas invertidas (obligatorio con TDD; si no aplica, la comprobación de «Hecho cuando»).` });
    const dod = (fields.get('DoD') ?? '').match(/§\s*\d+(?:\.\d+)?/g)?.map((d) => d.replace(/§\s*/, '')) ?? [];
    if (fields.has('DoD') && dod.length === 0) errors.push({ hc: 'HC-05', level: 'error', message: `04-plan.md ${id}: «DoD» debe citar secciones como §2, §3.3.` });
    const doneWhen = fields.get('Hecho cuando') ?? '';
    if (fields.has('Hecho cuando') && doneWhen.length < 5) errors.push({ hc: 'HC-05', level: 'error', message: `04-plan.md ${id}: «Hecho cuando» está vacío.` });
    tasks.push({ id, title: (hm[2] as string).trim(), dependsOn, files, tests, command, tdd, tddReason, dod, doneWhen });
  }
  if (tasks.length === 0) errors.push({ hc: 'HC-05', level: 'error', message: '04-plan.md: no hay ninguna tarea «### P<n> · <título>» fuera de comentarios.' });
  const ids = new Set<string>();
  for (const t of tasks) {
    if (ids.has(t.id)) errors.push({ hc: 'HC-05', level: 'error', message: `04-plan.md: ${t.id} repetida.` });
    ids.add(t.id);
  }
  for (const t of tasks) for (const d of t.dependsOn) if (!ids.has(d)) errors.push({ hc: 'HC-05', level: 'error', message: `04-plan.md ${t.id}: depende de ${d}, que no existe.` });
  const cycle = findCycle(tasks);
  if (cycle) errors.push({ hc: 'HC-05', level: 'error', message: `04-plan.md: dependencias en ciclo: ${cycle.join(' → ')}.` });
  return { tasks, errors };
}

function findCycle(tasks: readonly PlanTask[]): string[] | null {
  const deps = new Map(tasks.map((t) => [t.id, t.dependsOn]));
  const state = new Map<string, 1 | 2>();
  const stack: string[] = [];
  const visit = (id: string): string[] | null => {
    if (state.get(id) === 2) return null;
    if (state.get(id) === 1) return [...stack.slice(stack.indexOf(id)), id];
    state.set(id, 1);
    stack.push(id);
    for (const d of deps.get(id) ?? []) {
      if (!deps.has(d)) continue;
      const c = visit(d);
      if (c) return c;
    }
    stack.pop();
    state.set(id, 2);
    return null;
  };
  for (const t of tasks) {
    const c = visit(t.id);
    if (c) return c;
  }
  return null;
}

/** Rutas de las tareas que caen en SENSITIVE_GLOBS (§3.6), sin repetir y ordenadas. */
export function sensitiveTaskFiles(tasks: readonly PlanTask[]): string[] {
  const hit = (f: string): boolean => matchesAny(f, SENSITIVE_GLOBS) || SENSITIVE_GLOBS.some((g) => f.startsWith(g.replace('/**', '/')));
  return unique(tasks.flatMap((t) => t.files.filter(hit))).sort();
}

export function readArtifact(changeDir: string, file: string): string | null {
  return readTextIfExists(join(changeDir, file));
}

/** Las tareas de un cambio ligero están en la sección «3. Tareas» de 03-spec.md (§3.3.4); si no, en 04-plan.md. */
export function loadPlan(changeDir: string, level?: string): PlanInfo {
  if (level === 'light') {
    const spec = readArtifact(changeDir, '03-spec.md');
    if (spec === null) throw new HarnessError('No existe 03-spec.md.', 'HC-05');
    return parsePlan(spec);
  }
  const text = readArtifact(changeDir, '04-plan.md');
  if (text === null) throw new HarnessError('No existe 04-plan.md.', 'HC-05');
  return parsePlan(text);
}

export function loadSpec(changeDir: string): SpecInfo {
  const text = readArtifact(changeDir, '03-spec.md');
  if (text === null) throw new HarnessError('No existe 03-spec.md.', 'HC-04');
  return parseSpec(text);
}

/** Secciones de DEFINITION_OF_DONE: «1», «2», «2.1»… */
export function dodSections(repo: Repo): Set<string> | null {
  const text = readTextIfExists(repo.abs('docs/DEFINITION_OF_DONE.md'));
  if (text === null) return null;
  const out = new Set<string>();
  for (const m of text.matchAll(/^#{2,3}\s+(\d+(?:\.\d+)?)\.?\s/gm)) out.add(m[1] as string);
  return out;
}

/** Bloque generado de 07-verification.md. */
export const GATES_START = '<!-- harness:gates:start -->';
export const GATES_END = '<!-- harness:gates:end -->';

export function extractGatesBlock(text: string): string | null {
  const s = text.indexOf(GATES_START);
  const e = text.indexOf(GATES_END);
  if (s < 0 || e < 0 || e < s) return null;
  return text.slice(s + GATES_START.length, e);
}

export function replaceGatesBlock(text: string, block: string): string {
  const s = text.indexOf(GATES_START);
  const e = text.indexOf(GATES_END);
  if (s < 0 || e < 0 || e < s) throw new HarnessError('07-verification.md: faltan los marcadores del bloque generado.', 'HC-19');
  return `${text.slice(0, s + GATES_START.length)}\n${block.trim()}\n${text.slice(e)}`;
}
