// Puerta de aprobación (docs/HARNESS_SPEC.md §4): hashes, validez y canales humanos.
import { join } from 'node:path';
import { existsSync } from 'node:fs';
import { HarnessError, normalizeText, sha256, readText, readTextIfExists, writeText, cell } from './util.ts';
import { parseFrontmatter, serializeFrontmatter, findSection, firstTable, splitSections, stripComments } from './md.ts';
import { parseSpec } from './artifacts.ts';
import { BOOTSTRAP_IDS, NORMATIVE_DOCS } from './model.ts';
import type { Repo, ChangeRef } from './repo.ts';
import { loadState, saveState, addHistory, type State } from './state.ts';

export interface Hashes {
  /** Hash de los criterios de aceptación (§3.3.8): lo que aprueba Dani desde la v1.5. */
  criteria: string;
  /** Hashes completos de especificación y plan, solo para solicitudes y aprobaciones antiguas. */
  spec: string;
  plan: string;
  docs: string;
  docList: string[];
}

export const APPROVAL_KEYS = ['change', 'decision', 'approver', 'channel', 'at', 'spec_sha256', 'plan_sha256', 'docs_sha256', 'reason'] as const;

/**
 * Hash de la sección «Criterios de aceptación» (HARNESS_SPEC §3.3.8): desde el encabezado hasta el siguiente `##`,
 * sin comentarios HTML y normalizado. Falla en cerrado si la sección falta, está repetida o queda vacía (HR-08).
 */
export function criteriaHash(specText: string): string {
  const sections = splitSections(stripComments(specText), 2).filter((s) => s.key === 'criterios de aceptación');
  if (sections.length === 0) throw new HarnessError('03-spec.md no tiene la sección «Criterios de aceptación»: no se puede calcular el hash de aprobación.', 'HC-06');
  if (sections.length > 1) throw new HarnessError('03-spec.md tiene la sección «Criterios de aceptación» repetida: no se puede calcular el hash de aprobación.', 'HC-06');
  const content = (sections[0] as { content: string }).content;
  if (content.trim() === '') throw new HarnessError('La sección «Criterios de aceptación» de 03-spec.md está vacía: no se puede calcular el hash de aprobación.', 'HC-06');
  return sha256(normalizeText(content));
}

/** Una solicitud o aprobación con `plan_sha256` no vacío es anterior a la v1.5 (§4.3). */
export function isLegacyHash(planSha: string | undefined): boolean {
  return (planSha ?? '') !== '';
}

export function computeHashes(repo: Repo, change: ChangeRef): Hashes {
  const specText = readTextIfExists(join(change.dir, '03-spec.md'));
  const planText = readTextIfExists(join(change.dir, '04-plan.md'));
  if (specText === null) throw new HarnessError('Falta 03-spec.md para calcular los hashes.', 'HC-06');
  const spec = parseSpec(specText);
  const docList = spec.docs.filter((d) => (NORMATIVE_DOCS as readonly string[]).includes(d)).sort();
  let concat = '';
  for (const d of docList) {
    // docs_sha256 es solo informativo desde la v1.5 (HR-05): un documento ausente no impide calcular ni validar.
    const content = readTextIfExists(repo.abs(d));
    if (content === null) continue;
    concat += `${d}\n${content}\n`;
  }
  return { criteria: criteriaHash(specText), spec: sha256(normalizeText(specText)), plan: planText === null ? '' : sha256(normalizeText(planText)), docs: sha256(concat), docList };
}

export interface Approval {
  data: Record<string, string>;
  history: string[][];
}

export function approvalPath(change: ChangeRef): string {
  return join(change.dir, '05-approval.md');
}

export function readApproval(change: ChangeRef): Approval | null {
  const p = approvalPath(change);
  if (!existsSync(p)) return null;
  return parseApproval(readText(p), p);
}

export function parseApproval(text: string, what = '05-approval.md'): Approval {
  const { data, body } = parseFrontmatter(text, what);
  for (const k of APPROVAL_KEYS) if (!(k in data)) throw new HarnessError(`${what}: falta el campo «${k}».`, 'HC-19');
  const hSec = findSection(body, 'Historial');
  const history = hSec ? (firstTable(hSec.content)?.rows ?? []) : [];
  return { data, history };
}

export interface Validity {
  valid: boolean;
  reasons: string[];
}

/** HC-06: aprobación vigente y ligada al contenido actual (§4.3). */
export function approvalValidity(repo: Repo, change: ChangeRef, approval?: Approval | null): Validity {
  const reasons: string[] = [];
  let a: Approval | null;
  try {
    a = approval === undefined ? readApproval(change) : approval;
  } catch (e) {
    return { valid: false, reasons: [(e as Error).message] };
  }
  if (!a) return { valid: false, reasons: ['no existe 05-approval.md'] };
  const d = a.data;
  if (d.change !== change.id) reasons.push(`05-approval.md es de «${d.change}», no de ${change.id}`);
  if (d.decision !== 'approved') reasons.push(`la decisión vigente es «${d.decision}»`);
  const channel = d.channel ?? '';
  if (channel === 'manual') {
    if (!BOOTSTRAP_IDS.includes(change.id)) reasons.push('el canal manual no se admite: se aprueba con `APRUEBO <id>` o con `approve` en la terminal de Dani (§4.4)');
  } else if (!['prompt', 'cli'].includes(channel)) reasons.push(`canal «${channel}» no válido`);
  if (!(d.approver ?? '').trim()) reasons.push('approver está vacío');
  try {
    const h = computeHashes(repo, change);
    if (isLegacyHash(d.plan_sha256)) {
      // Aprobación anterior a la v1.5: especificación y plan completos, sin docs/ (§4.3).
      if (d.spec_sha256 !== h.spec) reasons.push('03-spec.md ha cambiado desde la aprobación');
      if (d.plan_sha256 !== h.plan) reasons.push('04-plan.md ha cambiado desde la aprobación');
    } else if (d.spec_sha256 !== h.criteria) reasons.push('los criterios de aceptación han cambiado desde la aprobación');
  } catch (e) {
    reasons.push((e as Error).message);
  }
  return { valid: reasons.length === 0, reasons };
}

function writeApproval(change: ChangeRef, data: Record<string, string>, previous: Approval | null): void {
  const rows = previous ? previous.history.map((r) => `| ${r.map(cell).join(' | ')} |`) : [];
  rows.push(`| ${data.at} | ${data.decision} | ${cell(data.approver ?? '')} | ${data.channel} | ${cell(data.reason || '—')} |`);
  const text = [
    serializeFrontmatter(data, APPROVAL_KEYS),
    '# Aprobación del cambio',
    '',
    '> Escrito por un canal humano del harness (`docs/HARNESS_SPEC.md` §4.2). Claude no lo crea ni lo edita.',
    '',
    '## Historial',
    '',
    '| Fecha (UTC) | Decisión | Aprobador | Canal | Motivo |',
    '| --- | --- | --- | --- | --- |',
    ...rows,
    '',
  ].join('\n');
  writeText(approvalPath(change), text);
}

export interface DecisionInput {
  channel: 'prompt' | 'cli';
  now: string;
  reason?: string;
}

function preconditions(repo: Repo, change: ChangeRef): { state: State; hashes: Hashes; approver: string } {
  const state = loadState(change.dir);
  if (state.fm.phase !== 'awaiting-approval') {
    throw new HarnessError(`${change.id} está en «${state.fm.phase}», no en awaiting-approval. Solo se aprueba o rechaza una solicitud pendiente.`, 'HC-06');
  }
  const hashes = computeHashes(repo, change);
  const changed: string[] = [];
  if (isLegacyHash(state.fm.request_plan_sha256)) {
    if (hashes.spec !== state.fm.request_spec_sha256) changed.push('03-spec.md');
    if (hashes.plan !== state.fm.request_plan_sha256) changed.push('04-plan.md');
  } else if (hashes.criteria !== state.fm.request_spec_sha256) changed.push('los criterios de aceptación');
  if (changed.length) {
    throw new HarnessError(`Ha cambiado desde la solicitud: ${changed.join(', ')}. No se puede aprobar: Claude debe volver a solicitar con \`reopen\` y \`advance\`.`, 'HC-06');
  }
  const approver = repo.userName();
  if (!approver) throw new HarnessError('git config user.name está vacío; configúralo para firmar la decisión.', 'HC-06');
  return { state, hashes, approver };
}

export function approve(repo: Repo, change: ChangeRef, input: DecisionInput): State {
  const { state, hashes, approver } = preconditions(repo, change);
  let previous: Approval | null = null;
  try {
    previous = readApproval(change);
  } catch {
    previous = null;
  }
  writeApproval(
    change,
    {
      change: change.id,
      decision: 'approved',
      approver,
      channel: input.channel,
      at: input.now,
      ...(isLegacyHash(state.fm.request_plan_sha256)
        ? { spec_sha256: hashes.spec, plan_sha256: hashes.plan, docs_sha256: hashes.docs }
        : { spec_sha256: hashes.criteria, plan_sha256: '', docs_sha256: '' }),
      reason: '',
    },
    previous,
  );
  addHistory(state, input.now, 'awaiting-approval', 'implementation', `${approver} (${input.channel})`, 'Especificación y plan aprobados');
  state.fm.phase = 'implementation';
  saveState(change.dir, state, input.now);
  return state;
}

export function reject(repo: Repo, change: ChangeRef, input: DecisionInput): State {
  const reason = (input.reason ?? '').trim();
  if (reason.length < 3) throw new HarnessError('El rechazo necesita un motivo.', 'HC-06');
  const state = loadState(change.dir);
  if (state.fm.phase !== 'awaiting-approval') throw new HarnessError(`${change.id} está en «${state.fm.phase}», no en awaiting-approval.`, 'HC-06');
  const approver = repo.userName();
  if (!approver) throw new HarnessError('git config user.name está vacío; configúralo para firmar la decisión.', 'HC-06');
  let hashes: Hashes | null = null;
  try {
    hashes = computeHashes(repo, change);
  } catch {
    hashes = null;
  }
  let previous: Approval | null = null;
  try {
    previous = readApproval(change);
  } catch {
    previous = null;
  }
  writeApproval(
    change,
    {
      change: change.id,
      decision: 'rejected',
      approver,
      channel: input.channel,
      at: input.now,
      ...(isLegacyHash(state.fm.request_plan_sha256)
        ? { spec_sha256: hashes?.spec ?? '', plan_sha256: hashes?.plan ?? '', docs_sha256: hashes?.docs ?? '' }
        : { spec_sha256: hashes?.criteria ?? '', plan_sha256: '', docs_sha256: '' }),
      reason,
    },
    previous,
  );
  // En el nivel ligero no hay fase de planning: el plan es la sección «Tareas» de la especificación (§3.6).
  const to = /^plan:/i.test(reason) && state.fm.level !== 'light' ? 'planning' : 'specification';
  addHistory(state, input.now, 'awaiting-approval', to, `${approver} (${input.channel})`, `Rechazado: ${reason}`);
  state.fm.phase = to;
  for (const k of ['request_spec_sha256', 'request_plan_sha256', 'request_docs_sha256', 'requested_at']) state.fm[k] = '';
  saveState(change.dir, state, input.now);
  return state;
}

export const APPROVE_RE = /^\s*APRUEBO\s+(T\d-\d{2}|CHG-\d{3})\s*$/;
export const REJECT_RE = /^\s*RECHAZO\s+(T\d-\d{2}|CHG-\d{3})\s*:\s*([\s\S]+?)\s*$/;
