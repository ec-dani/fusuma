---
paths:
  - "changes/**"
  - "docs/**"
---

# Registro de cambios y especificaciones

Aplica las skills `dev-flow` y `sdd-workflow`.

- `state.md`, `05-approval.md`, `06-tdd-log.md`, `changes/INDEX.md` y el bloque `harness:gates` de `07-verification.md` solo los escribe el CLI del harness. `05-approval.md` lo escriben solo los canales de Dani.
- Antes de la aprobación solo se confirman ficheros de `changes/<id>-<slug>/`, `changes/INDEX.md` y los `docs/` de la §7. Tras `APRUEBO`, el primer commit es la aprobación sola.
- Solo editas la carpeta del cambio de la rama actual, y cada artefacto en su fase (HARNESS_SPEC §11).
- `03-spec.md` y `04-plan.md` no se editan mientras la aprobación está pendiente (`awaiting-approval`). Después se pueden ajustar sin reabrir mientras no cambien los criterios de aceptación; si cambian, `reopen --to specification`.
- Un documento de `docs/` que cambias aparece en la §7 de la especificación (HC-16). Solo los cambios `docs` y `harness` suben su versión en la línea `Estado`; los demás ponen `pendiente` en «Versión nueva» y la sube la consolidación.
- Los ids no se reutilizan ni se renumeran; las dudas van como `DA-<n>` con propuesta.
