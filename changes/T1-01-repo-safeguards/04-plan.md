# Plan · T1-01 · Repositorio, salvaguardas y documentación base

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Este fichero no cambia tras la aprobación: el progreso se registra en `state.md` y `06-tdd-log.md`.

## 1. Estrategia

Las salvaguardas ya existen desde la base inicial (`650cff1`) y la configuración de GitHub de Dani; el cambio no las toca (03-spec DD-1, DD-2). Una sola tarea de implementación marca la ficha de T1-01 en TASK_BREAKDOWN. La demostración de CA-1 a CA-5 se hace en la fase de verificación, copiando en `07-verification.md` §2 la salida literal de los comandos de cada criterio sobre el commit verificado (DA-2). CA-6 se cumple en completion, con la línea `**Estado:**`, el `index` y el número del PR (HC-11).

No hay pruebas U, DB ni E2E: es un cambio `docs` sin código (DA-1, DA-3).

## 2. Tareas

### P1 · Ficha de T1-01 marcada en TASK_BREAKDOWN

- **Depende de:** —
- **Ficheros:** `docs/TASK_BREAKDOWN.md`
- **Pruebas:** AT-36, VER-02
- **Comando:** `node -e "const cp=require('child_process');cp.execSync('git check-ignore -q .env.local');const t=require('fs').readFileSync('docs/TASK_BREAKDOWN.md','utf8');const s=t.slice(t.indexOf('#### T1-01 ·'),t.indexOf('#### T1-02 ·'));const ok=(s.match(/- \[x\]/g)||[]).length===5&&!s.includes('- [ ]')&&/Borrador v1\.4/.test(t.split('\n').slice(0,8).join('\n'));if(!ok){console.error('ficha de T1-01 sin marcar o versión sin subir');process.exit(1)}"`
- **TDD:** no aplica: documento de registro sin comportamiento; el comando comprueba la ficha y que `.env.local` sigue ignorado
- **DoD:** §2, §3.7
- **Hecho cuando:** las cinco casillas de la ficha de T1-01 están en `- [x]`, la línea `Estado` de TASK_BREAKDOWN dice Borrador v1.4 con el motivo (T1-01 cerrada) y no cambia nada más de ese documento. La línea `**Estado:** hecha …` se añade en completion, cuando exista el número de PR (CA-6).

## 3. Orden y paralelismo

Una sola tarea. Después: verificación (evidencia de CA-1 a CA-5 y revisiones `code-reviewer` y `security-reviewer`) y completion (CA-6).

## 4. Riesgos del plan

| Riesgo | Qué se hace |
| --- | --- |
| Al verificar, un criterio ya no se cumple (p. ej. Dani cambió el ruleset) | `back` a implementation no basta porque no es un fichero del repositorio: se bloquea el cambio con `block` y se pide a Dani que restaure la configuración. |
| `gh` no está en el `PATH` del shell que ejecuta el comando | Se invoca con su ruta completa (`C:\Program Files\GitHub CLI\gh.exe`) y se anota en la evidencia. |
| La evidencia incluye algún dato sensible | Los comandos solo devuelven estados y nombres de reglas; `security-reviewer` lo confirma antes de cerrar. |

## 5. Definition of Done aplicable

- §2 (lista común). De §2.2 y §2.3 solo aplica lo que no depende de código: sin dependencias nuevas, ninguna prueba desactivada. §2.4: ningún secreto en la evidencia.
- §3.7 (despliegue y operación), por analogía, porque T1-01 es configuración de la plataforma: evidencia de VER-02 con salida de comando, ningún secreto pegado, y cómo deshacer: no aplica, este cambio no modifica la configuración.
- Sin excepciones de §4: T1-01 genera PR.

## 6. Revisión previa

Pendiente del subagente `spec-reviewer`.
