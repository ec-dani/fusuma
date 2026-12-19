---
paths:
  - "src/domain/**"
  - "src/server/tickets/**"
---

# Dominio y servicios

Aplica la skill `coding-standards`.

- Sin imports de `next/*` ni `server-only` (ARCHITECTURE §4): estos módulos los usan también los scripts.
- `src/domain/` es puro: tipos, enumerados, etiquetas, reglas y catálogo de errores (C-04). Nada de E/S.
- Los servicios reciben sus dependencias (cliente de Supabase, clasificador, reloj, logger) inyectadas.
- Las reglas de negocio citan su id en un comentario solo cuando el porqué no es evidente (`// RN-04`, `// INV-08`).
- Los tipos de dominio son la única definición de categorías, estados y errores; no se repiten en otro sitio.
