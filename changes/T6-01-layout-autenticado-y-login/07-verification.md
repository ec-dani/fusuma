# Verificación y revisión · T6-01 · Layout autenticado y utilidades de presentación

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify T6-01`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 13.7 |
| lint | `npm run lint` | ok | 17.3 |
| format | `npm run format:check` | ok | 7.4 |
| unit | `npm run test:unit` | ok | 49.8 |
| db | `npm run test:db (sin pruebas relacionadas)` | no aplica | 0 |
| e2e | `npm run test:e2e` | ok | 40.4 |
| build | `npm run build` | ok | 13.5 |
| audit | `npm audit --audit-level=high` | ok | 4.2 |
| harness-tests | `node --test (sin pruebas afectadas)` | no aplica | 0 |
| harness | `node scripts/harness/cli.ts check --change T6-01` | ok | 2 |

Commit verificado: `2c3349a7f633` · Árbol limpio: sí · Fecha (UTC): 2026-12-22T17:16:20Z
<!-- harness:gates:end -->

## 2. Criterios de aceptación

Todas las pruebas U corren en el gate `unit` de §1 (commit `2c3349a7f633`); AT-30 E2E corre en el job `e2e` de la CI (arnés de T6-03) y se ejecutó en local contra la pila de Supabase (8 de 8, salida de `tdd green` P10 en `06-tdd-log.md`).

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| CA-1 | `tests/unit/app/home-page.test.ts`: «AT-30 / sin sesión…», «AT-30 / con un perfil no válido…» | ok | gate unit |
| CA-2 | `home-page.test.ts`: «AT-30 / lleva al administrador a /admin y al responsable a /board» | ok | gate unit |
| CA-3 | `tests/unit/app/login-page.test.ts` (tres pruebas, con sesión, sin sesión y sin perfil válido) | ok | gate unit |
| CA-4 | `tests/unit/components/login-form.test.ts`: etiquetas, tipos, autocomplete, botón, sin enlace ni ruta de registro | ok | gate unit |
| CA-5 | `login-form.test.ts`: «AT-30 el error se muestra con role alert…», «…botón deshabilitado» | ok | gate unit |
| CA-6 | `tests/unit/components/app-header.test.ts` (nombre, rol, escape, formulario con `signOut`) | ok | gate unit |
| CA-7 | `tests/unit/components/authenticated-shell.test.ts` (sin sesión, con sesión, tres layouts) | ok | gate unit |
| CA-8 | `tests/unit/domain/dates.test.ts` (invierno, verano, cambios de hora, medianoche, inválidos) | ok | gate unit |
| CA-9 | `tests/unit/components/notice.test.ts` | ok | gate unit |
| CA-10 | `tests/unit/app/error-pages.test.ts` (reset, retry, sin mensaje ni digest, not-found); ver DD-8 | ok | gate unit |
| CA-11 | `tests/unit/supabase/current-user.test.ts` | ok | gate unit |
| CA-12 | `tests/e2e-db/login.spec.ts` (AT-30: cinco usuarios, mismo mensaje, cierre de sesión, `/` y `/login` con sesión) | ok | 8 de 8 en local (P10); job `e2e` de la CI |

## 3. Definition of Done

§2 común:

- Alcance: cumple los CA-1 a CA-12 (§2). Sin trabajo de otra tarea; los marcadores de `/board` y `/admin` se justifican en §6.
- Calidad: typecheck, lint y format en verde (§1); sin `any` ni `@ts-ignore`; sin `console.log` ni TODO; ninguna dependencia nueva (`package.json` sin cambios); identificadores en inglés y textos en español.
- Pruebas: todas con título que empieza por su id; hay camino de error (sesión nula, fallos de lectura, contraseña incorrecta, error de página); ninguna prueba desactivada. Se cambió el módulo importado por `tests/unit/vitest-config.test.ts` (T1-04) manteniendo su aserción (§6). Ninguna usa el modelo ni secretos reales (el E2E toma `DEMO_PASSWORD` del entorno).
- Seguridad: sin secretos ni logs con contenido; la entrada de login la valida Zod en `signIn` (T2-11); mensajes genéricos (AT-30 compara usuario inexistente y contraseña incorrecta).
- Integración: README sin cambios (no cambia el arranque ni los scripts); PR y squash en `completion`; revisión por subagentes (§4 y §5).

§3.4 Interfaz:

- Textos en español y fechas en Europe/Madrid: cumple (CA-8).
- Teclado, etiquetas, foco y contraste: comprobado por inspección del código y por el E2E, que opera solo por etiqueta y por rol (`getByLabel`, `getByRole`). Etiquetas asociadas con `htmlFor`; el orden del DOM da el orden de tabulación (enlace «Saltar al contenido», cabecera, contenido); el foco visible usa `focus-visible:outline-2` en campos, botones y enlace; contraste: texto blanco sobre `blue-800` y gris `neutral-700` sobre blanco superan 4,5:1. Pendiente de recorrido manual con teclado en el despliegue de vista previa si dani lo quiere (VER).
- axe: no se exige en el MVP (DM-03).
- Estados de carga, vacío y error: error de login (aviso `alert`), botón deshabilitado en curso, `error.tsx` y `not-found.tsx`; el vacío no aplica.
- Sin `dangerouslySetInnerHTML`; el nombre se escapa (prueba de CA-6).
- Acciones por rol: la cabecera solo muestra «Cerrar sesión», común a ambos roles.
- Botón deshabilitado solo mientras su petición está en curso: CA-5.
- AT de nivel E2E: AT-30 en `tests/e2e-db/login.spec.ts`, que corre en el job `e2e` de T6-03 (ya fusionado).

## 4. Revisión de código

Veredicto: aprobado. Sin bloqueantes.

- I1 (`error.tsx` usa `retry` y reserva `reset`, no consta en la especificación): resuelto añadiendo DD-8 en `03-spec.md`; el texto de CA-10 no cambia.
- I2 (plantilla sin rellenar): resuelto con este documento.
- M1 (marcadores sin guarda de rol): se deja explícito en §6 y en la nota de P10 para T6-04 y la pantalla de administración.
- M2 y M3: sin acción, el revisor los da por correctos.

## 5. Revisión de seguridad

Veredicto: aprobado. Sin bloqueantes (`security_review: required`).

- S1 (los marcadores `/board` y `/admin` no comprueban rol): riesgo actual nulo, son un título sin datos ni acciones. Seguimiento: las páginas que los sustituyen (T6-04 y administración) deben llamar a `requireUser` o `requireAdmin` y llevar su prueba; se avisa a esos carriles. Las Server Actions tienen sus guardas propias.
- S2 y S3: cumplen. `getCurrentUser` usa el cliente de usuario y la segunda lectura de `profiles` filtra por la sesión; el rol sale de `profiles`, no del JWT.
- No verificable leyendo: banderas de las cookies de sesión y ausencia del `digest` en el despliegue de Vercel. Se propone una comprobación manual en la vista previa (VER) cuando haya despliegue.

## 6. Ficheros fuera del alcance del plan

- `src/app/board/page.tsx` y `src/app/admin/page.tsx`: marcadores mínimos (un título). Sin página, `/board` y `/admin` dan 404 sin cabecera y AT-30 no puede cerrar sesión. Están listados en P10 del plan; T6-04 y la pantalla de administración los sustituyen, y en un conflicto gana su versión. No llevan comprobación de rol a propósito (S1).
- `src/app/login/.gitkeep`, `src/app/board/.gitkeep` y `src/app/admin/.gitkeep`: borrados al crearse la primera página de la carpeta.
- `tests/unit/vitest-config.test.ts` (T1-04): su prueba del alias `@/` importaba `@/app/page`, que ahora arrastra `server-only`. Solo cambia el módulo importado a `@/app/not-found`; la aserción es la misma.
- `tests/e2e-db/login.spec.ts` en lugar de `tests/e2e/login.spec.ts`: usa el arnés de T6-03, ya en `main`, para que AT-30 corra en el job `e2e` sin un cambio posterior (nota y plan actualizados).
- `docs/ARCHITECTURE.md`: §4 y §6, sin subir versión; consta como `pendiente` en la §7 de la especificación.
