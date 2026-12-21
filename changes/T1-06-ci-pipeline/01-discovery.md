# Discovery · T1-06 · Pipeline de CI

> Fase 1. Qué se quiere cambiar, por qué y qué problema resuelve. Todavía sin solución.

## Qué se quiere cambiar

Que la CI de GitHub ejecute también las comprobaciones rápidas que faltan (`npm run test:unit`, `npm run build` y `npm audit --audit-level=high`) en cada push y PR, sin secretos y sin llamar al modelo real, para que un PR roto no pueda fusionarse.

## Por qué

Es la tarea T1-06 y cubre RNF-01 y SEC-16 (TP-02 y TP-14). CHG-008 (PR 19, fusionado) ya creó `.github/workflows/quality.yml` con `npm ci`, `typecheck`, `lint` y `format:check`. Faltan las pruebas unitarias, el build y la auditoría de dependencias, que el hito H1 de F1 exige en CI (IMPLEMENTATION_PLAN §3). Sin ellas, una prueba rota o una dependencia vulnerable solo se ve si alguien ejecuta `verify` a mano.

## Problema que resuelve

Hoy un PR con una prueba unitaria rota, un build que falla o una dependencia con vulnerabilidad alta puede pasar la CI en verde. Las tareas posteriores de F2 en adelante se fusionarían sin esa red. T2-09, T2-14 y T6-03 también ampliarán la CI, cada una en su propio workflow, y asumen que las comprobaciones rápidas ya están.

## Origen

Ficha **T1-06 · Pipeline de CI** de TASK_BREAKDOWN (cambio de tipo `harness`, DM-06). La relación con CHG-008 la fijó su DA-1, aprobada por Dani el 21/12/2026: T1-06 amplía ese mismo `quality.yml` con `test:unit`, build y audit. Dani pidió el 21/12/2026 («en cada carril libre haz que se agrupen las tareas que se puedan») agrupar tareas de L3; T1-07 (cabeceras, tipo feature, toca `next.config`) no puede ir en un cambio `harness`, así que va aparte.

## Fuera de alcance

- Marcar `quality` como check obligatorio en la protección de `main`: es un ajuste de GitHub que hace Dani (DP-16, VER-09); se anota en `08-completion.md`.
- Dependabot activo (segunda mitad de TP-14): lo cubre T7-02.
- `test:db` y `test:e2e` (necesitan Supabase local y navegador): T2-09 y T2-14.
- El `harness-consistency` y `harness-ready`: ya existen en `harness.yml` y no cambian.
- Despliegue en Vercel: T1-08.

## Preguntas abiertas

| # | Pregunta | Dónde se buscó | Qué pasa con ella |
| --- | --- | --- | --- |
| 1 | ¿Un fichero por job (DM-06) o ampliar `quality.yml`? | MVP_SCOPE DM-06, CHG-008 DA-1 | Se amplía `quality.yml` por la DA-1 aprobada de CHG-008; se recoge como DD-1 de la especificación. |
| 2 | ¿Un job o varios para las pruebas, el build y la auditoría? | HARNESS_SPEC §10 | DA-1 de la especificación. |
