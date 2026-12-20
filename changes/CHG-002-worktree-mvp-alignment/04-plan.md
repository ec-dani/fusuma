# Plan · CHG-002 · Alinear CLAUDE.md y skills con DM-08 y una sola convención de worktrees

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Este fichero no cambia tras la aprobación: el progreso se registra en `state.md` y `06-tdd-log.md`.

## 1. Estrategia

Cambio solo de texto en la zona harness, un fichero o una skill por tarea, para que cada commit se revise por separado. Los documentos de `docs/` (DEV_FLOW, HARNESS_SPEC, MVP_SCOPE y TEST_PLAN) ya se cambiaron en la fase de especificación y van en la aprobación. No hay pruebas U, DB ni E2E: la prueba es REV-07, con un comando de búsqueda por tarea cuya salida literal se guarda en `07-verification.md`, y P4 al final con TP-19 (`npm run test:harness`) y `verify` para demostrar que la suite del harness sigue en verde (CA-8).

**Huella de MVP_SCOPE, que el hash de la aprobación no cubre** (03-spec.md §7). SHA-256 del texto normalizado como HARNESS_SPEC §3.3.8, calculado al pedir la aprobación; se recalcula en P4 y antes del PR y debe coincidir:

| Documento | SHA-256 |
| --- | --- |
| `docs/MVP_SCOPE.md` | `a7137609cf318d54348eb73f2ddf957c25bb580f2050c3549bfe47eb652bdc01` |

Comando: `node -e "const c=require('crypto'),f=require('fs');const t=f.readFileSync('docs/MVP_SCOPE.md','utf8').replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').replace(/\n*$/,'\n');console.log(c.createHash('sha256').update(t,'utf8').digest('hex'))"`

## 2. Tareas

### P1 · CLAUDE.md alineado con DM-08, C-09 y la ruta única

- **Depende de:** —
- **Ficheros:** `CLAUDE.md`
- **Pruebas:** REV-07
- **Comando:** `git grep -n -E "fusuma-|\.worktrees/<id>|pull --ff-only|npm ci|T3-11, T3-12|empezar la implementación" -- CLAUDE.md`
- **TDD:** no aplica: documentación del proceso, sin comportamiento ejecutable
- **DoD:** §2
- **Hecho cuando:** el comando no muestra `fusuma-`, y muestra la ruta `.worktrees/<id>` con el `pull --ff-only` de DA-3 y `npm ci`, C-09 con T3-12 y la regla de contratos con «empezar la implementación» (CA-1, CA-2, CA-3, CA-7).

### P2 · Skill dev-flow: paso 0, `next` y worktrees

- **Depende de:** P1
- **Ficheros:** `.claude/skills/dev-flow/SKILL.md`, `.claude/skills/dev-flow/phases.md`, `.claude/skills/dev-flow/templates/02-impact.md`
- **Pruebas:** REV-07
- **Comando:** `git grep -n -E "fusuma-|\.worktrees/<id>|pull --ff-only|npm ci|Fuera del MVP|DM-08|IMPLEMENTATION_PLAN §6\.1|deben estar fusionadas" -- .claude/skills/dev-flow/`
- **TDD:** no aplica: documentación del proceso, sin comportamiento ejecutable
- **DoD:** §2
- **Hecho cuando:** el comando no muestra `fusuma-`; el paso 0 permite `new` con dependencias en PR y remite a DEFINITION_OF_DONE §1 antes de implementar; `next` descarta «Fuera del MVP» y ordena por oleada y por MVP_SCOPE §5; `IMPLEMENTATION_PLAN §6.1` ya no es la fuente de `next`; el apartado de trabajo en paralelo usa `.worktrees/<id>` con el `pull` de DA-3 y `npm ci`; phases.md y la plantilla de impacto preguntan qué tareas deben estar fusionadas «antes de implementar» (CA-1, CA-4, CA-5, CA-7).

### P3 · Skill sdd-workflow: contratos bloquean la implementación

- **Depende de:** P2
- **Ficheros:** `.claude/skills/sdd-workflow/SKILL.md`
- **Pruebas:** REV-07
- **Comando:** `git grep -n -E "bloquea el inicio|bloquea la implementación" -- .claude/skills/sdd-workflow/SKILL.md`
- **TDD:** no aplica: documentación del proceso, sin comportamiento ejecutable
- **DoD:** §2
- **Hecho cuando:** el comando muestra «bloquea la implementación» y no «bloquea el inicio» (CA-6), y `git grep -n -F "../fusuma-" -- . ":!changes"` no da resultados (CA-1).

### P4 · Suite del harness y huella de MVP_SCOPE

- **Depende de:** P3
- **Ficheros:** `changes/CHG-002-worktree-mvp-alignment/`
- **Pruebas:** TP-19
- **Comando:** `npm run test:harness`
- **TDD:** no aplica: no hay código nuevo; comprueba que la suite existente sigue en verde
- **DoD:** §2
- **Hecho cuando:** `npm run test:harness` pasa entero, sin pruebas omitidas, y la huella de `docs/MVP_SCOPE.md` coincide con la de §1 (CA-8).

## 3. Orden y paralelismo

P1 → P2 → P3 → P4, en serie. P1 a P3 son independientes en ficheros, pero un cambio solo admite una tarea en curso y son pequeñas. Después, `verify CHG-002` en la verificación.

## 4. Riesgos del plan

- **El hook bloquea la escritura en `CLAUDE.md` o `.claude/`.** Solo se permite en un cambio `harness` en implementation: si deniega, se comprueba la fase con `status` y no se busca otra vía.
- **Las sesiones de Claude Code cargan `CLAUDE.md` y las skills al empezar.** Los cambios no afectan a sesiones ya abiertas; no hay ninguna de carril abierta (MVP_SCOPE §6.2).
- **`verify` en rojo por el build sin `node_modules`.** Se ejecuta `npm ci` en el worktree antes de `verify`, sin tocar `package.json` ni el lockfile (CHG-001, I1).

## 5. Definition of Done aplicable

DEFINITION_OF_DONE §2 (lista común), con las casillas de pruebas automáticas como no aplicables por ser solo texto y REV-07 como evidencia. Ninguna sección de §3 aplica: no hay migraciones, Server Actions, servicios, interfaz, scripts, prompt ni despliegue. Sin excepciones de §4.

## 6. Revisión previa

`spec-reviewer` (20/12/2026): **cambios necesarios**, con 2 bloqueantes y 6 observaciones. Todos resueltos:

- R1. CA-8 citaba `verify`, que no es un id de prueba (HC-04). Ahora cita TP-19, y P4 la ejecuta con `npm run test:harness`.
- R2. Buscar `fusuma-` nunca daría vacío por el nombre del paquete `fusuma-harness`. CA-1 y P3 buscan ahora la ruta `../fusuma-`.
- O1. Huella de MVP_SCOPE registrada en §1 y comprobada en P4, como en CHG-001.
- O2. La norma de Dani del `git pull` está en el Origen de discovery y en la tabla de impacto.
- O3. Quién actualiza `main` y con qué comando: DA-3 con propuesta. DEV_FLOW §8 ya no hace `git switch main`.
- O4. Los comandos de P1 y P2 buscan también `npm ci`, `IMPLEMENTATION_PLAN §6.1` y «deben estar fusionadas».
- O5. `phases.md` y `templates/02-impact.md` entran en P2.
- O6. El script es `npm run test:harness`, corregido en impacto.

El revisor confirmó la gramática de HARNESS_SPEC §3.3.4, que CA-1 a CA-7 están cubiertos, las versiones de §7 y que la revisión de seguridad no es obligatoria.
