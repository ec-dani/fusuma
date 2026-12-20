# Fusuma · Mesa de soporte con clasificación automática de tickets

Prueba técnica: una mesa de soporte que importa correos, los convierte en tickets y los clasifica con un modelo de lenguaje. Monolito Next.js 16 en Vercel, Supabase (Postgres, Auth y RLS) y Vercel AI SDK a través de Vercel AI Gateway.

> **Estado:** base inicial del repositorio. Hay especificaciones, el harness de desarrollo y el esqueleto de Next.js con las dependencias fijadas; todavía no hay funcionalidad. Las decisiones pendientes de esta base están en [REVISION_ARRANQUE.md](REVISION_ARRANQUE.md).

## Documentación

| Documento | Para qué |
| --- | --- |
| [PRODUCT_SPEC](docs/PRODUCT_SPEC.md) | Qué es el producto y qué se entrega |
| [FUNCTIONAL_REQUIREMENTS](docs/FUNCTIONAL_REQUIREMENTS.md) · [DOMAIN_MODEL](docs/DOMAIN_MODEL.md) | Requisitos y reglas del dominio |
| [ARCHITECTURE](docs/ARCHITECTURE.md) · [DATA_MODEL](docs/DATA_MODEL.md) · [AI_SPECIFICATION](docs/AI_SPECIFICATION.md) · [SECURITY_SPEC](docs/SECURITY_SPEC.md) | Diseño técnico |
| [ACCEPTANCE_TESTS](docs/ACCEPTANCE_TESTS.md) · [TEST_PLAN](docs/TEST_PLAN.md) | Cómo se comprueba |
| [IMPLEMENTATION_PLAN](docs/IMPLEMENTATION_PLAN.md) · [TASK_BREAKDOWN](docs/TASK_BREAKDOWN.md) · [TRACEABILITY_MATRIX](docs/TRACEABILITY_MATRIX.md) · [DEFINITION_OF_DONE](docs/DEFINITION_OF_DONE.md) · [DEPLOYMENT_PLAN](docs/DEPLOYMENT_PLAN.md) | Planificación |
| [DEV_FLOW](docs/process/DEV_FLOW.md) · [HARNESS_SPEC](docs/HARNESS_SPEC.md) | Cómo se implementa cada cambio y qué se comprueba automáticamente |
| [analisis/](analisis/00-resumen.md) | Análisis del enunciado: requisitos, ambigüedades, decisiones y riesgos |

## Cómo se trabaja

Cada cambio sigue las ocho fases de [DEV_FLOW](docs/process/DEV_FLOW.md): discovery, impacto, especificación, plan, aprobación explícita de Dani, implementación con TDD, verificación y cierre. El estado de cada cambio vive en `changes/` y lo gestiona el CLI del harness:

```bash
node scripts/harness/cli.ts status
```

Reglas para agentes: [CLAUDE.md](CLAUDE.md).

## Arranque local

Requisitos: Node 24 (`.nvmrc`) y npm.

```bash
npm ci
cp .env.example .env.local   # y rellena los valores
npm run dev
```

La aplicación valida su configuración al arrancar y no arranca si falta una variable obligatoria o tiene una forma inválida; el mensaje nombra cada variable, nunca su valor. Las variables, sus valores por defecto y las reglas están en [ARCHITECTURE §7](docs/ARCHITECTURE.md). En local:

- Las tres de Supabase salen de `supabase status` (claves `sb_publishable_…` y `sb_secret_…`).
- Con `CLASSIFIER_MODE=fake` no hace falta modelo ni clave. Con `live`, `CLASSIFIER_MODEL` (`creador/modelo`) y `AI_GATEWAY_API_KEY` o el token de `vercel env pull`.
- `DEMO_PASSWORD` solo la usa el seed.

`.env.local` no se versiona. Las pruebas E2E arrancan la app con `CLASSIFIER_MODE=fake` y toman el resto de `.env.local`.

Comprobaciones disponibles hoy:

| Comando | Qué hace |
| --- | --- |
| `npm run typecheck` | Tipos de la aplicación y del harness |
| `npm run lint` | ESLint |
| `npm run build` | Build de producción, sin variables de entorno |
| `npm run test:harness` | Pruebas del propio harness |
| `npm run test:unit` | Pruebas unitarias (Vitest, `tests/unit/`) |
| `npm run test:db` | Pruebas de base de datos (Vitest, `tests/db/`, en serie) |
| `npm run test:e2e` | Pruebas en navegador (Playwright, Chromium). Compila y arranca la app en `http://localhost:3000`, o usa `E2E_BASE_URL` si la app ya está arrancada |
| `npm run test:smoke` | Humo contra la URL de `SMOKE_BASE_URL` (obligatoria). No corre en CI |

Playwright necesita su navegador: `npx playwright install chromium` la primera vez. El título de cada prueba empieza por su id (`AT-15 …`, `TP-04 …`); la convención completa y cómo ejecutar una sola prueba están en [TEST_PLAN §2.1](docs/TEST_PLAN.md).

Supabase local y seed: pendiente (T2-01, T2-07).

## Credenciales demo

Pendiente (T2-07).

## Modelo elegido y motivo

Pendiente (T4-12).

## Diseño del prompt y del esquema

Pendiente (T4-03).

## Tratamiento de la baja confianza

Pendiente (T8-08).

## Decisiones ante ambigüedades

Pendiente (T8-08). Origen: [analisis/03-ambiguedades-y-supuestos.md](analisis/03-ambiguedades-y-supuestos.md) y [analisis/04-decisiones.md](analisis/04-decisiones.md).

## Uso de asistentes de IA

Pendiente (T8-08).

## Qué se dejó fuera

Pendiente (T8-08).

## Qué haría con más tiempo

Pendiente (T8-08).
