// REV-06 de CHG-001 (TEST_PLAN §3.2): un worktree en `.worktrees/` no ensucia el repositorio.
// Crea una sonda en `.worktrees/sonda-rev06/` con un error de tipos y otro de lint, comprueba que
// git, typecheck y lint la ignoran, y la borra siempre al terminar. Sale con 1 si algo falla.
// Uso, desde la raíz del repositorio: node changes/CHG-001-mvp-scope/tools/rev06.mjs
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, realpathSync, rmdirSync, rmSync, writeFileSync } from 'node:fs';

// Solo desde la raíz del repositorio: todas las rutas son relativas a ella.
const top = spawnSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).stdout?.trim();
if (!top || realpathSync(top) !== realpathSync(process.cwd())) {
  console.log('Ejecútalo desde la raíz del repositorio.');
  process.exit(2);
}

const DIR = '.worktrees/sonda-rev06';
const FILE = `${DIR}/a.ts`;
if (existsSync(DIR)) {
  console.log(`${DIR} ya existe; no se toca. Bórrala a mano si es una sonda anterior.`);
  process.exit(2);
}

const run = (command) => {
  const r = spawnSync(command, { shell: true, encoding: 'utf8' });
  return { code: r.status ?? 1, out: `${r.stdout ?? ''}${r.stderr ?? ''}`.trim() };
};
const results = [];
const step = (name, ok, detail) => {
  results.push(ok);
  console.log(`${ok ? 'OK   ' : 'FALLA'} ${name}${detail ? `\n${detail.split('\n').map((l) => `      ${l}`).join('\n')}` : ''}`);
};

const parentExisted = existsSync('.worktrees');
mkdirSync(DIR, { recursive: true });
try {
  writeFileSync(FILE, "// Sonda de REV-06: errores a propósito; la borra rev06.mjs.\nconst n: number = 'texto';\nexport const sonda: any = n;\n");
  const status = run('git status --porcelain --untracked-files=all');
  const listed = status.out.split('\n').filter((l) => l.includes('.worktrees/'));
  step('git status no lista .worktrees/', listed.length === 0, listed.join('\n'));
  step('git check-ignore reconoce la sonda', run(`git check-ignore -q ${FILE}`).code === 0);
  const tc = run('npm run typecheck');
  step('npm run typecheck en verde con la sonda', tc.code === 0, tc.code === 0 ? '' : tc.out.split('\n').slice(-15).join('\n'));
  const lint = run('npm run lint');
  step('npm run lint en verde con la sonda', lint.code === 0, lint.code === 0 ? '' : lint.out.split('\n').slice(-15).join('\n'));
} finally {
  rmSync(DIR, { recursive: true, force: true });
  // Nunca recursivo: si otra sesión ha creado un worktree en .worktrees/ mientras tanto, se queda.
  if (!parentExisted) {
    try {
      rmdirSync('.worktrees');
    } catch {
      // No está vacía: no es nuestra.
    }
  }
  console.log(`Sonda borrada (${DIR}).`);
}
process.exit(results.every(Boolean) ? 0 : 1);
