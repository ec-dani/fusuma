// Guarda de comandos de shell y de herramientas MCP (docs/HARNESS_SPEC.md §8.2, HR-23, HR-25).
import { basename, resolve } from 'node:path';
import { classify, decideWrite, type WriteContext } from './zones.ts';
import { APPROVED_PHASES, DEPS_IDS, type Phase } from './model.ts';

export interface SimpleCommand {
  args: string[];
  redirects: string[];
}

export interface GuardContext {
  cwd: string;
  root: string;
  branch: string;
  rel: (abs: string) => string | null;
  write: WriteContext;
  /** Tipo del cambio activo (deps, harness…). */
  type: string | null;
}

export interface GuardDecision {
  deny: boolean;
  reason: string;
}

const OK: GuardDecision = { deny: false, reason: '' };

function no(rule: string, msg: string): GuardDecision {
  return { deny: true, reason: `Bloqueado por el harness (${rule}): ${msg}` };
}

// ---------------------------------------------------------------- análisis léxico

/** Divide una línea de shell en comandos simples. Extrae también `$(…)` y `` `…` ``. */
export function parseShell(input: string, depth = 0): SimpleCommand[] {
  const out: SimpleCommand[] = [];
  if (depth > 6) return out;
  let args: string[] = [];
  let redirects: string[] = [];
  let cur = '';
  let hasCur = false;
  let pendingRedirect = false;
  const pushWord = (): void => {
    if (!hasCur) return;
    if (pendingRedirect) {
      redirects.push(cur);
      pendingRedirect = false;
    } else args.push(cur);
    cur = '';
    hasCur = false;
  };
  const endCommand = (): void => {
    pushWord();
    if (args.length || redirects.length) out.push({ args, redirects });
    args = [];
    redirects = [];
  };
  const sub = (s: string): void => {
    out.push(...parseShell(s, depth + 1));
  };
  let i = 0;
  while (i < input.length) {
    const c = input[i] as string;
    if (c === "'") {
      const end = input.indexOf("'", i + 1);
      const stop = end < 0 ? input.length : end;
      cur += input.slice(i + 1, stop);
      hasCur = true;
      i = stop + 1;
      continue;
    }
    if (c === '"') {
      i++;
      while (i < input.length && input[i] !== '"') {
        if (input[i] === '\\' && i + 1 < input.length) {
          cur += input[i + 1];
          i += 2;
          continue;
        }
        if (input[i] === '$' && input[i + 1] === '(') {
          const end = matchParen(input, i + 1);
          sub(input.slice(i + 2, end));
          cur += input.slice(i, end + 1);
          i = end + 1;
          continue;
        }
        if (input[i] === '`') {
          const end = input.indexOf('`', i + 1);
          const stop = end < 0 ? input.length : end;
          sub(input.slice(i + 1, stop));
          i = stop + 1;
          continue;
        }
        cur += input[i];
        i++;
      }
      hasCur = true;
      i++;
      continue;
    }
    if (c === '\\' && i + 1 < input.length) {
      if (input[i + 1] === '\n') {
        i += 2;
        continue;
      }
      cur += input[i + 1];
      hasCur = true;
      i += 2;
      continue;
    }
    if (c === '$' && input[i + 1] === '(') {
      const end = matchParen(input, i + 1);
      sub(input.slice(i + 2, end));
      cur += input.slice(i, end + 1);
      hasCur = true;
      i = end + 1;
      continue;
    }
    if (c === '`') {
      const end = input.indexOf('`', i + 1);
      const stop = end < 0 ? input.length : end;
      sub(input.slice(i + 1, stop));
      hasCur = true;
      i = stop + 1;
      continue;
    }
    if (c === '#' && !hasCur) {
      const nl = input.indexOf('\n', i);
      i = nl < 0 ? input.length : nl;
      continue;
    }
    if (c === ' ' || c === '\t') {
      pushWord();
      i++;
      continue;
    }
    if (c === '\n' || c === ';' || c === '(' || c === ')' || (c === '{' && !hasCur && (input[i + 1] === ' ' || input[i + 1] === '\n')) || (c === '}' && !hasCur)) {
      endCommand();
      i++;
      continue;
    }
    if (c === '&' || c === '|') {
      if (c === '&' && input[i + 1] === '>') {
        pushWord();
        pendingRedirect = true;
        i += input[i + 2] === '>' ? 3 : 2;
        continue;
      }
      endCommand();
      i += input[i + 1] === c ? 2 : 1;
      continue;
    }
    if (c === '>' || (c === '<' && input[i + 1] !== '<')) {
      const fdOnly = /^\d$/.test(cur);
      if (fdOnly) {
        cur = '';
        hasCur = false;
      } else pushWord();
      if (c === '>') {
        if (input[i + 1] === '&') {
          // 2>&1: no es un fichero
          i += 2;
          while (i < input.length && /[\d-]/.test(input[i] as string)) i++;
          continue;
        }
        pendingRedirect = true;
        i += input[i + 1] === '>' || input[i + 1] === '|' ? 2 : 1;
      } else {
        i++;
        // entrada: la palabra siguiente no es destino de escritura
        pendingRedirect = false;
      }
      continue;
    }
    if (c === '<' && input[i + 1] === '<') {
      // here-doc: se ignora el cuerpo hasta el delimitador
      pushWord();
      let j = i + 2;
      if (input[j] === '<') {
        i = j + 1;
        continue;
      }
      if (input[j] === '-') j++;
      while (input[j] === ' ') j++;
      const m = /^['"]?([A-Za-z_][\w-]*)['"]?/.exec(input.slice(j));
      const delim = m ? (m[1] as string) : '';
      const lineEnd = input.indexOf('\n', j);
      if (!delim || lineEnd < 0) {
        i = j + (m ? m[0].length : 0);
        continue;
      }
      const rest = input.slice(lineEnd + 1);
      const close = new RegExp(`^\\s*${delim}\\s*$`, 'm').exec(rest);
      // el resto de la línea del here-doc se analiza; el cuerpo, no
      const lineRest = input.slice(j + (m ? m[0].length : 0), lineEnd);
      out.push(...withHead(args, redirects, parseShell(lineRest, depth + 1)));
      args = [];
      redirects = [];
      i = close ? lineEnd + 1 + close.index + close[0].length : input.length;
      continue;
    }
    cur += c;
    hasCur = true;
    i++;
  }
  endCommand();
  return out;
}

/** Une la cabecera de un comando con lo que sigue al delimitador del here-doc (`cat > f <<EOF | tee g`). */
function withHead(args: string[], redirects: string[], tail: SimpleCommand[]): SimpleCommand[] {
  const first = tail[0];
  if (!first) return [{ args, redirects }];
  return [{ args: [...args, ...first.args], redirects: [...redirects, ...first.redirects] }, ...tail.slice(1)];
}

function matchParen(s: string, open: number): number {
  let depth = 0;
  for (let i = open; i < s.length; i++) {
    if (s[i] === '(') depth++;
    else if (s[i] === ')') {
      depth--;
      if (depth === 0) return i;
    }
  }
  return s.length;
}

function prog(token: string): string {
  return basename(token.replace(/\\/g, '/'))
    .toLowerCase()
    .replace(/\.(exe|cmd|bat|ps1)$/, '');
}

const WRAPPERS = new Set(['sudo', 'command', 'builtin', 'exec', 'nohup', 'time', 'nice', 'stdbuf', 'doas', 'caffeinate', 'winpty']);
const SHELLS = new Set(['bash', 'sh', 'zsh', 'dash', 'ksh', 'fish', 'git-bash']);

/** Quita asignaciones y envoltorios; expande `bash -c`, `eval`, `xargs`, `npx`… */
export function unwrap(cmd: SimpleCommand, depth = 0): SimpleCommand[] {
  let a = [...cmd.args];
  while (a.length && /^[A-Za-z_][A-Za-z0-9_]*=/.test(a[0] as string)) a.shift();
  if (a.length === 0) return cmd.redirects.length ? [{ args: [], redirects: cmd.redirects }] : [];
  const p = prog(a[0] as string);
  if (depth > 6) return [{ args: a, redirects: cmd.redirects }];
  const again = (rest: string[]): SimpleCommand[] => unwrap({ args: rest, redirects: cmd.redirects }, depth + 1);
  if (WRAPPERS.has(p)) {
    let rest = a.slice(1);
    while (rest.length && (rest[0] as string).startsWith('-')) rest = rest.slice(rest[0] === '-n' || rest[0] === '-u' ? 2 : 1);
    return again(rest);
  }
  if (p === 'timeout') return again(a.slice(1).filter((x, i) => i > 0 || !/^\d/.test(x)).filter((x) => !x.startsWith('-')));
  if (p === 'env') {
    let rest = a.slice(1);
    while (rest.length && ((rest[0] as string).startsWith('-') || /^[A-Za-z_][A-Za-z0-9_]*=/.test(rest[0] as string))) rest = rest.slice(rest[0] === '-u' ? 2 : 1);
    return again(rest);
  }
  if (p === 'xargs') {
    let rest = a.slice(1);
    while (rest.length && (rest[0] as string).startsWith('-')) rest = rest.slice(/^-[IdEsLnP]$/.test(rest[0] as string) ? 2 : 1);
    return again(rest);
  }
  if (SHELLS.has(p) || p === 'powershell' || p === 'pwsh' || p === 'cmd') {
    const idx = a.findIndex((x, i) => i > 0 && /^(-c|-lc|-ic|-command|\/c|\/k|-encodedcommand)$/i.test(x));
    if (idx > 0) {
      const script = a.slice(idx + 1).join(' ');
      return parseShell(script, depth + 1).flatMap((c) => unwrap(c, depth + 1));
    }
    return [{ args: a, redirects: cmd.redirects }];
  }
  if (p === 'eval') return parseShell(a.slice(1).join(' '), depth + 1).flatMap((c) => unwrap(c, depth + 1));
  if (p === 'npx' || p === 'bunx' || p === 'pnpx') {
    let rest = a.slice(1);
    while (rest.length && (rest[0] as string).startsWith('-')) rest = rest.slice(/^(-p|--package)$/.test(rest[0] as string) ? 2 : 1);
    return [{ args: a, redirects: cmd.redirects }, ...again(rest)];
  }
  if ((p === 'pnpm' || p === 'yarn') && a[1] === 'dlx') return [{ args: a, redirects: cmd.redirects }, ...again(a.slice(2))];
  return [{ args: a, redirects: cmd.redirects }];
}

// ---------------------------------------------------------------- reglas

const CRITICAL_DIRS = ['.git', 'changes', '.claude', 'scripts/harness', '.githooks', 'docs', '.github', ''];
const CLI_TOKEN = /(^|[\\/])scripts[\\/]harness[\\/]cli\.ts$/;

export function guardBash(command: string, ctx: GuardContext): GuardDecision {
  // Regla de texto completo: aprobar, rechazar o fingir un hook desde el modelo (HR-04).
  if (/cli\.ts[\s\S]*\b(approve|reject|hook)\b/.test(command) || /\bharness\b[\s\S]*\s--\s+(approve|reject|hook)\b/.test(command)) {
    return no('HR-04', 'aprobar, rechazar o invocar los hooks del harness solo lo hace Dani (`APRUEBO <id>` en el prompt o `approve` en su terminal). Claude no puede ejecutar esos comandos.');
  }
  const commands = parseShell(command).flatMap((c) => unwrap(c));
  for (const c of commands) {
    const d = guardSimple(c, ctx);
    if (d.deny) return d;
  }
  return OK;
}

function nonFlags(args: readonly string[]): string[] {
  return args.filter((a) => !a.startsWith('-'));
}

function guardSimple(c: SimpleCommand, ctx: GuardContext): GuardDecision {
  for (const r of c.redirects) {
    const d = guardPath(r, ctx, 'redirección');
    if (d.deny) return d;
  }
  if (c.args.length === 0) return OK;
  const p = prog(c.args[0] as string);
  const rest = c.args.slice(1);
  switch (p) {
    case 'git':
      return guardGit(rest, ctx);
    case 'gh':
      return guardGh(rest, ctx);
    case 'claude':
      return no('HR-04', 'no se lanzan sesiones de Claude Code desde Bash: una sesión anidada podría escribir prompts en nombre de Dani.');
    case 'npx':
    case 'bunx':
    case 'pnpx':
      if (rest.some((x) => /^@anthropic-ai\/claude-code(@|$)/.test(x) || x === 'claude')) return no('HR-04', 'no se lanzan sesiones de Claude Code desde Bash.');
      return OK;
    case 'node':
    case 'tsx':
    case 'deno': {
      const ev = rest.findIndex((x) => /^(-e|--eval|-p|--print)$/.test(x));
      if (ev >= 0 && /harness|05-approval|approv/i.test(rest.slice(ev + 1).join(' '))) return no('HR-04', 'no se ejecuta código en línea que toque el harness o la aprobación.');
      if (rest.some((x) => CLI_TOKEN.test(x)) && rest.some((x) => /^(approve|reject|hook)$/.test(x))) return no('HR-04', 'approve, reject y hook solo los usa Dani o Claude Code, no el modelo.');
      return OK;
    }
    case 'supabase':
      return guardSupabase(rest);
    case 'vercel':
      return no('DP-16', 'las operaciones de Vercel (despliegues, variables, dominios) las hace Dani desde su máquina.');
    case 'npm':
    case 'pnpm':
    case 'yarn':
    case 'bun':
      return guardPackages(p, rest, ctx);
    case 'tee':
      return guardPaths(nonFlags(rest), ctx, 'tee');
    case 'cp':
    case 'install':
    case 'ln': {
      const nf = nonFlags(rest);
      const dest = nf[nf.length - 1];
      return dest ? guardPath(dest, ctx, p) : OK;
    }
    case 'mv':
    case 'rm':
    case 'unlink':
    case 'rmdir':
    case 'truncate':
    case 'touch':
    case 'shred':
    case 'remove-item':
    case 'set-content':
    case 'add-content':
    case 'out-file':
    case 'new-item':
    case 'move-item':
    case 'copy-item':
    case 'del':
    case 'erase': {
      const targets = nonFlags(rest);
      if ((p === 'rm' || p === 'remove-item' || p === 'rmdir') && rest.some((x) => /^-[a-zA-Z]*[rR]|^--recursive$|^-recurse$/i.test(x))) {
        for (const t of targets) {
          const rel = ctx.rel(resolve(ctx.cwd, t));
          if (rel !== null && CRITICAL_DIRS.includes(rel.replace(/\/+$/, ''))) return no('HR-23', `no se borra ${rel || 'la raíz del repositorio'} entero.`);
        }
      }
      return guardPaths(targets, ctx, p);
    }
    case 'sed':
    case 'perl': {
      if (!rest.some((x) => /^-[a-zA-Z]*i/.test(x) || x.startsWith('--in-place'))) return OK;
      const nf = nonFlags(rest);
      const hasE = rest.some((x) => x === '-e' || x === '--expression');
      return guardPaths(hasE ? nf : nf.slice(1), ctx, p);
    }
    case 'dd': {
      const of = rest.find((x) => x.startsWith('of='));
      return of ? guardPath(of.slice(3), ctx, 'dd') : OK;
    }
    default:
      return OK;
  }
}

function guardPaths(paths: readonly string[], ctx: GuardContext, how: string): GuardDecision {
  for (const t of paths) {
    const d = guardPath(t, ctx, how);
    if (d.deny) return d;
  }
  return OK;
}

function guardPath(target: string, ctx: GuardContext, how: string): GuardDecision {
  if (!target || target === '/dev/null' || /^(nul|NUL|\$null)$/.test(target) || target.startsWith('/dev/')) return OK;
  if (/[*?]/.test(target)) {
    // Un glob en una escritura sobre zonas de solo CLI se trata como esa zona.
    if (/(^|\/)changes\//.test(target) && /(state|05-approval|06-tdd-log|INDEX)/.test(target)) return no('HR-23', `${how} sobre ${target} podría tocar ficheros que solo escribe el CLI.`);
  }
  const rel = ctx.rel(resolve(ctx.cwd, target));
  const d = decideWrite(classify(rel, ctx.write.activeId), ctx.write);
  if (!d.allow) return { deny: true, reason: `${d.reason.replace('(HR-22)', '(HR-23)')} (escritura por shell: ${how} ${target})` };
  return OK;
}

function guardGit(args: string[], ctx: GuardContext): GuardDecision {
  let i = 0;
  while (i < args.length) {
    const a = args[i] as string;
    if (a === '-c') {
      if (/^core\.hookspath=/i.test(args[i + 1] ?? '')) return no('HR-23', 'no se cambian los git hooks (core.hooksPath).');
      i += 2;
      continue;
    }
    if (/^-c/.test(a) && /core\.hookspath/i.test(a)) return no('HR-23', 'no se cambian los git hooks (core.hooksPath).');
    if (a === '-C' || a === '--git-dir' || a === '--work-tree' || a === '--namespace') {
      i += 2;
      continue;
    }
    if (a.startsWith('-')) {
      i++;
      continue;
    }
    break;
  }
  const sub = args[i] ?? '';
  const rest = args.slice(i + 1);
  if (sub === 'config' && rest.some((x) => /core\.hookspath/i.test(x))) return no('HR-23', 'no se cambian los git hooks (core.hooksPath).');
  if (sub === 'commit') {
    if (rest.includes('--no-verify') || rest.some((x) => /^-[a-zA-Z]+$/.test(x) && shortHasBefore(x, 'n', 'mFCct'))) {
      return no('HR-23', 'no se saltan los git hooks (--no-verify / -n).');
    }
    if (ctx.branch === 'main' || ctx.branch === 'master') return no('HR-23', 'no se hacen commits en main. Cada cambio va en su rama (`new`).');
    return OK;
  }
  if (sub === 'rm' || sub === 'mv') return guardPaths(nonFlags(rest), ctx, `git ${sub}`);
  if (sub === 'push') return guardPush(rest, ctx);
  if ((sub === 'merge' || sub === 'rebase' || sub === 'cherry-pick' || sub === 'reset' || sub === 'revert') && (ctx.branch === 'main' || ctx.branch === 'master')) {
    if (sub === 'reset' && rest.every((x) => x !== '--hard' && !/^(origin\/)?main$/.test(x))) return OK;
    return no('HR-23', `no se modifica main localmente (git ${sub}). Los cambios llegan a main por PR que fusiona Dani.`);
  }
  return OK;
}

/** ¿El grupo de flags cortos contiene `flag` antes de una opción con valor? */
function shortHasBefore(group: string, flag: string, valued: string): boolean {
  for (const ch of group.slice(1)) {
    if (ch === flag) return true;
    if (valued.includes(ch)) return false;
  }
  return false;
}

function pushAllowed(ctx: GuardContext, what: string, phases: readonly Phase[]): GuardDecision {
  const w = ctx.write;
  if (!w.activeId) return no('HR-25', `${what} solo desde la rama de un cambio; «${ctx.branch}» no lo es.`);
  if (!w.phase) return no('HR-25', `${what}: no existe la carpeta de ${w.activeId} en changes/.`);
  if (w.error) return no('HR-25', `${what}: no se pudo leer el estado (${w.error}).`);
  if (!phases.includes(w.phase)) {
    return no('HR-25', `${what} no se permite con ${w.activeId} en \`${w.phase}\`. ${what === 'git push' ? 'La rama se empuja después de la aprobación de Dani (implementation o posterior).' : 'El PR se abre en completion, con la verificación hecha.'}`);
  }
  if (!w.approvalValid) return no('HR-25', `${what}: la aprobación de ${w.activeId} no es válida (${w.approvalReasons.join('; ')}).`);
  return OK;
}

function guardPush(rest: string[], ctx: GuardContext): GuardDecision {
  const flags = rest.filter((x) => x.startsWith('-'));
  if (flags.some((x) => /^--(force|force-with-lease|force-if-includes)(=|$)/.test(x) || (/^-[a-zA-Z]+$/.test(x) && x.includes('f')))) return no('HR-23', 'no se hace push forzado.');
  if (flags.includes('--no-verify')) return no('HR-23', 'no se saltan los git hooks (--no-verify).');
  if (flags.some((x) => /^--(all|mirror|delete|prune)$/.test(x) || x === '-d')) return no('HR-23', 'push con --all, --mirror, --delete o --prune no se permite.');
  const positional = rest.filter((x, idx) => !x.startsWith('-') && !(idx > 0 && /^(-o|--push-option|--repo|--receive-pack|--exec)$/.test(rest[idx - 1] ?? '')));
  const refspecs = positional.slice(1);
  const branch = ctx.branch;
  if (refspecs.length === 0 && (branch === 'main' || branch === 'master')) return no('HR-23', 'no se empuja a main. Main solo cambia por PR fusionado por Dani.');
  for (const spec of refspecs) {
    if (spec.startsWith('+')) return no('HR-23', 'no se hace push forzado (+refspec).');
    if (spec.startsWith(':')) return no('HR-23', 'no se borran ramas remotas.');
    const [src = '', dst = src] = spec.split(':');
    const target = (dst || src).replace(/^refs\/heads\//, '');
    const source = src.replace(/^refs\/heads\//, '');
    if (target === 'main' || target === 'master' || (target === 'HEAD' && (branch === 'main' || branch === 'master'))) return no('HR-23', 'no se empuja a main. Main solo cambia por PR fusionado por Dani.');
    if (source !== 'HEAD' && source !== branch && !spec.startsWith('refs/tags/')) return no('HR-25', `solo se empuja la rama del cambio activo (${branch}), no «${source}».`);
  }
  return pushAllowed(ctx, 'git push', APPROVED_PHASES);
}

const PR_PHASES: readonly Phase[] = ['completion', 'done'];

function guardGh(args: string[], ctx: GuardContext): GuardDecision {
  const [group = '', sub = ''] = args;
  const rest = args.slice(2);
  if (group === 'pr') {
    if (sub === 'merge') return no('HR-25', 'los PR los fusiona Dani.');
    if (sub === 'review' && rest.some((x) => x === '--approve' || x === '-a')) return no('HR-25', 'Claude no aprueba PR.');
    if (sub === 'create' || sub === 'ready' || sub === 'reopen') return pushAllowed(ctx, `gh pr ${sub}`, PR_PHASES);
    return OK;
  }
  if (group === 'api') {
    const methodIdx = args.findIndex((x) => x === '-X' || x === '--method');
    const methodInline = args.find((x) => /^(-X|--method=)./.test(x));
    let method = methodIdx >= 0 ? (args[methodIdx + 1] ?? 'GET') : methodInline ? methodInline.replace(/^(-X|--method=)/, '') : 'GET';
    if (method.toUpperCase() === 'GET' && methodIdx < 0 && !methodInline && args.some((x) => /^(-f|-F|--field|--raw-field|--input)$/.test(x) || /^(-f|-F)./.test(x))) method = 'POST';
    const endpoint = args.slice(1).find((x, idx) => !x.startsWith('-') && !/^(-X|--method|-H|--header|-f|-F|--field|--raw-field|--input|-q|--jq|-t|--template|--hostname|--cache)$/.test(args[idx] ?? '')) ?? '';
    const body = args.join(' ');
    if (endpoint === 'graphql') {
      if (/mergePullRequest|enablePullRequestAutoMerge|addPullRequestReview/i.test(body)) return no('HR-25', 'fusionar o aprobar PR lo hace Dani.');
      if (/createPullRequest|markPullRequestReadyForReview|createRef|createCommitOnBranch|updateRef/i.test(body)) {
        if (/createRef|createCommitOnBranch|updateRef/i.test(body)) return no('HR-25', 'no se escriben ramas ni commits por la API (salta los git hooks).');
        return pushAllowed(ctx, 'crear un PR', PR_PHASES);
      }
      return OK;
    }
    if (method.toUpperCase() === 'GET') return OK;
    if (/\/pulls\/\d+\/(merge|reviews)|\/merges$|auto_merge/.test(endpoint)) return no('HR-25', 'fusionar o aprobar PR lo hace Dani.');
    if (/\/git\/(refs|commits|trees|blobs)|\/contents\/|\/branches\/[^/]+\/protection|\/rulesets|\/actions\/secrets|\/collaborators|\/hooks|\/environments/.test(endpoint)) {
      return no('HR-25', 'no se escribe en el repositorio ni en su configuración por la API de GitHub.');
    }
    if (/\/pulls(\/\d+)?(\/ccr\/ready_for_review)?$/.test(endpoint) || /\/pulls$/.test(endpoint)) return pushAllowed(ctx, 'crear o editar un PR', PR_PHASES);
    return OK;
  }
  if (group === 'repo' && ['delete', 'edit', 'rename', 'archive'].includes(sub)) return no('HR-25', `gh repo ${sub} lo hace Dani.`);
  if (group === 'secret' || group === 'variable' || group === 'ruleset') return no('HR-25', `gh ${group} lo gestiona Dani.`);
  return OK;
}

function guardSupabase(args: string[]): GuardDecision {
  const s = args.filter((x) => !x.startsWith('-'));
  const flags = args.filter((x) => x.startsWith('-'));
  const [a = '', b = ''] = s;
  if (flags.some((x) => /^--(linked|db-url)(=|$)/.test(x))) return no('DP-16', 'las operaciones sobre la base de datos remota las hace Dani.');
  if (a === 'db' && b === 'push') return no('DP-16', '`supabase db push` lo hace Dani desde su máquina.');
  if (['link', 'login', 'projects', 'secrets', 'branches', 'orgs', 'sso', 'domains', 'vanity-subdomains', 'network-bans', 'network-restrictions', 'ssl-enforcement', 'postgres-config'].includes(a)) return no('DP-16', `\`supabase ${a}\` actúa sobre proyectos remotos; lo hace Dani.`);
  if (a === 'functions' && b === 'deploy') return no('DP-16', 'los despliegues los hace Dani.');
  return OK;
}

const NPM_MUTATE = new Set(['install', 'i', 'in', 'ins', 'inst', 'insta', 'instal', 'isnt', 'isnta', 'isntal', 'add', 'uninstall', 'un', 'unlink', 'remove', 'rm', 'r', 'update', 'up', 'upgrade', 'udpate']);

function guardPackages(p: string, args: string[], ctx: GuardContext): GuardDecision {
  const sub = args[0] ?? '';
  if (p === 'npm' && (sub === 'run' || sub === 'run-script') && args.includes('harness') && args.some((x) => /^(approve|reject|hook)$/.test(x))) {
    return no('HR-04', 'approve, reject y hook solo los usa Dani o Claude Code.');
  }
  if (!NPM_MUTATE.has(sub)) return OK;
  const packages = args.slice(1).filter((x) => !x.startsWith('-'));
  const isUpdate = ['update', 'up', 'upgrade', 'udpate'].includes(sub);
  if (packages.length === 0 && !isUpdate && sub !== 'add') return OK;
  const id = ctx.write.activeId ?? '';
  if (ctx.type === 'deps' || (DEPS_IDS as readonly string[]).includes(id)) return OK;
  return no('DP-15', `${p} ${sub} cambia dependencias; solo un cambio de tipo deps (o T1-02) puede hacerlo.`);
}

// ---------------------------------------------------------------- MCP

// Lista blanca de Vercel por nombre exacto (HR-25, DD-1 de T1-09). Añadir uno exige un cambio `harness`.
const VERCEL_ALLOWED: ReadonlySet<string> = new Set([
  'search_vercel_documentation',
  'list_teams',
  'get_team',
  'list_projects',
  'get_project',
  'list_project_domains',
  'list_deployments',
  'get_deployment',
  'list_deployment_events',
  'get_git_deployment_context',
  'get_runtime_errors',
  'get_runtime_logs',
  'list_ai_gateway_models',
  'get_ai_gateway_model',
  'list_security_vulnerabilities',
  'get_security_vulnerability',
]);

export function guardMcp(tool: string, input: unknown, ctx: GuardContext): GuardDecision {
  const name = tool.toLowerCase();
  const server = name.split('__')[1] ?? '';
  const action = name.split('__').slice(2).join('__');
  if (/merge_pull_request|enable_?auto_?merge|approve|submit_pending_pull_request_review|create_and_submit_pull_request_review/.test(action)) return no('HR-25', 'fusionar o aprobar PR lo hace Dani.');
  if (/push_files|create_or_update_file|delete_file|create_branch|create_commit|update_ref|create_repository|fork_repository|create_tree/.test(action)) {
    return no('HR-25', 'no se escribe en el repositorio remoto por MCP: los cambios van por git, con sus hooks, y después de la aprobación.');
  }
  // Solo GitHub: en completion permite y sale, así que no debe adelantarse a las listas blancas de Supabase y Vercel.
  if (server.includes('github') && /create_pull_request|update_pull_request|mark_.*ready|ready_for_review/.test(action)) return pushAllowed(ctx, 'crear o editar un PR', PR_PHASES);
  if (server.includes('supabase') && !/^(list_|get_|search_|generate_typescript_types|fetch)/.test(action)) {
    return no('DP-16', `la herramienta ${tool} actúa sobre un proyecto remoto de Supabase; las operaciones remotas las hace Dani.`);
  }
  if (server.includes('vercel') && !VERCEL_ALLOWED.has(action)) return no('DP-16', `la herramienta ${tool} no está en la lista blanca de HR-25; las operaciones de Vercel las hace Dani.`);
  void input;
  return OK;
}
