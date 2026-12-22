# Discovery · T2-09 · Job de CI con base de datos

> Fase 1. Qué se quiere cambiar, por qué y qué problema resuelve. Todavía sin solución.

## Qué se quiere cambiar

Que las pruebas de base de datos corran en CI en cada PR y bloqueen la fusión en `main` si fallan, con una pila Supabase local levantada en el runner.

## Por qué

RNF-02 (el esquema se recrea desde cero y es reproducible) y AT-41 (`supabase db reset` y el seed sobre una base vacía dejan el esquema completo y todas las pruebas DB pasan). ARCHITECTURE §8: en CI hay «Supabase local en el runner», con pruebas DB en cada push. DM-06 de MVP_SCOPE: las tareas de CI se hacen con `--type harness` y un fichero de workflow por job. IMPLEMENTATION_PLAN y DEFINITION_OF_DONE §3 exigen las pruebas DB en verde para fusionar.

## Problema que resuelve

Hoy las pruebas DB (T2-07, 20 ficheros bajo `tests/db/`) solo corren en el portátil de Dani, y como hay una sola pila local compartida por todos los carriles, una fusión puede romper el esquema sin que nadie lo vea. Sin este job, T2-11 a T2-14 y T3-xx (que añaden funciones de Postgres y RLS) no tienen red de seguridad en CI, y T6-03 (arnés E2E, que depende de T2-09) no puede empezar.

## Origen

Ficha T2-09 de TASK_BREAKDOWN (fase F2, tamaño S, Agente, depende de T1-06 y T2-08, ambas fusionadas; el cambio es de tipo `harness`, con un fichero de workflow por job). Petición de Dani del 22/12/2026: «Ya fusionado, actualiza main y empieza con T2-09». Siguiente tarea del carril L3 de MVP_SCOPE §6.3.

## Fuera de alcance

- Pruebas E2E en CI y el job con Playwright: T6-03 y T2-14.
- Pruebas de humo contra producción y despliegue: T8-xx.
- Cachear las imágenes de Docker de Supabase o acelerar el arranque: solo si el job supera el tiempo razonable (se anota como trabajo nuevo).
- Marcar el check como obligatorio en el ruleset de `main`: lo hace Dani en GitHub, como con `quality` (VER-09).

## Preguntas abiertas



| # | Pregunta | Dónde se buscó | Qué pasa con ella |
| --- | --- | --- | --- |
| 1 | ¿`db reset` y el seed van como pasos propios o los hace el `globalSetup` de `test:db`? | `tests/db/harness/globalSetup.ts`, ficha T2-09 | DA-1 de `03-spec.md`. |
| 2 | ¿Se excluyen contenedores de Supabase para acelerar el arranque? | `supabase start --help` (3.7.0) | DA-2 de `03-spec.md`. |
| 3 | ¿Qué versión de la CLI y de la acción de instalación se fijan? | README (probado con 3.7.0), `supabase/setup-cli` | DA-3 de `03-spec.md`. |
