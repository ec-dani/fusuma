# REV-06 antes de P1 · CHG-001

Salida literal de `node changes/CHG-001-mvp-scope/tools/rev06.mjs` el 20/12/2026, con P1 en curso y sin tocar `.gitignore` ni `eslint.config.mjs` (commit `5b6197b`). Código de salida: 1.

```text
FALLA git status no lista .worktrees/
      ?? .worktrees/sonda-rev06/a.ts
FALLA git check-ignore reconoce la sonda
OK    npm run typecheck en verde con la sonda
FALLA npm run lint en verde con la sonda
      > fusuma@0.1.0 lint
      > eslint
      
      
      D:\Code\FUSUMA\.worktrees\chg-mvp-scope\.worktrees\sonda-rev06\a.ts
        3:21  error  Unexpected any. Specify a different type  @typescript-eslint/no-explicit-any
      
      ✖ 1 problem (1 error, 0 warnings)
Sonda borrada (.worktrees/sonda-rev06).
```

`npm run typecheck` ya pasa con la sonda: TypeScript no entra en carpetas que empiezan por punto (DD-5), así que `tsconfig.json` no cambia.
