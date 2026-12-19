# Plan · T1-09 · Guía para agentes en el repositorio

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Este fichero no cambia tras la aprobación: el progreso se registra en `state.md` y `06-tdd-log.md`.

## 1. Estrategia

Primero se pone en verde lo que ya falla, porque la suite del harness es la red de seguridad del resto del cambio: el fixture de HT-09/HT-19 (P1). Después, los cambios de comportamiento de las guardas, cada uno con su prueba en rojo primero: lista blanca MCP de Vercel (P2, HT-20 nueva) y `.gitattributes` en la zona harness (P3, caso nuevo de HT-07). Luego el rendimiento del hook de escritura (P4), cuya prueba HT-17 ya está en rojo en Windows; va después de P2 y P3 para medir sobre el código final de las guardas. Por último la documentación (P5 `CLAUDE.md`, P6 `REVISION_ARRANQUE.md`) y una comprobación integral (P7) con la suite completa y la evidencia manual.

Todas las pruebas son de nivel U con `node:test` (HARNESS_SPEC §12); no hay pruebas DB ni E2E. El CLI decide RED/GREEN por el código de salida (ejecutor no Vitest, HARNESS_SPEC §6.1). Las RED de P1 y P4 solo se reproducen en Windows; esta máquina lo es.

HT-01 (CA-13) ya queda cubierta por el formato de HD-01 corregido en HARNESS_SPEC durante la especificación; P7 la ejecuta.

## 2. Tareas

### P1 · Suite de la guarda de Bash en verde en Windows

- **Depende de:** —
- **Ficheros:** `scripts/harness/test/units.test.ts`
- **Pruebas:** HT-09, HT-19
- **Comando:** `node --test --test-name-pattern="HT-09|HT-19" scripts/harness/test/units.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.5
- **Hecho cuando:** RED registrado con los fallos actuales del fixture `gctx` en Windows; el fixture construye `cwd`, `root` y `rel` con rutas de la plataforma (DD-2) y las pruebas HT-09 y HT-19 de `units.test.ts` pasan sin cambiar ni quitar ninguna aserción ni caso.

### P2 · Lista blanca MCP de Vercel

- **Depende de:** P1
- **Ficheros:** `scripts/harness/lib/bashguard.ts`, `scripts/harness/test/units.test.ts`
- **Pruebas:** HT-20, HT-19
- **Comando:** `node --test --test-name-pattern="HT-20|HT-19" scripts/harness/test/units.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.5
- **Hecho cuando:** HT-20 cubre CA-7, CA-8 y CA-9 (lecturas permitidas, las escrituras listadas y un nombre inventado denegados con motivo DP-16, Supabase y GitHub sin cambios), falla antes del cambio en `guardMcp` y pasa después, con HT-19 en verde.

### P3 · `.gitattributes` en la zona harness

- **Depende de:** P1
- **Ficheros:** `scripts/harness/lib/zones.ts`, `scripts/harness/test/units.test.ts`
- **Pruebas:** HT-07, HT-09
- **Comando:** `node --test --test-name-pattern="HT-07|HT-09" scripts/harness/test/units.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.5
- **Hecho cuando:** HT-07 tiene casos para `.gitattributes` (denegado en un cambio no `harness`, permitido en uno `harness` en `implementation` con aprobación y tarea en curso) y HT-09 uno de escritura por shell denegada; fallan antes del cambio en `zones.ts` y pasan después (CA-10).

### P4 · Hook de escritura por debajo de 500 ms en Windows

- **Depende de:** P2, P3
- **Ficheros:** `scripts/harness/lib/repo.ts`, `scripts/harness/lib/hooks.ts`, `scripts/harness/lib/util.ts`
- **Pruebas:** HT-17, HT-18
- **Comando:** `node --test --test-name-pattern="HT-17|HT-18" scripts/harness/test/repo.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.5
- **Hecho cuando:** RED registrado con HT-17 en rojo en Windows (p95 ≥ 500 ms); el camino del hook de escritura lanza menos procesos `git` (rama leída de `.git/HEAD`, también en worktrees, según DA-2) y HT-17 pasa con su umbral de 500 ms sin cambiar, con HT-18 (worktrees) en verde. Si no se consigue, `block` y `reopen` según DA-2.

### P5 · `CLAUDE.md` con lo que pide la ficha de T1-09

- **Depende de:** —
- **Ficheros:** `CLAUDE.md`
- **Pruebas:** HV-03
- **Comando:** `node -e "const t=require('fs').readFileSync('CLAUDE.md','utf8');const m=['docs/DEFINITION_OF_DONE.md','DP-08','node_modules/next/dist/docs/','TASK_BREAKDOWN','C-01','C-05','C-10'].filter(s=>!t.includes(s));if(m.length||t.includes('@AGENTS.md')){console.error('falta',m);process.exit(1)}"`
- **TDD:** no aplica: documentación para agentes; su contenido lo revisa HV-03 y el comando comprueba que están las piezas
- **DoD:** §2
- **Hecho cuando:** `CLAUDE.md` cumple CA-1 a CA-4: cómo localizar la ficha y leer referencias por id, la lista C-01 a C-10 con nombre y la prohibición de cambiarlos, enlaces a DEFINITION_OF_DONE y DP-08, y la línea de la documentación de Next instalada sin importar `AGENTS.md`.

### P6 · Estado de `REVISION_ARRANQUE.md`

- **Depende de:** —
- **Ficheros:** `REVISION_ARRANQUE.md`
- **Pruebas:** HV-03
- **Comando:** `node -e "const t=require('fs').readFileSync('REVISION_ARRANQUE.md','utf8');if(t.includes('Pendiente de revisión')||!t.includes('T1-09'))process.exit(1)"`
- **TDD:** no aplica: documento de registro sin comportamiento
- **DoD:** §2
- **Hecho cuando:** la cabecera dice que Dani aceptó BI-01 a BI-09 el 19/12/2026 y que las pendientes se aplican en T1-09 (CA-12, DA-3).

### P7 · Comprobación integral del harness

- **Depende de:** P1, P2, P3, P4, P5, P6
- **Ficheros:** `scripts/harness/test/*.test.ts`
- **Pruebas:** HT-01, HV-01, HV-02, HV-03
- **Comando:** `node --test "scripts/harness/test/*.test.ts"`
- **TDD:** no aplica: no añade comportamiento; comprueba la suite completa (CA-6) y prepara la evidencia manual
- **DoD:** §2, §3.5
- **Hecho cuando:** las 30 pruebas del harness pasan en Windows, `npm run typecheck` en verde, y la lista de pasos de HV-01 y HV-02 queda escrita en la bitácora para que Dani los ejecute y adjunte la evidencia en el PR (CA-14, CA-15).

## 3. Orden y paralelismo

P1 → P2 → P3 → P4 → P5 → P6 → P7, una tarea en curso cada vez (CLAUDE.md). P2 y P3 tocan el mismo fichero de pruebas, así que no irían en paralelo aunque se permitiera. P5 y P6 no dependen de las demás y podrían ir antes, pero se dejan al final para que `CLAUDE.md` describa el harness ya validado.

## 4. Riesgos del plan

| Riesgo | Qué se hará |
| --- | --- |
| HT-17 sigue por encima de 500 ms tras reducir procesos `git` (el arranque de Node y la carga de módulos con eliminación de tipos pesan también). | Medir qué parte es de `git` y cuál de Node; si no basta, `block T1-09` y `reopen --to specification` para decidir con Dani el umbral por plataforma (DA-2). No se toca el umbral sin eso. |
| HT-17 es sensible a la carga de la máquina (falso rojo o falso verde). | Ejecutarla varias veces aislada y con la suite completa; registrar las mediciones en la bitácora. |
| Leer `.git/HEAD` a mano se equivoca en worktrees, HEAD separado o `HARNESS_BRANCH` de CI. | Mantener `HARNESS_BRANCH` primero; en worktrees, seguir el `gitdir:` del fichero `.git`; ante cualquier forma inesperada, caer a `git symbolic-ref` (falla en cerrado, HR-08). HT-18 y HT-19 lo cubren. |
| La lista blanca de Vercel deniega una lectura útil. | Falso positivo con motivo claro; se amplía en un cambio `harness` posterior. |
| Un hook deniega un paso del plan porque la zona no está prevista. | Leer el motivo y corregir el estado con el CLI; si el plan no lo cubre, `reopen`. |

## 5. Definition of Done aplicable

- DEFINITION_OF_DONE §2 completa. §2.2 sobre `scripts/harness/` con su `tsconfig` estricto (`npm run typecheck` lo incluye). §2.4 sin secretos ni llamadas remotas.
- §3.5 (Scripts) para el código del harness en `scripts/harness/`.
- Sin excepciones de §4.
- §2.5: la revisión la hacen `code-reviewer` y, según DA-4, `security-reviewer`; Dani revisa y fusiona el PR.

## 6. Revisión previa

<!-- RELLENAR -->
