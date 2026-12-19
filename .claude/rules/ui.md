---
paths:
  - "src/app/**"
  - "src/components/**"
---

# Interfaz

Aplica la skill `coding-standards` (`nextjs-react.md`).

- Server Components por defecto; `'use client'` solo donde hace falta, lo más abajo posible.
- Lecturas con el cliente de usuario y las consultas de T3-09; nunca el cliente de sistema.
- Textos en español, fechas en Europe/Madrid (RNF-12); etiquetas desde `src/domain/`.
- Accesible: semántica, etiquetas, teclado, foco visible, contraste; sin infracciones serias de axe (RNF-11, TP-08).
- Prohibido `dangerouslySetInnerHTML`; el cuerpo del correo se muestra como texto (SEC-11).
- Estados de carga, vacío y error; un botón se deshabilita solo mientras su propia petición está en curso.
- Cada pantalla entrega su AT de nivel E2E.
