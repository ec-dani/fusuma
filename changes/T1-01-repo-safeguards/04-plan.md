# Plan · T1-01 · Repositorio, salvaguardas y documentación base

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Este fichero no cambia tras la aprobación: el progreso se registra en `state.md` y `06-tdd-log.md`.

## 1. Estrategia

Las salvaguardas ya existen desde la base inicial (`650cff1`) y desde la configuración de GitHub que hizo Dani. El cambio no las toca (03-spec DD-1 y DD-2). TEST_PLAN v1.4, con VER-09 y REV-04, entra con la especificación y queda dentro de lo que se aprueba.

- **Implementation:** una sola tarea, P1, que comprueba con un comando la parte local de los criterios (CA-1, CA-4 y CA-5) sin modificar ficheros. TASK_BREAKDOWN no se puede escribir en esta fase (HARNESS_SPEC §11).
- **Verification:** la salida literal de los comandos de CA-1 a CA-5, incluidos los `gh api` de CA-2 y CA-3, se copia en `07-verification.md` §2 sobre el commit verificado (DA-2). Después revisan `code-reviewer` y `security-reviewer`, que es obligatoria porque se citan SEC-08 y SEC-09, críticos.
- **Completion:** en la ficha de T1-01 se marcan las casillas, se ponen las pruebas «AT-36 (parte: gitignore), VER-02, VER-09, REV-04» y se añade `**Estado:** hecha el <fecha> (PR #<n>)`. TASK_BREAKDOWN pasa a v1.4. La fila de RNF-07 de TRACEABILITY_MATRIX recibe VER-09 y REV-04 (v1.3). Luego se ejecuta `index` (HC-11).

No hay pruebas U, DB ni E2E: es un cambio `docs` sin código (DA-1 y DA-3).

## 2. Tareas

### P1 · Comprobación local de los criterios de T1-01

- **Depende de:** —
- **Ficheros:** `changes/T1-01-repo-safeguards/04-plan.md`
- **Pruebas:** AT-36, VER-02, VER-09, REV-04
- **Comando:** `node -e "const fs=require('fs'),cp=require('child_process');cp.execSync('git check-ignore -q .env.local');let ign=true;try{cp.execSync('git check-ignore -q .env.example')}catch(e){ign=false}const tpl=fs.readFileSync('.github/pull_request_template.md','utf8');const docs=['PRODUCT_SPEC','FUNCTIONAL_REQUIREMENTS','DOMAIN_MODEL','ARCHITECTURE','DATA_MODEL','AI_SPECIFICATION','SECURITY_SPEC','ACCEPTANCE_TESTS','IMPLEMENTATION_PLAN','TASK_BREAKDOWN','DEFINITION_OF_DONE','TEST_PLAN','DEPLOYMENT_PLAN','TRACEABILITY_MATRIX'].filter(d=>fs.existsSync('docs/'+d+'.md')===false);const rd=fs.readFileSync('README.md','utf8');const secs=['## Arranque local','## Credenciales demo','## Modelo elegido y motivo','## Dise\u00f1o del prompt y del esquema','## Tratamiento de la baja confianza','## Decisiones ante ambig\u00fcedades','## Uso de asistentes de IA','## Qu\u00e9 se dej\u00f3 fuera','## Qu\u00e9 har\u00eda con m\u00e1s tiempo'].filter(s=>rd.indexOf(s)<0);const dod=['(\u00a72.1)','(\u00a72.2)','(\u00a72.3)','(\u00a72.4)','(\u00a72.5)'].filter(s=>tpl.indexOf(s)<0);if(ign||tpl.indexOf('Tarea: T?-??')<0||docs.length||secs.length||dod.length){console.error('T1-01 incumplida',{ign,docs,secs,dod});process.exit(1)}console.log('T1-01: gitignore, plantilla, docs y README OK')"`
- **TDD:** no aplica: no añade comportamiento ni modifica ficheros (el único fichero listado es este plan, que no se edita tras la aprobación); comprueba con un comando lo que ya está en el repositorio
- **DoD:** §2, §3.7
- **Hecho cuando:** el comando sale con 0 e imprime «T1-01: gitignore, plantilla, docs y README OK» (`.env.local` ignorado y `.env.example` no; plantilla con `Tarea: T?-??` y §2.1 a §2.5; los 14 documentos en `docs/`; las 9 secciones del README), y `git status` no muestra ningún fichero modificado por la tarea. VER-02 y VER-09 (CA-2 y CA-3) no los comprueba este comando: se demuestran en verification con los `gh api` de la especificación.

## 3. Orden y paralelismo

Una sola tarea. Después vienen la verificación (evidencia de CA-1 a CA-5 y las dos revisiones) y la completion (registro y PR).

## 4. Riesgos del plan

| Riesgo | Qué se hace |
| --- | --- |
| Al verificar, un criterio ya no se cumple, por ejemplo porque Dani cambió el ruleset | No es un fichero del repositorio, así que `back` no lo arregla. Se ejecuta `block` y se pide a Dani que restaure la configuración. Las casillas de la ficha no se marcan hasta tener la evidencia, porque se marcan en completion. |
| `gh` no está en el `PATH` del shell (pasa hoy en Git Bash) | Se invoca con su ruta completa (`C:\Program Files\GitHub CLI\gh.exe`) y se anota en la evidencia. |
| La evidencia incluye algún dato sensible | Los comandos solo devuelven estados y nombres de reglas. `security-reviewer` lo confirma antes de cerrar. |
| Otro cambio sube la versión de TASK_BREAKDOWN, TEST_PLAN o TRACEABILITY_MATRIX antes de fusionar | Hoy no hay ningún otro cambio abierto. Si aparece uno, se integra `main` y se renumera la versión en completion; el conflicto de `changes/INDEX.md` se resuelve con `index`. |
| El comando de P1 se escribe a mano en un Git Bash interactivo | No usa `!`, `$` ni comillas invertidas, así que no hay expansión de historial ni de variables. Se ha probado en cmd.exe (el shell del harness) y en Git Bash. |

## 5. Definition of Done aplicable

- **§2 (lista común).**
  - §2.1: sí.
  - §2.2: solo «ninguna dependencia nueva». No hay código.
  - §2.3: solo «ninguna prueba desactivada». Las pruebas del cambio son manuales: VER-02, VER-09, REV-04 y la parte gitignore de AT-36.
  - §2.4: solo «ningún secreto». No hay entradas, logs ni errores al usuario.
  - §2.5: sí. CI incluye `harness-consistency` y `harness-ready`.
- **§3.7 (despliegue y operación), por analogía.** T1-01 no aparece en su lista, pero es configuración de la plataforma.
  - Aplica: evidencia de cada verificación con la salida del comando, y ningún secreto pegado en el PR ni en el repositorio.
  - Aplica: cómo deshacer el paso. Este cambio no modifica la configuración, así que deshacerlo es revertir el PR.
  - No aplica: «seguir DEPLOYMENT_PLAN», porque no hay despliegue.
- **§4:** ninguna excepción, porque T1-01 genera PR.

## 6. Revisión previa

`spec-reviewer` (19/12/2026), primera pasada: **cambios necesarios**.

- **R1 (bloqueante).** CA-3 a CA-6 no citaban ningún id de prueba, así que no pasarían HC-04. Lo resuelve DA-1: VER-09 y REV-04 en TEST_PLAN v1.4 (spec §7). CA-6 sale de la tabla, porque el cierre lo exige HC-11, y pasa a la estrategia.
- **O1.** CA-2 usa `gh api -i` para que la salida muestre el 204.
- **O2.** CA-3 tiene comandos concretos y nombra `main`.
- **O3.** CA-1 explica por qué su nivel es REV.
- **O4.** El comando de P1 no usa `!` y se ha probado en cmd.exe y Git Bash. P1 deja de editar TASK_BREAKDOWN, porque HARNESS_SPEC §11 no lo permite en implementation; que no modifica ficheros lo exige su «Hecho cuando».
- **O4b.** Riesgo de versión añadido en §4.
- **O5.** La §5 detalla qué casillas de §3.7 aplican.
- **O6.** Las casillas se marcan en completion, después de la evidencia.
- **O7** y **O8.** Sin acción: `security_review: required` ya era correcto, y la §7 ya lista TEST_PLAN.

Segunda pasada: **cambios necesarios**.

- **R1 bis (bloqueante).** VER-02 y VER-09 no estaban en las `Pruebas` de ninguna tarea, así que no pasarían HC-04. P1 lista ahora AT-36, VER-02, VER-09 y REV-04, y su «Hecho cuando» aclara que VER-02 y VER-09 se demuestran en verification.
- **O9.** VER-09 cita solo RNF-07: no comprueba el método de fusión de DP-08.
- **O10.** Las listas desfasadas de TEST_PLAN (matriz de cobertura y TP-19 en la lista de entrega) quedan fuera de alcance (DA-4).
- **O11.** Sin cambios: `Ficheros` es la zona de escritura, y P1 no escribe nada; listar los ficheros leídos daría a entender lo contrario.
- **O12.** Corregida la frase de O4.
