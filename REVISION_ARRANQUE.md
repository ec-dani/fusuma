# Revisión de la base inicial del repositorio

| | |
| --- | --- |
| Estado | Decidido por Dani el 19/12/2026: aceptadas todas las propuestas de BI-01 a BI-09. Las pendientes (BI-02, BI-04 a BI-07) se aplicaron en T1-09 |
| Qué es | La base del primer push: especificaciones, kit del harness y esqueleto de Next.js con las dependencias. Sin lógica de negocio |
| Qué falta | Nada de este documento. De la §4, las protecciones de GitHub siguen en T1-01 |

Este documento recoge lo que se hizo al crear la base, lo que se desvía de la planificación y las decisiones que tomó Dani. Se conserva como registro del commit cero (decisión DA-3 de T1-09).

## 1. Qué contiene la base

| Parte | Ficheros | Origen |
| --- | --- | --- |
| Especificaciones y planificación | `docs/` (14 documentos) | Biblioteca del proyecto, copia idéntica byte a byte |
| Análisis del enunciado | `analisis/` (7 documentos) | Biblioteca del proyecto, copia idéntica. El catálogo de ids del harness lee D, R y A de aquí |
| Harness | `CLAUDE.md`, `.claude/skills`, `.claude/agents`, `.claude/rules`, `scripts/harness/`, `.githooks/`, `.github/`, `changes/`, `docs/HARNESS_SPEC.md`, `docs/process/DEV_FLOW.md` | Kit v1.1, copia idéntica. No se copian `README.md` ni `PROPUESTA_ALINEACION.md` del kit, como indica su README |
| Configuración de Claude Code | `.claude/settings.json` | Fusión del kit con el fichero que ya existía (ver BI-04) |
| Esqueleto Next.js | `package.json`, `package-lock.json`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `src/app/` | `create-next-app@16.5.3` en un directorio temporal, integrado aquí (propuesta de alineación §2.2) |
| Estructura de ARCHITECTURE §4 | `src/app/{login,board,tickets/[id],admin}`, `src/domain`, `src/server/{actions,tickets,classifier,supabase}`, `src/components`, `supabase/migrations`, `tests/{unit,db,e2e,fixtures}` | Carpetas vacías con `.gitkeep` |
| Datos | `data/emails.json` | Copia idéntica del pool de 50 correos |
| Repositorio | `.gitignore`, `.gitattributes`, `.npmrc`, `.nvmrc`, `.env.example`, `.prettierignore`, `README.md` | Nuevos |

Comprobado en esta máquina (Windows, Node 24.13.0, npm 11.9.0):

| Comprobación | Resultado |
| --- | --- |
| `npm run typecheck` (aplicación y harness) | Verde |
| `npm run lint` | Verde |
| `npm run build` sin variables de entorno | Verde |
| `node --test "scripts/harness/test/*.test.ts"` | 26 de 29 en verde; las 3 que fallan son del fixture de la prueba, no de la guarda (BI-05) |
| `node scripts/harness/cli.ts status` y `check` | «Rama `main` · sin cambio activo»; 0 cambios revisados |
| `npm audit` (durante la instalación) | 0 vulnerabilidades |
| Versiones exactas | Ninguna dependencia con `^` ni `~` en `package.json` |

## 2. Dependencias instaladas (DP-15)

Todas con versión exacta, las últimas estables del registro de npm a 19/12/2026, salvo donde se indica.

| Paquete | Versión | Nota |
| --- | --- | --- |
| `next` · `react` · `react-dom` | 16.5.3 · 19.3.1 · 19.3.1 | |
| `@supabase/supabase-js` · `@supabase/ssr` | 2.120.1 · 0.12.7 | |
| `ai` | 7.1.15 | AI Gateway viene incluido en `ai`; no hace falta paquete de proveedor (AD-11) |
| `zod` | 4.6.7 | |
| `@dnd-kit/core` | 6.3.1 | |
| `server-only` | 0.0.1 | |
| `tailwindcss` · `@tailwindcss/turbopack` | 4.3.5 · 4.3.5 | La plantilla de Next 16.5 usa el cargador de Turbopack en lugar de PostCSS |
| `vitest` · `@playwright/test` · `tsx` | 5.1.2 · 1.66.1 · 4.23.16 | Sin configurar: es T1-04 |
| `typescript` | 5.9.3 | No la última (7.1.2): ver BI-03 |
| `@types/node` | 24.19.5 | La serie de Node 24, no la última (26.x) |
| `@types/react` · `@types/react-dom` | 19.3.4 · 19.3.0 | |
| `eslint` · `eslint-config-next` | 10.17.0 · 16.5.3 | Los de la plantilla oficial. Ver BI-03 |
| `prettier` | 3.10.3 | Sin configurar: es T1-03 |

## 3. Decisiones para revisar

> **BI-01. La base se confirma en `main` fuera del flujo del harness.** HARNESS_SPEC §4.4 pide que el kit viaje sin confirmar a la rama de T1-09 y se confirme después de `APRUEBO T1-09`, y HD-03 propone que T1-02 espere al kit. Pediste la base completa para el primer push, así que el kit y el esqueleto van juntos en un commit inicial que no pasa por la puerta. **Propuesta:** aceptarlo como commit cero. HC-07 no se ve afectada, porque CI compara cada rama con `origin/main`, que ya contendrá el kit. T1-09 queda como un cambio de tipo `harness` que valida en vez de instalar: `install`, HV-01 y HV-02 en Windows, el arreglo de BI-05, la protección de `main` y la actualización de TASK_BREAKDOWN de la propuesta de alineación. Alternativa: rehacer el commit sin el kit y seguir §4.4 al pie de la letra.

> **BI-02. Tareas adelantadas en la base.** La base cubre trabajo de varias tareas sin haber pasado por su flujo:
>
> | Tarea | Qué queda hecho | Qué falta |
> | --- | --- | --- |
> | T1-01 | `.gitignore` con `.env*` y `!.env.example`, plantilla de PR, `docs/`, README esqueleto | Protecciones de GitHub (tú, §4) |
> | T1-02 | Todos sus criterios: `strict`, `typecheck` en verde, dependencias exactas, `package-lock.json`, Node 24 en `engines` y `.nvmrc`, carpetas, `<html lang="es">`, build sin variables; y los añadidos de la propuesta de alineación §2.2 (script `harness`, `tsconfig` raíz que excluye `scripts/harness/`) | Nada |
> | T1-03 | Configuración de ESLint de la plantilla con las exclusiones de DA-1; `.prettierignore` | Reglas de arquitectura y seguridad, `format:check`, TP-01 |
> | T1-05 | `.env.example` con los nombres de ARCHITECTURE §7, sin valores | Esquema Zod, envoltorio `server-only`, AT-43, TP-15 |
> | T1-10 | `data/emails.json` idéntico al original | Esquema Zod estricto y TP-07 |
>
> **Propuesta:** no tocar `docs/` en la base, para que sus versiones sigan siendo las aprobadas (T1-11). T1-02 se marca como hecha en el cambio de T1-09, que ya actualiza TASK_BREAKDOWN; el resto de tareas sigue su flujo normal y empieza comprobando lo que ya existe. Alternativa: un cambio de tipo `docs` solo para registrar el estado del backlog.

> **BI-03. Dependencias fuera de la lista de T1-02.** La lista de T1-02 no incluye TypeScript, los tipos, ESLint ni Prettier, pero DP-15 pide instalarlo todo de una vez, y T1-03 los necesita. Tres elecciones concretas:
>
> - **TypeScript 5.9.3 y no 7.1.2.** La 7 es la reescritura nativa; la plantilla de Next 16.5.3 sigue pidiendo `^5` y el `tsconfig` del harness usa `erasableSyntaxOnly` (5.8 o superior). Pasar a la 7 es un cambio de tipo `deps` cuando Next la soporte.
> - **ESLint 10 con `eslint-config-next` 16.5.3**, como la plantilla oficial. Tres plugins que trae (`eslint-plugin-import`, `jsx-a11y` y `react`) declaran compatibilidad hasta ESLint 9 y npm avisa con `ERESOLVE overriding peer dependency`. El lint funciona; si T1-03 encuentra un fallo real, se baja a ESLint 9.
> - **Supabase CLI fuera de `package.json`.** Los permisos del kit usan `supabase start` sin `npx`. **Propuesta:** CLI 3.x instalada en tu máquina (en Windows, con Scoop) y en CI con `supabase/setup-cli` fijando 3.7.0, en T2-01 y T2-09. Alternativa: `supabase@3.7.0` como dependencia de desarrollo y `npx supabase`, que obliga a ajustar los permisos de `.claude/settings.json` en un cambio `harness`.
>
> No se instalaron `@dnd-kit/sortable`, Testing Library ni `jsdom`: ninguna especificación los pide. Si una tarea los necesita, van en un cambio de tipo `deps`.

> **BI-04. Fusión de `.claude/settings.json` y choque con el plugin de Vercel.** El fichero que existía solo tenía `enabledPlugins` (Vercel y Supabase) y el del kit no tiene esa clave, así que la fusión es directa: el contenido del kit más `enabledPlugins`. El choque está en el comportamiento: el plugin de Vercel inyecta contexto al iniciar sesión que empuja a ejecutar sin planificar («greenfield execution mode»: no parar en modo plan, empezar a ejecutar) y a provisionar integraciones del Marketplace antes de nada. Eso va contra la regla de oro de `CLAUDE.md`. El modo greenfield solo salta con la carpeta vacía, que ya no lo está. Además, las guardas del harness deniegan las herramientas MCP de Supabase y Vercel que escriben en remoto (DP-16), así que de esos plugins solo quedan útiles la búsqueda de documentación y las consultas de lectura. **Propuesta:** mantener los dos plugins activos; `CLAUDE.md` y los hooks mandan. Si ves deriva, desactiva el de Vercel en este proyecto y actívalo solo para T1-08 y la fase F8. Alternativa: desactivarlo ya.

> **BI-05. Tres pruebas del harness fallan en Windows.** HT-09 (dos pruebas) y HT-19 fallan porque el fixture `gctx` de `scripts/harness/test/units.test.ts` simula la ruta del repositorio como `/repo/` y en Windows `path.resolve` devuelve `D:\repo\…`, así que el fixture no reconoce la ruta. La guarda real usa `repo.relPath` con `path.relative` y barras normalizadas: lo comprobé con una sonda que aplica la guarda con rutas de Windows, y deniega `echo x > changes/…/state.md` y `echo x > src/a.ts` como debe. **Propuesta:** arreglar el fixture en T1-09, dentro de la validación HV-01. En CI (Linux) deberían pasar las 29, según el README del kit.

> **BI-06. `.gitattributes` nuevo con `eol=lf`.** No viene en el kit. Esta máquina tiene `core.autocrlf=true`, así que sin él git sacaría los git hooks con CRLF y el `sh` de Git for Windows les pasaría argumentos con `\r` al final (`--staged\r`). Los hashes de aprobación ya normalizan los fines de línea (HARNESS_SPEC §3.3.8), pero los scripts de shell no. Además, los tres git hooks se confirman ejecutables (`git add --chmod=+x`, §4.4 paso 5). **Propuesta:** mantenerlo e incluirlo en la lista de ficheros del harness en T1-09.

> **BI-07. `AGENTS.md` de Next.js confirmado.** Lo genera `create-next-app` y `next dev` lo vuelve a escribir si falta, así que sin confirmarlo aparecería como fichero nuevo en cada rama. Dice a los agentes que lean la documentación de la versión instalada en `node_modules/next/dist/docs/`. Claude Code no lo lee solo: lee `CLAUDE.md`. **Propuesta:** dejarlo confirmado y, en T1-09, añadir a `CLAUDE.md` una línea que apunte a esa documentación (encaja con R-14 y con la skill `coding-standards` §1). Alternativa: importarlo con `@AGENTS.md` desde `CLAUDE.md`.

> **BI-08. El enunciado en PDF no va al repositorio.** «Prueba técnica Fusuma.pdf» está en la biblioteca del proyecto pero no en `docs/`: los documentos lo citan como «Enunciado §n» y el repositorio puede acabar siendo público. **Propuesta:** dejarlo fuera. Alternativa: añadirlo a `docs/` si quieres que quien revise la entrega lo tenga a mano.

> **BI-09. Detalles del esqueleto.** Decisiones pequeñas, para que las veas:
>
> - La rama sin commits se llamaba `master`; ahora es `main`, que es lo que suponen los documentos y el harness.
> - Sin fuentes de Google en el layout: la plantilla las descarga al compilar, y el build tiene que pasar sin red ni variables (T1-02, TP-15).
> - `typecheck` ejecuta antes `next typegen`, porque los tipos globales de rutas de Next 16 (`LayoutProps`) no existen hasta que se generan. Así funciona en una copia limpia y en CI antes del build.
> - `.npmrc` con `save-exact=true` (cualquier instalación futura queda con versión exacta, DP-15) y `engine-strict=true` (npm se niega a instalar con un Node distinto de 24).
> - `.gitignore` añade lo que generan Playwright y Supabase CLI, y `.claude/settings.local.json` (el interruptor de emergencia de HR-43).
> - `test:harness` como alias de las pruebas del harness; el resto de scripts de `CLAUDE.md` (`test:unit`, `format:check`…) llegan con sus tareas.

## 4. Pasos tuyos después de revisar

El orden importa: el hook `pre-push` del harness rechaza empujar a `main`, así que `install` va después del primer push.

1. Revisa el commit: `git show --stat HEAD`.
2. Crea el repositorio en GitHub, añade el remoto y empuja: `git remote add origin <url>` y `git push -u origin main`.
3. En GitHub: secret scanning, push protection y Dependabot (T1-01, VER-02); protege `main` con PR obligatorio y sin push directo ni forzado. Los checks `harness-consistency` y `harness-ready` se pueden exigir después de que corran en el primer PR.
4. Activa los git hooks: `node scripts/harness/cli.ts install`.
5. Abre Claude Code en la carpeta: cargará los hooks y permisos de `.claude/settings.json`. Si te pide revisar los hooks nuevos, apruébalos tú. Después, `node scripts/harness/cli.ts new T1-09 harness-kit --type harness` para la validación de BI-01.
