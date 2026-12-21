# Discovery · T1-03 · Lint, formato y reglas de arquitectura

> Fase 1. Qué se quiere cambiar, por qué y qué problema resuelve. Todavía sin solución.

## Qué se quiere cambiar

Que las violaciones más probables de la arquitectura y de la seguridad fallen en el lint en lugar de llegar a una revisión, y que el formato del código sea comprobable con un comando.

## Por qué

- ARCHITECTURE §4: `domain/`, `server/tickets/` y `server/classifier/` no importan nada de Next; AI_SPECIFICATION §1: ninguna otra parte de la aplicación importa AI SDK.
- SECURITY_SPEC §6 y SEC-11 (crítico): el cuerpo del correo se muestra como texto, nunca como HTML. SEC-06 (crítico) y ARCHITECTURE §6: la identidad se verifica con `getClaims`, nunca con `getSession`.
- DEFINITION_OF_DONE §2.2 pide «lint y formato en verde, incluidas las reglas de arquitectura de T1-03». MVP_SCOPE §3 mantiene T1-03 como **H** porque, con varias sesiones en paralelo, es la única guarda automática de las fronteras de ARCHITECTURE §4.

## Problema que resuelve

Hoy `npm run lint` solo trae las reglas de la plantilla de Next: nada impide que una sesión importe `next/*` en el dominio, `ai` en un servicio o `dangerouslySetInnerHTML` en una pantalla, y los tres carriles trabajan a la vez sin otra red que la revisión. Tampoco existe `npm run format:check`, así que el gate `format` de `verify` figura «no disponible» y 17 ficheros de código y pruebas de los carriles L1 y L2 ya no están formateados.

## Origen

Ficha T1-03 de TASK_BREAKDOWN: «Configurar ESLint y Prettier con reglas que conviertan en error de lint las violaciones de arquitectura y seguridad más probables.» Cubre RNF-01, SEC-06 y SEC-11; prueba TP-01. Es la quinta tarea del carril L3 (MVP_SCOPE §6.3). Depende de T1-02, fusionada. Las dependencias (`eslint`, `eslint-config-next`, `prettier`) ya están instaladas desde la base inicial (REVISION_ARRANQUE BI-03), así que no hace falta un cambio `deps`.

## Fuera de alcance

- Ejecutar lint y formato en CI: el único workflow es `harness.yml` y tocar `.github/workflows/` exige un cambio `harness`. Se propone como trabajo nuevo en el cierre.
- Reglas de seguridad que dependen de tipos o de flujo (por ejemplo, que cada Server Action compruebe el rol): las cubren las pruebas AT/TP de T3-10 a T3-12 y la revisión de seguridad.
- Reglas de estilo propias: se mantienen las de `eslint-config-next` y los valores por defecto de Prettier.
- Hacer cumplir las fronteras fuera de `src/`: `scripts/` y `tests/` quedan libres (ver DA-3 de la especificación).

## Preguntas abiertas

| # | Pregunta | Dónde se buscó | Qué pasa con ella |
| --- | --- | --- | --- |
| 1 | ¿Se reformatan los ficheros de otros carriles que hoy no pasan Prettier? | `npx prettier --check .` (39 ficheros fallan) | DA-1 de la especificación |
| 2 | ¿Qué ficheros de documentación y del harness quedan fuera de Prettier? | CLAUDE.md «Prohibido», `.prettierignore` actual | DA-2 de la especificación |
| 3 | ¿Dónde se aplican las reglas de importación: solo `src/` o también `scripts/`? | ARCHITECTURE §4, AI_SPECIFICATION §1 | DA-3 de la especificación |
| 4 | ¿Se cubren los imports dinámicos y `require`? | ESLint `no-restricted-imports` solo ve imports estáticos | DA-4 de la especificación |
