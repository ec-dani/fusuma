# Plan · T1-09 · Guía para agentes en el repositorio

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Este fichero no cambia tras la aprobación: el progreso se registra en `state.md` y `06-tdd-log.md`.

## 1. Estrategia

Primero se pone en verde lo que ya falla, porque la suite del harness es la red de seguridad del resto del cambio: el fixture de HT-09/HT-19 (P1). Después, los cambios de comportamiento de las guardas, cada uno con su prueba en rojo primero: lista blanca MCP de Vercel (P2, HT-20 nueva) y `.gitattributes` en la zona harness (P3, caso nuevo de HT-07). Luego el rendimiento del hook de escritura (P4), cuya prueba HT-17 ya está en rojo en Windows; va después de P2 y P3 para medir sobre el código final de las guardas. Por último la documentación (P5 `CLAUDE.md`, P6 `REVISION_ARRANQUE.md`) y una comprobación integral (P7) con la suite completa y la evidencia manual.

Todas las pruebas son de nivel U con `node:test` (HARNESS_SPEC §12); no hay pruebas DB ni E2E. El CLI decide RED/GREEN por el código de salida (ejecutor no Vitest, HARNESS_SPEC §6.1). Las RED de P1 y P4 solo se reproducen en Windows; esta máquina lo es.

CA-13 ya queda cubierta por el formato de HD-01 corregido en HARNESS_SPEC durante la especificación; P7 lo comprueba con el `check` del CLI.

## 2. Tareas

### P1 · Suite de la guarda de Bash en verde en Windows

- **Depende de:** —
- **Ficheros:** `scripts/harness/test/units.test.ts`
- **Pruebas:** TP-19, HT-09, HT-19
- **Comando:** `node --test --test-name-pattern="HT-09|HT-19" scripts/harness/test/units.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.5
- **Hecho cuando:** RED registrado con los fallos actuales del fixture `gctx` en Windows; el fixture construye `cwd`, `root` y `rel` con rutas de la plataforma (DD-2) y las pruebas HT-09 y HT-19 de `units.test.ts` pasan. El diff de GREEN solo toca la definición de `gctx` (sin cambiar ni quitar ninguna aserción ni caso), y se deja constancia con `note`.

### P2 · Lista blanca MCP de Vercel

- **Depende de:** P1
- **Ficheros:** `scripts/harness/lib/bashguard.ts`, `scripts/harness/test/units.test.ts`
- **Pruebas:** TP-19, HT-20, HT-19
- **Comando:** `node --test --test-name-pattern="HT-20|HT-19" scripts/harness/test/units.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.5
- **Hecho cuando:** HT-20 cubre CA-7, CA-8 y CA-9 (lecturas permitidas, las escrituras listadas y un nombre inventado denegados con motivo DP-16, Supabase y GitHub sin cambios), falla antes del cambio en `guardMcp` y pasa después, con HT-19 en verde.

### P3 · `.gitattributes` en la zona harness

- **Depende de:** P1
- **Ficheros:** `scripts/harness/lib/zones.ts`, `scripts/harness/test/units.test.ts`
- **Pruebas:** TP-19, HT-07, HT-09
- **Comando:** `node --test --test-name-pattern="HT-07|HT-09" scripts/harness/test/units.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.5
- **Hecho cuando:** HT-07 tiene casos para `.gitattributes` (denegado en un cambio no `harness`, permitido en uno `harness` en `implementation` con aprobación y tarea en curso) y HT-09 uno de escritura por shell denegada; fallan antes del cambio en `zones.ts` y pasan después (CA-10). El motivo de denegación de la zona harness (`zones.ts`, mensaje de HR-09) nombra `.gitattributes`, y `changes/README.md` sigue en la zona como hasta ahora (HARNESS_SPEC §11 v1.2).

### P4 · Hook de escritura por debajo de 500 ms en Windows

- **Depende de:** P2, P3
- **Ficheros:** `scripts/harness/lib/repo.ts`, `scripts/harness/lib/hooks.ts`, `scripts/harness/lib/util.ts`, `scripts/harness/test/repo.test.ts`, `scripts/harness/test/units.test.ts`
- **Pruebas:** TP-19, HT-17, HT-18, HT-08
- **Comando:** `node --test --test-name-pattern="HT-17|HT-18|HT-08" "scripts/harness/test/*.test.ts"`
- **TDD:** obligatorio
- **DoD:** §2, §3.5
- **Hecho cuando:** RED registrado con HT-17 en rojo en Windows (p95 ≥ 500 ms) y con los casos nuevos de HT-08 para la lectura de la rama (rama normal, HEAD separado, worktree con `gitdir:`, `HARNESS_BRANCH` primero, `.git/HEAD` ilegible con respaldo a `git` y denegación si también falla: CA-16) en rojo; el camino del hook de escritura lanza menos procesos `git` (DD-6) y HT-17 pasa con su umbral de 500 ms sin cambiar, con HT-08 y HT-18 en verde. Si `tdd red` encuentra HT-17 en verde por la carga de la máquina, se anotan las mediciones con `note` y el RED se registra con los casos nuevos de HT-08; no se repite HT-17 hasta que falle. Si tras el cambio HT-17 no baja de 500 ms, `block` y `reopen` según DA-2.

### P5 · `CLAUDE.md` con lo que pide la ficha de T1-09

- **Depende de:** —
- **Ficheros:** `CLAUDE.md`
- **Pruebas:** REV-03, HV-03
- **Comando:** `node -e "const t=require('fs').readFileSync('CLAUDE.md','utf8');const m=['docs/DEFINITION_OF_DONE.md','DP-08','node_modules/next/dist/docs/','TASK_BREAKDOWN','C-01','C-05','C-10'].filter(s=>!t.includes(s));if(m.length||t.includes('@AGENTS.md')){console.error('falta',m);process.exit(1)}"`
- **TDD:** no aplica: documentación para agentes; su contenido lo revisa HV-03 y el comando comprueba que están las piezas
- **DoD:** §2
- **Hecho cuando:** `CLAUDE.md` cumple CA-1 a CA-4: cómo localizar la ficha y leer referencias por id, la lista C-01 a C-10 con nombre y la prohibición de cambiarlos, enlaces a DEFINITION_OF_DONE y DP-08, y la línea de la documentación de Next instalada sin importar `AGENTS.md`.

### P6 · Estado de `REVISION_ARRANQUE.md`

- **Depende de:** —
- **Ficheros:** `REVISION_ARRANQUE.md`
- **Pruebas:** REV-03, HV-03
- **Comando:** `node -e "const t=require('fs').readFileSync('REVISION_ARRANQUE.md','utf8');if(t.includes('Pendiente de revisión')||!t.includes('T1-09'))process.exit(1)"`
- **TDD:** no aplica: documento de registro sin comportamiento
- **DoD:** §2
- **Hecho cuando:** la cabecera dice que Dani aceptó BI-01 a BI-09 el 19/12/2026 y que las pendientes se aplican en T1-09 (CA-12, DA-3).

### P7 · Comprobación integral del harness

- **Depende de:** P1, P2, P3, P4, P5, P6
- **Ficheros:** `changes/T1-09-harness-kit/04-plan.md`
- **Pruebas:** TP-19, REV-03, HT-17, HV-01, HV-02, HV-03
- **Comando:** `node --test "scripts/harness/test/*.test.ts"`
- **TDD:** no aplica: no añade comportamiento ni modifica ficheros (el único fichero listado es este plan, que no se edita tras la aprobación); comprueba la suite completa (CA-6) y prepara la evidencia manual
- **DoD:** §2, §3.5
- **Hecho cuando:** todas las pruebas de `scripts/harness/test/*.test.ts` pasan en Windows con 0 fallidas y 0 omitidas, `npm run typecheck` en verde, la comprobación del harness sobre T1-09 sin HC-03 (CA-13), y la lista de pasos de HV-01 y HV-02 queda escrita en la bitácora para que Dani los ejecute y adjunte la evidencia en el PR (CA-14, CA-15).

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

`spec-reviewer` (19/12/2026), veredicto «cambios necesarios» con 3 bloqueantes y 13 observaciones. Todos resueltos antes de solicitar la aprobación:

| Hallazgo | Resolución |
| --- | --- |
| R1 · HARNESS_SPEC §1 y §4.4 seguían diciendo que T1-09 instala el kit, en contradicción con la ficha nueva | §1 y §4.4 reescritas con el arranque real (BI-01) en la v1.2; listado en la §7 de la especificación |
| R2 · CA-11 y CA-12 citaban HV-03, que solo revisaba `CLAUDE.md` | HV-03 ampliada al backlog, a `REVISION_ARRANQUE.md` y al `check` de HD-01 |
| R3 · P4 cambiaba la lectura de la rama sin CA ni prueba, y sin ficheros de prueba en el plan | CA-16 con prueba HT-08 (descripción ampliada en HARNESS_SPEC) y HT-18; DD-6; ficheros de prueba añadidos a P4 |
| O1 · GREEN de P1 editando la prueba | «Hecho cuando» de P1 y DD-2: solo cambia `gctx`, ninguna aserción; `note` |
| O2 · caso cruzado `D:\…` prometido en el impacto | Quitada la promesa: cada plataforma prueba sus rutas nativas |
| O3 · número fijo de pruebas en CA-6 | «0 fallidas y 0 omitidas» y máquinas concretas |
| O4 · CA-13 con HT-01, que no lee el documento real | CA-13 con HV-03 y el `check` del CLI |
| O5 · CA-14 y CA-15 solapados | CA-14 solo HV-01; CA-15 con HV-02 completo |
| O6 · CA-10 sin HT-09 y mensaje de `zones.ts` sin `.gitattributes` | CA-10 cita HT-07 y HT-09; P3 actualiza el mensaje |
| O7 · P7 sin TDD con permiso para editar todas las pruebas | P7 lista solo este plan y declara que no modifica ficheros |
| O8 · HT-17 puede pasar en el RED por la carga | P4 dice qué hacer: anotar mediciones y registrar el RED con HT-08, sin repetir |
| O9 · `access` deniega `list_access_groups` | Exclusión limitada a `access_to`; `list_access_groups` en CA-7 |
| O10 · HD-03 obsoleta | Marcada «Superada» en la v1.2 |
| O11 · `install` sin mencionar | Fuera de alcance: Dani ya lo ejecutó (`core.hooksPath` comprobado) |
| O12 · HV fuera de §3.4 y `changes/README.md` fuera de §11 | Corregidas las dos en la v1.2 |
| O13 · línea `Estado` incompleta | Completada |

Preguntas del revisor para Dani, que quedan en el resumen de la puerta: capturas de HV-01 al aprobar T1-09; máquina de referencia de HT-17 (CA-6 la fija); si se acepta ya un umbral por plataforma (DA-2 propone decidirlo al reabrir).
