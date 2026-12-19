---
paths:
  - "tests/**"
  - "**/*.test.ts"
  - "**/*.spec.ts"
---

# Pruebas

Aplica la skill `tdd-workflow`.

- El título de cada prueba empieza por su id (`AT-15 …`, `TP-04 …`).
- La prueba se escribe y se ve fallar (`tdd red`) antes del código que la satisface.
- Deterministas: sin reloj real, red, orden implícito ni `sleep`. Datos con la factoría de T2-08.
- Prohibido `.only`, `.skip`, `.todo`, `xit`, `test.fixme`, relajar aserciones o tocar pruebas de otra tarea para que pase la tuya (HC-13).
- Nunca el modelo real ni secretos reales en pruebas que corren en CI.
