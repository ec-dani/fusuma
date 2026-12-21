# Impact analysis · T2-07 · Script de seed

> Fase 2. Qué toca el cambio, con ids y secciones concretas. Cada dimensión se responde o se marca «No aplica: <motivo>».

## Requisitos

| Id | Cómo lo toca |
| --- | --- |
| RF-26, RF-13, RN-02 | Cumple: el seed crea los cinco usuarios demo, sus perfiles y las cuatro categorías con su responsable (DATA_MODEL §7). |
| RNF-02 | Cumple: `db reset` más `npm run seed` dejan siempre el mismo estado; dos ejecuciones seguidas no cambian nada (AT-41). |
| RF-27, SEC-05 | AT-34 pasa de `node --test` a Vitest tal cual, con sus mismas pruebas (DA-4). |
| RF-04, RF-28, RF-29, RF-30, RNF-08 | Los comprueban con clientes reales de cada rol AT-31, AT-32, AT-35 y AT-13 (parte del trigger), más una fila válida y otra inválida por cada `CHECK` de `tickets`. |
| SEC-01 a SEC-04 | TP-04 recorre el catálogo (RLS, políticas, privilegios por rol, `search_path`, `EXECUTE`). |
| INV-01 a INV-06, INV-09, INV-11 | Los ejercitan las pruebas de `CHECK`, de los triggers y de la inmutabilidad. |

## Arquitectura

- **AD-03 y AD-04:** el arnés ejerce la base de datos como la ve cada rol (usuario, `anon`, clave secreta); no la salta con SQL de administrador salvo para reiniciarla.
- **Carpetas de ARCHITECTURE §4:** `scripts/` (seed), `tests/db/` (arnés C-02 y pruebas) y `package.json` (script `seed`). No toca `src/` salvo, si hace falta, importar el módulo puro `src/server/config/schema.ts` (sin `server-only`, regla 9 de ARCHITECTURE §7.1).
- **Dependencias:** ninguna nueva. `tsx`, `@supabase/supabase-js`, `vitest` y `zod` ya están (DP-15).

## Modelo de datos

Ninguna migración ni cambio de esquema. El seed solo inserta o actualiza `profiles` y `categories` (y usuarios en `auth.users` por la API de administración). La factoría de tickets inserta con la clave secreta, que conserva `INSERT` por DA-6 de T2-04, y respeta los `CHECK` y los triggers (`updated_at`, inmutables). `ticket_events` solo admite inserción: la limpieza entre pruebas no puede usar `TRUNCATE` ni `DELETE` con `service_role` (DA-4); se usa `supabase db reset` al empezar y cada prueba crea sus propios datos con identificadores únicos, de modo que no depende del orden.

## Seguridad

- **Controles:** SEC-01 a SEC-05 como objetivo de prueba; no cambia ningún control.
- **Clave secreta:** entra en el seed y en el arnés. Solo la clave local que genera `supabase start`, nunca una real (CLAUDE.md, DP-16); el seed también se ejecuta contra producción en T8-03, así que no lleva guarda de URL local (DEPLOYMENT_PLAN §6).
- **Contraseña demo:** `DEMO_PASSWORD` por entorno; no se versiona. El README documenta las credenciales demo (RF-26) con el valor de desarrollo local.
- **Entrada externa nueva:** ninguna.
- **Revisión de seguridad:** obligatoria. Aunque no crea superficie de producción, el seed maneja la clave secreta y crea usuarios con contraseña conocida, y T2-10 es un cambio de SEC crítico (HC-21).

## Clasificador IA

No aplica: el cambio no toca `src/server/classifier/` ni el prompt, el esquema o el modelo. El arnés no llama a ningún modelo.

## Funcionalidades afectadas

- `npm run seed` pasa a existir. `npm run test:db` pasa a ejecutar las pruebas del esquema, hoy fuera del gate.
- AT existentes que deben seguir en verde: AT-34, AT-41, AT-13, AT-31, AT-32, AT-35 y TP-04, ahora en Vitest. La excepción `tests/db/schema/**` del proyecto `db` en `vitest.config.ts` se quita.
- Ninguna pantalla cambia. La prueba de claves de T2-01 (REV-04, `git ls-files`) pasa a Vitest.

## Dependencias y contratos

- **Fusionadas en `main`:** T1-05 (configuración, C-03), T2-01 a T2-06 (esquema, C-01), T1-04 (infraestructura de pruebas), T1-03 y CHG-008 (lint y formato en CI). Todas lo están.
- **Contrato C-02** (factoría y clientes de pruebas DB): lo define y congela este cambio, al fusionarse. Una vez fusionado, ampliarlo es una tarea pequeña previa, no un cambio dentro de otra.
- **Con otros carriles:** T2-09 (job de CI con base de datos) depende de este cambio y no lo toca. L3 trabaja el clasificador y no choca con `tests/db/` ni `scripts/`.
- **Pila Supabase local compartida** entre worktrees (README): las pruebas DB se ejecutan en serie y un solo cambio las lanza a la vez.

## Riesgos

- **R-xx de pruebas que dependen del orden o del estado previo:** mitigado con `db reset` previo y datos con identificadores únicos por prueba.
- **Migrar a Vitest puede relajar una aserción por accidente:** cada caso migrado conserva su título con el id (`AT-xx`, `TP-04`) y se compara el recuento: 32 pruebas de partida (HC-13).
- **Tiempo:** `db reset` ronda decenas de segundos; ejecutarlo por prueba sería lento. Se hace una vez por suite.
- **Cambio grande (tres tareas):** se parte en tareas de plan pequeñas con un ciclo TDD cada una, y T2-10 va al final.
- **Fuga de la clave local en logs o mensajes:** el arnés nunca imprime claves; `supabase status` no se vuelca.

## Skills aplicadas

- `supabase-security`: confirma que la limpieza no puede usar `TRUNCATE` sobre `ticket_events`, que las pruebas deben usar un cliente por rol y que la auditoría de catálogo (TP-04) debe tolerar funciones aún no creadas.
- `sdd-workflow`: ids y referencias de las tres fichas, y el recuento de consecuencias heredadas de T2-04.
- `tdd-workflow`: el arnés es infraestructura; su ciclo RED es una prueba que usa el cliente o la factoría antes de que existan.
