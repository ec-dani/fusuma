---
paths:
  - ".claude/**"
  - "scripts/harness/**"
  - ".githooks/**"
  - ".github/**"
---

# Harness

- Estos ficheros solo se modifican en un cambio de tipo `harness` aprobado, en fase de implementación (HR-09). Fuera de eso, no los toques aunque te parezca una mejora: propónla como trabajo nuevo.
- `docs/HARNESS_SPEC.md` es la especificación. Si el código del harness y la especificación discrepan, manda la especificación.
- El harness se prueba con `node --test scripts/harness/`, con el id `HT-xx` en el título de cada prueba.
- Las guardas fallan en cerrado (HR-08) y explican cómo desbloquear.
- Nunca debilites una guarda para poder avanzar en otra tarea.
