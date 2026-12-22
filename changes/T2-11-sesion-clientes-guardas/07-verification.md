# Verificación y revisión · T2-11 · Clientes de Supabase y guardas de sesión

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify T2-11`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 35.4 |
| lint | `npm run lint` | ok | 27.3 |
| format | `npm run format:check` | ok | 9.1 |
| unit | `npm run test:unit` | ok | 45.1 |
| db | `npm run test:db` | ok | 400.9 |
| e2e | `npm run test:e2e` | ok | 41.7 |
| build | `npm run build` | ok | 25.4 |
| audit | `npm audit --audit-level=high` | ok | 10.5 |
| harness | `node scripts/harness/cli.ts check --change T2-11` | ok | 5.3 |

Commit verificado: `b99c22dca706` · Árbol limpio: sí · Fecha (UTC): 2026-12-22T06:09:11Z
<!-- harness:gates:end -->

## 2. Criterios de aceptación

<!-- RELLENAR: cada CA de la especificación, la prueba que lo demuestra y su resultado en la última ejecución (gate y commit). -->

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| CA-1 | TP-10 (`tests/unit/supabase/clients.test.ts`) | cumple | gate unit en `b99c22d`: URL y clave publicable, nunca la secreta; `setAll` que lanza se ignora; cliente de sistema con la clave secreta, sin sesión, ambos con `server-only` |
| CA-2 | TP-10 (`tests/unit/supabase/guards.test.ts`, `session.test.ts`) | cumple | gate unit: sin claims, error, sin `sub`, `sub` vacío, `role` `anon` y excepción devuelven `forbidden` sin consultar `profiles`; identidad por `getClaims`, nunca `getSession` |
| CA-3 | TP-10 (`guards.test.ts`) | cumple | gate unit: consulta `profiles` filtrando por `id` igual al `sub`; perfil ausente, rol inválido, error y excepción devuelven `forbidden` |
| CA-4 | TP-10 (`guards.test.ts`, `session.test.ts`) | cumple | gate unit: el responsable recibe `forbidden`, el administrador éxito; `user_metadata` y `app_metadata` no conceden nada; mutación de cada condición de `guards.ts` comprobada |
| CA-5 | TP-12 (`tests/db/security/tp-12-admin-guard.test.ts`) | cumple | gate db en `b99c22d` (400,9 s) con la pila local: el impostor `owner` con `user_metadata.role = admin` recibe `forbidden`, y el administrador real éxito |
| CA-6 | TP-18 (`tests/unit/actions/auth.test.ts`) | cumple | gate unit: entradas inválidas, usuario inexistente, contraseña incorrecta y excepción devuelven el mismo estado y no llaman a Supabase con entrada inválida |
| CA-7 | TP-18 (`auth.test.ts`, `tests/unit/domain/auth.test.ts`) | cumple | gate unit: rol leído de `profiles` con `data.user.id`; administrador a `/admin`, responsable a `/board`; sin perfil válido cierra la sesión recién abierta |
| CA-8 | TP-18 (`auth.test.ts`) | cumple | gate unit: con el cliente real de `@supabase/ssr`, `signOut` llama a `/logout` con `scope=global`, borra las cookies y redirige a `/login` aunque Supabase falle |
| CA-9 | TP-17 (`tests/unit/proxy/proxy.test.ts`, `route-access.test.ts`) | cumple | gate unit y gate e2e: `Location` exacto `/login` sin parámetros, con las cookies que limpió el cliente; solo `/login` exacto es público |
| CA-10 | TP-17 (`proxy.test.ts`) | cumple | gate unit: el `matcher` literal, envuelto en `^…$`, excluye estáticos y ficheros con extensión e incluye las rutas de la aplicación |
| CA-11 | TP-17 (`proxy.test.ts`) | cumple | gate unit: con sesión copia cookies y cabeceras de `setAll`, no consulta `profiles` ni `getSession`; sin la clave secreta lanza; `npm run build` pasa sin variables (gate build) |

## 3. Definition of Done

Lista común (§2) y Server Actions (§3.2). «Cumple» con su evidencia salvo donde se indica.

- **Condición de inicio (§1):** cumple. Sin dependencias sin fusionar: T2-11 no depende de otra tarea abierta; main integrado el 22/12 (T3-06 y T3-07), con `verify` repetido después.
- **Criterios de aceptación de las tres fichas (§2):** cumple. CA-1 a CA-11 en §2 de este documento.
- **Sin trabajo de otra tarea (§2):** cumple con una desviación declarada: el ajuste de E2E y de la espera de Playwright que fuerza el proxy (DA-9, P9 y P10), explicado en §6.
- **Contratos (§2):** cumple. No cambia ningún contrato congelado; `docs/ARCHITECTURE.md` §7.1 regla 9 y tabla de módulos (versión `pendiente`, §7 de la especificación).
- **Calidad de código (§2):** cumple. typecheck, lint y formato en verde (gates); sin `any` ni `@ts-ignore`; sin `console.log`; sin dependencias nuevas (`package.json` intacto); identificadores en inglés y textos en español.
- **Pruebas (§2):** cumple. Títulos con su id (TP-10, TP-12, TP-17, TP-18); camino de error probado en cada módulo; ninguna prueba ajena desactivada, saltada o con aserciones borradas (los ajustes de TP-03 y TP-20 de §6 mantienen las cuatro cabeceras y añaden un 404 sin proxy); sin modelo real ni secretos reales (valores `sb_*_test123`; REV-04 en verde).
- **Seguridad y datos (§2):** cumple. Sin secretos en el repositorio (REV-04, gate db); entradas de `signIn` validadas con Zod; sin logs; mensaje de error único y genérico.
- **PR y revisión (§2):** pendiente de `completion`: PR con la plantilla y CI. Revisión por dos agentes distintos de quien implementó (§4 y §5).
- **README (§2):** no aplica. No cambian el arranque, los scripts ni las variables; el E2E local ya exigía las variables de Supabase.
- **Server Actions (§3.2):** cumple. La sesión se comprueba antes que Zod y el resto en las guardas `requireUser` y `requireAdmin` (CA-2 a CA-4); `signIn` y `signOut` son las únicas acciones de acceso y no necesitan sesión previa; usan el cliente de usuario y la clave secreta no se crea en ninguna guarda. La traducción de errores con el catálogo de T3-01 y `revalidatePath` no aplican: no leen ni escriben datos de tickets.

## 4. Revisión de código

Revisor: subagente `code-reviewer` (contexto limpio), dos pasadas.

Primera pasada (sobre `318a774`): «cambios necesarios». Un bloqueante y cuatro importantes:

- **B1** (E2E de otras tareas: TP-03 y TP-20 pierden cobertura al redirigir el proxy a `/login`, y DA-9 la había aplicado quien implementaba). Resuelto en parte: P10 recupera la comprobación de las cuatro cabeceras en un 404 servido fuera del proxy (`/ruta-que-no-existe.txt`). Sigue abierto, y acotado, que TP-20 no comprueba HTML hasta que exista `/login`; DA-9 queda para la decisión de Dani y el PR la cita como desviación.
- **I1** (prueba débil del `setAll` que lanza), **I2** (el proxy no exigía `role` `authenticated`, con RED en `proxy.test.ts`), **I3** (`GuardRole` duplicaba `UserRole`): corregidos en P10. **I4** (pruebas añadidas entre RED y GREEN): explicado en la bitácora; se escribieron al mutar el código para cerrar mutantes y se vieron fallar.
- Menores: M1 (`FORBIDDEN` único y congelado) y M2 (`z.email()`) aplicados; M3 recogido en DA-10; M4 y M5 no se aplican.

Segunda pasada (sobre `b99c22d`): sin hallazgos nuevos. Condición del revisor: el PR cita DA-9 como desviación y T6-01 o T2-14 restituyen la comprobación de HTML de TP-20.

Veredicto: aprobado

## 5. Revisión de seguridad

Revisor: subagente `security-reviewer` (contexto limpio), sobre `b70d317`. Intentó romper cada garantía con un caso concreto (identidad por `getSession`, rol desde `user_metadata`, token `anon`, clave secreta antes de `requireAdmin`, enumeración de usuarios en `signIn`, redirección abierta, variantes de `/login`, cookies y cabeceras de la redirección, `signOut`, logs y secretos) y no encontró bloqueantes ni escalada de privilegios ni fuga de secretos.

- **S1** (medio): el `matcher` excluye cualquier ruta con extensión, así que solo las guardas protegen una ruta como `/board/x.json`; no existe ninguna hoy. Recogido en DA-10 con la regla para T3-10, T5-xx y T6-xx.
- **S2** (medio, no requisito): `user-client` carga toda la configuración con `getConfig()`; sin fuga, es un riesgo de disponibilidad. Anotado como mejora fuera de alcance.
- **S3 y S4** (bajos): rate limit de Auth y comportamiento del `Host` en Vercel, no verificables en el repositorio; verificaciones manuales para el despliegue (VER). **S5** y **S6**: sin acción.

Después de esa revisión, P10 solo endureció el código revisado (el proxy exige `role` `authenticated`, `forbidden` pasa a ser único y congelado); lo revisó el `code-reviewer` en la segunda pasada y el `verify` final está en verde sobre `b99c22d`.

Veredicto: aprobado

## 6. Ficheros fuera del alcance del plan

Ninguno tras P9 y P10: el plan lista cada fichero tocado. Los que pertenecen a otras tareas se cambian por la desviación DA-9 (el proxy redirige a `/login`, que aún no existe):

- `playwright.config.ts` y `tests/unit/playwright-config.test.ts` (T1-04): la espera del servidor pasa a `/favicon.ico`.
- `tests/e2e/test-infra.spec.ts` (TP-20, T1-04) y `tests/e2e/security-headers.spec.ts` (TP-03, T1-07): esperan 307 a `/login`; TP-03 mantiene las cuatro cabeceras también en las redirecciones y gana un 404 sin proxy; TP-20 pierde la comprobación de HTML hasta T6-01.
