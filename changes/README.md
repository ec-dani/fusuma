# changes/: registro de cambios

Cada cambio del repositorio tiene aquí su carpeta con todo su estado: por qué se hace, qué se aprobó, cómo se implementó y cómo se verificó. Es lo que permite que cualquier persona o sesión de Claude Code continúe el trabajo sin depender de una conversación. El proceso está en [DEV_FLOW](../docs/process/DEV_FLOW.md) y las reglas mecánicas en [HARNESS_SPEC](../docs/HARNESS_SPEC.md).

## Estructura

```text
changes/
├── INDEX.md                     Estado de todos los cambios (generado; no editar)
└── T3-04-assign-confirm/        Un cambio: <id>-<slug>
    ├── state.md                 Fase, tareas, historial y bitácora (solo CLI)
    ├── 01-discovery.md          Qué, por qué y qué problema resuelve
    ├── 02-impact.md             Requisitos, arquitectura, datos, seguridad, IA, funcionalidades, dependencias
    ├── 03-spec.md               Requisitos, criterios de aceptación y decisiones de diseño
    ├── 04-plan.md               Tareas P1…Pn con pruebas, comando, TDD y DoD
    ├── 05-approval.md           Decisión de Dani ligada a los hashes (solo canales humanos)
    ├── 06-tdd-log.md            Registro RED → GREEN → REFACTOR (solo CLI)
    ├── 07-verification.md       Gates, criterios, DoD y revisiones
    └── 08-completion.md         Documentación, trazabilidad y PR
```

## Convenciones

| Elemento | Regla |
| --- | --- |
| Id | Tarea del backlog `T<fase>-<nn>`; cambio no planificado `CHG-<nnn>` |
| Carpeta | `<id>-<slug>`, slug en inglés y kebab-case |
| Rama | `<id en minúsculas>-<slug>`, una por cambio |
| Plantillas | `.claude/skills/dev-flow/templates/` |
| Quién escribe | Claude, los artefactos 01 a 04, 07 y 08, cada uno en su fase; el CLI, `state.md`, `06-tdd-log.md`, `INDEX.md` y el bloque de gates; los canales de Dani, `05-approval.md` |

Las carpetas no se borran al cerrar un cambio: son el historial del proyecto. Un cambio cancelado conserva su carpeta con la fase `cancelled` y el motivo.
