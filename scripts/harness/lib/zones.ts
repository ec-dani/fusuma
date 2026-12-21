// Zonas de ficheros y decisión de escritura (docs/HARNESS_SPEC.md §11, HR-22).
import { matchesAny } from './util.ts';
import { NORMATIVE_DOCS, atLeast, phaseIndex, type Phase } from './model.ts';
import type { TaskStatus } from './model.ts';

export type Zone =
  | 'outside'
  | 'secret'
  | 'emergency'
  | 'cli-only'
  | 'gates-block'
  | 'change-def'
  | 'change-close'
  | 'change-extra'
  | 'other-change'
  | 'normative'
  | 'registry'
  | 'harness'
  | 'production'
  | 'tests'
  | 'config'
  | 'rest';

export const CONTROLLED_ZONES: readonly Zone[] = ['secret', 'emergency', 'cli-only', 'gates-block', 'change-def', 'change-close', 'change-extra', 'other-change', 'normative', 'registry', 'harness', 'production', 'tests', 'config'];

/** Zonas cuyo primer commit debe ser posterior a la aprobación (HC-07) y que exigen aprobación (HC-06). */
export const CODE_ZONES: readonly Zone[] = ['production', 'tests', 'config', 'harness'];

const HARNESS_GLOBS = ['CLAUDE.md', '.gitattributes', '.claude/**', 'scripts/harness/**', '.githooks/**', '.github/workflows/**', '.github/pull_request_template.md', 'changes/README.md'];
const REGISTRY_GLOBS = ['docs/TASK_BREAKDOWN.md', 'docs/TRACEABILITY_MATRIX.md', 'README.md'];
const PRODUCTION_GLOBS = ['src/**', 'supabase/**', 'scripts/**', 'data/**'];
const CONFIG_GLOBS = ['package.json', 'package-lock.json', '**/*.config.*', 'tsconfig*.json', '.env.example', '.nvmrc', '.gitignore', 'public/**', '.github/**'];
const DEF_FILES: Record<string, Phase> = {
  '01-discovery.md': 'discovery',
  '02-impact.md': 'impact',
  '03-spec.md': 'specification',
  '04-plan.md': 'planning',
};

export interface Classified {
  zone: Zone;
  /** Para zonas de cambio: id del cambio de la carpeta. */
  changeId?: string;
  file?: string;
}

/** Clasifica una ruta relativa (con `/`) respecto al cambio activo. */
export function classify(rel: string | null, activeId: string | null): Classified {
  if (rel === null) return { zone: 'outside' };
  const p = rel.replace(/^\.\//, '');
  const base = p.split('/').pop() ?? p;
  if (/^\.env(\..+)?$/.test(base) && base !== '.env.example') return { zone: 'secret' };
  if (p === '.claude/settings.local.json') return { zone: 'emergency' };
  if (p === 'changes/INDEX.md') return { zone: 'cli-only' };
  const cm = /^changes\/((T\d-\d{2}|CHG-\d{3})-[^/]+)\/(.+)$/.exec(p);
  if (cm) {
    const changeId = cm[2] as string;
    const file = cm[3] as string;
    if (changeId !== activeId) return { zone: 'other-change', changeId, file };
    if (['state.md', '05-approval.md', '06-tdd-log.md'].includes(file)) return { zone: 'cli-only', changeId, file };
    if (file in DEF_FILES) return { zone: 'change-def', changeId, file };
    if (file === '07-verification.md' || file === '08-completion.md') return { zone: 'change-close', changeId, file };
    return { zone: 'change-extra', changeId, file };
  }
  if (matchesAny(p, HARNESS_GLOBS)) return { zone: 'harness' };
  if ((NORMATIVE_DOCS as readonly string[]).includes(p)) return { zone: 'normative' };
  if (matchesAny(p, REGISTRY_GLOBS)) return { zone: 'registry' };
  if (p.startsWith('tests/')) return { zone: 'tests' };
  if (matchesAny(p, PRODUCTION_GLOBS)) return { zone: 'production' };
  if (matchesAny(p, CONFIG_GLOBS)) return { zone: 'config' };
  return { zone: 'rest' };
}

export interface WriteContext {
  branch: string;
  activeId: string | null;
  /** El cambio activo tiene carpeta y state.md legible. */
  phase: Phase | null;
  type: string | null;
  /** `light` o `full` (§3.6); ausente en cambios anteriores a la v1.5. */
  level?: string | null;
  approvalValid: boolean;
  approvalReasons: string[];
  taskId: string | null;
  taskStatus: TaskStatus | null;
  taskTdd: boolean | null;
  /** Error al leer el estado (fallo en cerrado, HR-08). */
  error: string | null;
}

export interface Decision {
  allow: boolean;
  reason: string;
}

const allow: Decision = { allow: true, reason: '' };

function deny(msg: string): Decision {
  return { allow: false, reason: `Bloqueado por el harness (HR-22): ${msg}` };
}

/** Decide si Claude puede escribir en una ruta ya clasificada (§11). */
export function decideWrite(c: Classified, ctx: WriteContext): Decision {
  const z = c.zone;
  if (z === 'outside') return allow;
  if (z === 'secret') return deny('los ficheros .env* (salvo .env.example) no se leen ni se escriben desde Claude Code.');
  if (z === 'emergency') return deny('.claude/settings.local.json es el interruptor de emergencia de Dani (HR-43). Claude no lo crea ni lo edita.');
  if (ctx.error) {
    if (z === 'rest') return allow;
    return deny(`no se pudo leer el estado del cambio (${ctx.error}). Por seguridad se deniega la escritura en zonas controladas (HR-08). Ejecuta \`node scripts/harness/cli.ts check\` para ver el problema.`);
  }
  if (z === 'cli-only') return deny(`${c.file ?? 'changes/INDEX.md'} solo lo escribe el CLI del harness (o, 05-approval.md, los canales de Dani). Usa el comando del CLI que corresponda.`);
  if (z === 'gates-block') return deny('el bloque entre <!-- harness:gates:start --> y <!-- harness:gates:end --> solo lo escribe `verify`.');
  if (z === 'other-change') return deny(`changes/ de ${c.changeId} pertenece a otro cambio. Cada cambio se trabaja en su rama.`);
  if (!ctx.activeId) {
    return deny(`la rama «${ctx.branch}» no es la de un cambio. Crea uno con \`node scripts/harness/cli.ts new <id> <slug> --type <tipo>\` o cámbiate a su rama.`);
  }
  if (!ctx.phase) return deny(`la rama es de ${ctx.activeId}, pero no existe su carpeta en changes/. Créala con \`new\` o cámbiate de rama.`);
  const phase = ctx.phase;
  const id = ctx.activeId;
  const phaseMsg = `${id} está en \`${phase}\``;
  if (phase === 'done' || phase === 'cancelled') {
    if (z === 'rest') return allow;
    if (phase === 'done') return deny(`${phaseMsg}; el cambio está cerrado. Si su PR sigue sin fusionar y hay que reverificar tras integrar \`main\`, \`back ${id}\` lo devuelve a verification (§3.2); si no, abre otro cambio.`);
    return deny(`${phaseMsg}; el cambio está cerrado. Para seguir, abre otro cambio.`);
  }
  switch (z) {
    case 'change-def': {
      const created = DEF_FILES[c.file ?? ''] as Phase;
      if (atLeast(phase, created) && phaseIndex(phase) <= phaseIndex('planning')) return allow;
      // La especificación y el plan se ajustan tras la aprobación (HR-05): lo que liga son los criterios de aceptación y
      // HC-06 bloquea la producción en cuanto cambian.
      if ((c.file === '03-spec.md' || c.file === '04-plan.md') && (phase === 'implementation' || phase === 'verification')) return allow;
      const reopenTo = ctx.level === 'light' ? 'specification' : 'specification|planning';
      if (phase === 'awaiting-approval') return deny(`${phaseMsg}; los criterios de aceptación están en revisión de Dani y la solicitud guarda su hash. Si hace falta cambiar algo: \`reopen ${id} --to ${reopenTo} --reason "…"\`.`);
      if (phaseIndex(phase) < phaseIndex(created)) return deny(`${phaseMsg}; ${c.file} se escribe a partir de la fase ${created}. Completa la fase actual y \`advance\`.`);
      if (c.file === '03-spec.md' || c.file === '04-plan.md') return deny(`${phaseMsg}; ${c.file} ya no se edita. Para cambiar el alcance: \`reopen ${id} --to ${reopenTo} --reason "…"\`.`);
      return deny(`${phaseMsg}; ${c.file} es de una fase ya cerrada y no cambia. Para cambiar el alcance: \`reopen ${id} --to ${reopenTo} --reason "…"\`.`);
    }
    case 'change-close':
      if (phase === 'verification' || phase === 'completion') return allow;
      return deny(`${phaseMsg}; ${c.file} se escribe en verification y completion.`);
    case 'change-extra':
      return allow;
    case 'normative':
      if (phase === 'specification' || phase === 'planning') return allow;
      return deny(`${phaseMsg}; los documentos normativos de docs/ solo cambian en specification o planning, listados en la §7 de la especificación. Si hace falta: \`reopen ${id} --to specification --reason "…"\`.`);
    case 'registry':
      if (phase === 'specification' || phase === 'planning' || phase === 'completion') return allow;
      return deny(`${phaseMsg}; TASK_BREAKDOWN, TRACEABILITY_MATRIX y README se actualizan en specification, planning o completion.`);
    case 'harness':
    case 'production':
    case 'tests':
    case 'config': {
      if (z === 'harness' && ctx.type !== 'harness') return deny(`${phaseMsg}; el harness (CLAUDE.md, .gitattributes, .claude/, scripts/harness/, .githooks/, workflows) solo cambia en un cambio de tipo \`harness\` aprobado (HR-09).`);
      if (phase !== 'implementation') {
        const next = atLeast(phase, 'verification') ? `Para corregir, vuelve con \`back ${id}\`.` : 'El código necesita especificación y plan aprobados. Siguiente paso: completar la fase y `advance`; después, la aprobación de Dani.';
        return deny(`${phaseMsg}; ${zoneName(z)} solo se escribe en implementation. ${next}`);
      }
      if (!ctx.approvalValid) return deny(`${phaseMsg}, pero la aprobación no es válida (${ctx.approvalReasons.join('; ')}). Si cambiaron los criterios de aceptación, hace falta una nueva aprobación de Dani: \`reopen --to specification\`, \`advance\` y su APRUEBO.`);
      if (!ctx.taskId || !ctx.taskStatus) return deny(`${phaseMsg} sin tarea en curso. Empieza la siguiente del plan con \`node scripts/harness/cli.ts task start ${id} <P>\`.`);
      if (z === 'production' && ctx.taskTdd && ctx.taskStatus === 'in-progress') {
        return deny(`${phaseMsg}; la tarea ${ctx.taskId} tiene TDD obligatorio y aún no tiene RED. Escribe primero la prueba (tests/) y regístrala con \`node scripts/harness/cli.ts tdd red ${id} ${ctx.taskId}\` (HR-06).`);
      }
      return allow;
    }
    case 'rest':
      return allow;
    default:
      return deny(`zona desconocida para ${c.file ?? 'la ruta'}.`);
  }
}

function zoneName(z: Zone): string {
  switch (z) {
    case 'production':
      return 'el código de producción';
    case 'tests':
      return 'las pruebas';
    case 'config':
      return 'la configuración';
    case 'harness':
      return 'el harness';
    default:
      return z;
  }
}
