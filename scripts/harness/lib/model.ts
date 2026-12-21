// Modelo de estado del harness (docs/HARNESS_SPEC.md §3).

export const PHASES = [
  'discovery',
  'impact',
  'specification',
  'planning',
  'awaiting-approval',
  'implementation',
  'verification',
  'completion',
  'done',
  'cancelled',
] as const;
export type Phase = (typeof PHASES)[number];

export function isPhase(v: string): v is Phase {
  return (PHASES as readonly string[]).includes(v);
}

/** Orden de las fases del flujo (cancelled queda fuera). */
export function phaseIndex(p: Phase): number {
  return p === 'cancelled' ? -1 : PHASES.indexOf(p);
}

export function atLeast(p: Phase, min: Phase): boolean {
  return p !== 'cancelled' && phaseIndex(p) >= phaseIndex(min);
}

/** Niveles de tarea (HARNESS_SPEC §3.6). Un `state.md` sin `level` es de nivel completo. */
export const LEVELS = ['light', 'full'] as const;
export type Level = (typeof LEVELS)[number];

export function levelOf(fm: Record<string, string>): Level {
  return fm.level === 'light' ? 'light' : 'full';
}

/** Nivel por defecto de un cambio nuevo (§3.6): completo para `harness` y las tareas de F2 y F4. */
export function defaultLevel(id: string, type: string): Level {
  return type === 'harness' || /^T[24]-/.test(id) ? 'full' : 'light';
}

/** Fase en la que empieza un cambio de cada nivel. */
export function startPhase(level: Level): Phase {
  return level === 'light' ? 'specification' : 'discovery';
}

export const CHANGE_TYPES = ['feature', 'fix', 'refactor', 'docs', 'harness', 'deps', 'chore'] as const;
export type ChangeType = (typeof CHANGE_TYPES)[number];

export const TASK_STATUSES = ['pending', 'in-progress', 'red', 'green', 'done'] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

export const ID_RE = /^(T\d-\d{2}|CHG-\d{3})$/;
export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const SLUG_MAX = 40;
export const DIR_RE = /^(T\d-\d{2}|CHG-\d{3})-([a-z0-9]+(?:-[a-z0-9]+)*)$/;
/** Rama `<id en minúsculas>-<slug>`, con prefijo de tipo opcional (`feature/`, `fix/`…). */
export const BRANCH_RE = /^(?:(?:feature|feat|fix|refactor|docs|harness|deps|chore)\/)?(t\d-\d{2}|chg-\d{3})-([a-z0-9]+(?:-[a-z0-9]+)*)$/;

export function branchToId(branch: string): string | null {
  const m = BRANCH_RE.exec(branch);
  return m ? (m[1] as string).toUpperCase() : null;
}

export function branchName(id: string, slug: string): string {
  return `${id.toLowerCase()}-${slug}`;
}

export const MAIN_BRANCH = 'main';

/** Artefacto que crea cada fase al entrar en ella. */
export const PHASE_ARTIFACT: Partial<Record<Phase, string>> = {
  discovery: '01-discovery.md',
  impact: '02-impact.md',
  specification: '03-spec.md',
  planning: '04-plan.md',
  implementation: '06-tdd-log.md',
  verification: '07-verification.md',
  completion: '08-completion.md',
};

/** Artefacto que hay que completar para salir de cada fase (HC-02). */
export const EXIT_ARTIFACT: Partial<Record<Phase, string>> = {
  discovery: '01-discovery.md',
  impact: '02-impact.md',
  specification: '03-spec.md',
  planning: '04-plan.md',
  verification: '07-verification.md',
  completion: '08-completion.md',
};

export const DEFINITION_FILES = ['01-discovery.md', '02-impact.md', '03-spec.md', '04-plan.md'] as const;
export const CLOSING_FILES = ['07-verification.md', '08-completion.md'] as const;
export const CLI_ONLY_FILES = ['state.md', '05-approval.md', '06-tdd-log.md'] as const;

export const REQUIRED_SECTIONS: Record<string, readonly string[]> = {
  '01-discovery.md': ['Qué se quiere cambiar', 'Por qué', 'Problema que resuelve', 'Origen', 'Fuera de alcance', 'Preguntas abiertas'],
  '02-impact.md': [
    'Requisitos',
    'Arquitectura',
    'Modelo de datos',
    'Seguridad',
    'Clasificador IA',
    'Funcionalidades afectadas',
    'Dependencias y contratos',
    'Riesgos',
    'Skills aplicadas',
  ],
  '03-spec.md': [
    'Objetivo',
    'Requisitos',
    'Criterios de aceptación',
    'Decisiones de diseño',
    'Contratos',
    'Fuera de alcance',
    'Documentos de especificación afectados',
    'Decisiones abiertas',
  ],
  '03-spec-light.md': ['Objetivo', 'Criterios de aceptación', 'Tareas', 'Fuera de alcance', 'Documentos de especificación afectados', 'Decisiones abiertas'],
  '04-plan.md': ['Estrategia', 'Tareas', 'Orden y paralelismo', 'Riesgos del plan', 'Definition of Done aplicable', 'Revisión previa'],
  '07-verification.md': [
    'Quality gates',
    'Criterios de aceptación',
    'Definition of Done',
    'Revisión de código',
    'Revisión de seguridad',
    'Ficheros fuera del alcance del plan',
  ],
  '08-completion.md': [
    'Resumen',
    'Documentación actualizada',
    'Trazabilidad',
    'Estado del proyecto',
    'Desviaciones',
    'Trabajo nuevo propuesto',
    'Pull request',
  ],
};

export const NORMATIVE_DOCS = [
  'docs/PRODUCT_SPEC.md',
  'docs/FUNCTIONAL_REQUIREMENTS.md',
  'docs/DOMAIN_MODEL.md',
  'docs/ARCHITECTURE.md',
  'docs/DATA_MODEL.md',
  'docs/AI_SPECIFICATION.md',
  'docs/SECURITY_SPEC.md',
  'docs/ACCEPTANCE_TESTS.md',
  'docs/TEST_PLAN.md',
  'docs/DEFINITION_OF_DONE.md',
  'docs/IMPLEMENTATION_PLAN.md',
  'docs/DEPLOYMENT_PLAN.md',
  'docs/HARNESS_SPEC.md',
  'docs/process/DEV_FLOW.md',
] as const;

export const REGISTRY_DOCS = ['docs/TASK_BREAKDOWN.md', 'docs/TRACEABILITY_MATRIX.md', 'README.md', 'changes/INDEX.md'] as const;

/** Cambios que podrían aprobarse con `channel: manual`. Vacío: el kit trae los canales prompt y cli (§4.4). */
export const BOOTSTRAP_IDS: readonly string[] = [];

/** Cambios autorizados a tocar dependencias además del tipo `deps` (DP-15). */
export const DEPS_IDS = ['T1-02'] as const;

/** Rutas que obligan a revisión de seguridad (§3.3.1). */
export const SENSITIVE_GLOBS = ['supabase/**', 'src/server/supabase/**', 'src/server/actions/**', 'src/proxy.ts', 'src/server/classifier/**'] as const;

export interface Transition {
  from: Phase;
  to: Phase;
  command: string;
}

/** Transiciones válidas (§3.2). `cancelled` se admite desde cualquier fase. */
export const TRANSITIONS: readonly Transition[] = [
  { from: 'discovery', to: 'impact', command: 'advance' },
  { from: 'impact', to: 'specification', command: 'advance' },
  { from: 'specification', to: 'planning', command: 'advance' },
  { from: 'planning', to: 'awaiting-approval', command: 'advance' },
  // Nivel ligero (§3.2): la especificación lleva el plan y pide la aprobación; `promote` pasa a nivel completo.
  { from: 'specification', to: 'awaiting-approval', command: 'advance' },
  { from: 'specification', to: 'discovery', command: 'promote' },
  { from: 'awaiting-approval', to: 'implementation', command: 'approve' },
  { from: 'awaiting-approval', to: 'specification', command: 'reject' },
  { from: 'awaiting-approval', to: 'planning', command: 'reject' },
  { from: 'implementation', to: 'verification', command: 'advance' },
  { from: 'verification', to: 'implementation', command: 'back' },
  { from: 'verification', to: 'completion', command: 'advance' },
  { from: 'completion', to: 'verification', command: 'back' },
  { from: 'completion', to: 'done', command: 'advance' },
  // Solo con el PR sin fusionar (§3.2): lo comprueba `back` contra la rama base.
  { from: 'done', to: 'verification', command: 'back' },
  { from: 'implementation', to: 'specification', command: 'reopen' },
  { from: 'implementation', to: 'planning', command: 'reopen' },
  { from: 'verification', to: 'specification', command: 'reopen' },
  { from: 'verification', to: 'planning', command: 'reopen' },
  { from: 'completion', to: 'specification', command: 'reopen' },
  { from: 'completion', to: 'planning', command: 'reopen' },
];

export function isValidTransition(from: Phase, to: Phase): boolean {
  if (to === 'cancelled') return from !== 'done' && from !== 'cancelled';
  return TRANSITIONS.some((t) => t.from === from && t.to === to);
}

/** Siguiente fase de `advance`. */
export const ADVANCE_NEXT: Partial<Record<Phase, Phase>> = {
  discovery: 'impact',
  impact: 'specification',
  specification: 'planning',
  planning: 'awaiting-approval',
  implementation: 'verification',
  verification: 'completion',
  completion: 'done',
};

/** Siguiente fase de `advance` según el nivel. */
export function nextPhase(level: Level, from: Phase): Phase | undefined {
  if (level === 'light' && from === 'specification') return 'awaiting-approval';
  return ADVANCE_NEXT[from];
}

/** Fases en las que la aprobación debe ser válida para escribir código o empujar la rama. */
export const APPROVED_PHASES: readonly Phase[] = ['implementation', 'verification', 'completion', 'done'];

export const NEXT_ACTION: Record<Phase, string> = {
  discovery: 'Completar 01-discovery.md (skill dev-flow, fase 1), confirmarlo en git y `advance`.',
  impact: 'Completar 02-impact.md con las nueve dimensiones, confirmarlo y `advance`.',
  specification: 'Completar 03-spec.md y los documentos de docs/ que cambian (en el nivel ligero, con la sección Tareas y sin 01, 02 ni 04), confirmarlo y `advance`; el ligero pide la aprobación aquí.',
  planning: 'Completar 04-plan.md, pasar spec-reviewer, confirmar en git y `advance` para solicitar la aprobación.',
  'awaiting-approval': 'Esperar a Dani: `APRUEBO <id>` o `RECHAZO <id>: <motivo>`. No escribir nada del cambio.',
  implementation: 'Confirmar la aprobación en git si no lo está; después, por cada tarea: `task start`, `tdd red`, `tdd green`, `tdd refactor`, `task done`.',
  verification: 'Confirmar en git, `verify`, completar 07-verification.md (code-reviewer y security-reviewer si aplica) y `advance`.',
  completion: 'Completar 08-completion.md, TASK_BREAKDOWN, TRACEABILITY_MATRIX, `index`, abrir el PR y `advance`.',
  done: 'Esperar la revisión y la fusión del PR por Dani.',
  cancelled: 'Ninguna: el cambio está cancelado.',
};

export const TEST_LEVELS = ['U', 'DB', 'E2E', 'EVAL', 'SMOKE', 'REV'] as const;
