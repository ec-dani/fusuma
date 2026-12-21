# Impact analysis · T1-03 · Lint, formato y reglas de arquitectura

> Fase 2. Qué toca el cambio, con ids y secciones concretas. Cada dimensión se responde o se marca «No aplica: <motivo>».

## Requisitos

- **RNF-01** (TypeScript `strict`, lint y formato): se refuerza; el lint pasa a incluir las reglas de arquitectura y se añade la comprobación de formato.
- **SEC-06** y **SEC-11**, ambos críticos: se añade una guarda automática (`auth.getSession` y `dangerouslySetInnerHTML` fallan el lint). No sustituye a AT-33 ni AT-37.
- Sin cambios en RF, RN ni INV.

## Arquitectura

- Aplica ARCHITECTURE §4 (los módulos de `domain/`, `server/tickets/` y `server/classifier/` no importan Next) y AI_SPECIFICATION §1 (solo el clasificador importa AI SDK).
- Importa `server-only` también queda prohibido en esas tres carpetas (ARCHITECTURE §4, IR-05: debe poder usarse desde scripts).
- No cambia carpetas ni contratos. La configuración usa solo reglas nativas de ESLint (`no-restricted-imports`, `no-restricted-syntax`) y `react/no-danger`. El plugin `react` ya está registrado por `eslint-config-next`, pero esa regla no está activa (solo lo está `react/no-danger-with-children`), así que hay que activarla de forma explícita. Un plugin de fronteras (`eslint-plugin-boundaries`) sería una dependencia nueva fuera de un cambio `deps` (DP-15).
- Efecto práctico: ESLint solo permite una configuración por regla y fichero, así que las restricciones se declaran en tres bloques disjuntos de rutas, con las rutas excluidas explícitas.

## Modelo de datos

No aplica: no toca tablas, funciones, RLS ni migraciones.

## Seguridad

- Controles: SEC-06 y SEC-11 (críticos, SECURITY_SPEC §10). No entra la clave secreta, ni una entrada externa, ni una superficie nueva: es configuración de herramientas de desarrollo.
- Revisión de seguridad: **obligatoria** (`security_review: required` en `state.md`, porque el cambio cubre SEC-06 y SEC-11 críticos; además P3 reformatea `src/server/classifier/**`). El revisor comprueba que las muestras de SEC-06 y SEC-11 sean exhaustivas y que los selectores no dejen huecos evidentes.
- Límite que se documenta: el lint se puede desactivar con un comentario (`eslint-disable`); por eso HC-13 a HC-18 y la revisión de código siguen existiendo (HARNESS_SPEC, nota tras HC-18).

## Clasificador IA

No aplica al comportamiento. Toca `src/server/classifier/` solo como carpeta a la que se aplica una regla: el clasificador sí puede importar `ai` y `@ai-sdk/*`, y no puede importar Next ni `server-only`. Ni el contrato C-06 ni el prompt cambian.

## Funcionalidades afectadas

Ninguna pantalla ni comando. Pruebas existentes: ninguna debe romperse. El formato se aplica de forma mecánica a ficheros ya fusionados (DA-1); las pruebas de L1 y L2 deben seguir pasando tal cual.

## Dependencias y contratos

- T1-02 fusionada. `eslint` 10.17.0, `eslint-config-next` 16.5.3 y `prettier` 3.10.3 instalados.
- Sin contratos C-xx usados ni cambiados.
- Choques posibles (IMPLEMENTATION_PLAN §6.4): `package.json` (`scripts`), una línea por tarea; si choca al rebasar, se conservan las dos. Reformatear 18 ficheros de L1 y L2 puede chocar con sus ramas abiertas (DA-1).

## Riesgos

- **Falsos positivos o ramas sin cubrir en el lint** (nuevo): el test de TP-01 prueba cada regla en su ruta prohibida y en una ruta permitida; los imports dinámicos tienen su propia muestra.
- **Reformateo que choca con L1 o L2** (nuevo): mecánico y en un único commit; ver DA-1.
- **Reglas desactivadas con un comentario** (nuevo): se acepta; lo cubren HC-13 y la revisión.
- R-14 (cambios de API en Next 16): no aplica; no se escribe código de Next.

## Skills aplicadas

`sdd-workflow` (ids y trazabilidad: TP-01 ya existe en TEST_PLAN y la matriz recoge T1-03 en RNF-01, SEC-06 y SEC-11, así que no hay filas nuevas), `coding-standards` (límites de arquitectura) y `tdd-workflow` (cómo probar una regla de lint con datos de muestra). `supabase-security` y `ai-classification` no aplican.
