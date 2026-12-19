---
paths:
  - "src/server/classifier/**"
  - "scripts/eval-classifier.ts"
  - "tests/fixtures/classifier-cases.json"
  - "tests/fixtures/pool-expected.json"
---

# Clasificador LLM

Aplica la skill `ai-classification`.

- Entrada: solo asunto y cuerpo (RF-07). Salida validada con Zod. Sin efectos sobre la base de datos (C-06).
- `ai` y `@ai-sdk/*` solo se importan aquí. Sin `next/*` ni `server-only`.
- Cualquier cambio en el texto del prompt sube su versión. Cambiar prompt, esquema, modelo u opciones exige repetir AT-38 (y AT-39 tras T7-04) y anotarlo en el README.
- Ningún correo del pool en el prompt ni en ejemplos (TP-13). Nunca asunto, cuerpo ni respuesta del modelo en logs (SEC-13).
- Las pruebas usan el modelo simulado o el clasificador falso; el modelo real solo en `eval:classifier`, y solo cuando Dani lo pide.
