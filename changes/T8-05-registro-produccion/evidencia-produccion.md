# Evidencia de producción · T8-05 (T1-08, T8-02, T8-03, T8-05, T8-06 y T8-07)

Fecha de las operaciones: 23/12/2026. Todo lo hizo Dani a mano desde su máquina y sus paneles (DP-16); el agente no se conectó a producción y recoge aquí lo que Dani pegó en el hilo del proyecto. Sin claves, ref de la base, contraseñas ni correos reales: los usuarios demo se nombran por su función. Las salidas van tal como llegaron, con los recortes que ya traían.

## 1. T1-08 · Proyecto de Vercel (declarado por Dani)

Es lo que Dani contestó en el hilo; el agente no lo ha comprobado en el panel.

| Criterio de la ficha | Dato |
| --- | --- |
| Proyecto Vercel conectado al repositorio; región sin fijar hasta T8-04 | Conectado: Vercel despliega solo cada fusión en `main`. La región `fra1` se fijó después en T8-04 (`vercel.json`). |
| Despliegue del esqueleto en verde sin ninguna variable de entorno | Dani: «verde, sin ninguna variable». |
| Vistas previas sin secretos (DP-07, VER-01) | Dani: las variables secretas están solo en Production, así que Preview no las tiene. |

## 2. T8-02 · Cierre

El resto de T8-02 (diez migraciones aplicadas, `migration list --remote` igual que en local y TP-04 en solo lectura) está en `changes/T8-01-supabase-produccion-y-migraciones/evidencia-produccion.md`. Aquí se cierran los dos puntos que quedaban.

**VER-08 · registro público rechazado.** Llamada `POST /auth/v1/signup` contra producción con la clave publicable y un correo inventado de usar y tirar. El primer intento devolvió `401` y `Invalid API key`, porque la variable de la clave tenía el texto del propio comando y no la clave; no cuenta. Repetido con la clave publicable bien cargada:

```
422
{"code":422,"error_code":"signup_disabled","msg":"Signups not allowed for this instance"}
```

**Nada creado desde el panel.** Pregunta: «¿todo lo de producción lo creaste con `supabase db push` y el seed, sin crear ni cambiar tablas, funciones o políticas desde el panel?» Respuesta de Dani: «Si». Las consultas de solo lectura del editor SQL no cuentan.

## 3. T8-03 · Seed de producción

- `npm run seed` con las variables de producción solo en la sesión de PowerShell (sin fichero). El primer intento falló con `Password should be at least 6 characters` porque la contraseña demo era demasiado corta (Auth exige al menos 6); con una válida terminó con `Seed completado.`
- Comprobación en el editor SQL (solo lectura), categorías y responsables:

| Categoría | Responsable | Rol |
| --- | --- | --- |
| `reservas` | Lucía Ferrer | `owner` |
| `facturacion` | Marc Oliver | `owner` |
| `incidencias` | Irene Salas | `owner` |
| `acceso` | Dani Pons | `owner` |

- Perfiles: `count(*)` = 5.
- Los cinco usuarios inician sesión: comprobado en T8-05 (primera entrada) y en T8-07, paso 3.

## 4. T8-05 · Despliegue de producción

- Vercel despliega `main`. La URL pública carga el login sin error de configuración y los cinco usuarios entran (aún sin tickets).
- **TP-03 contra la URL pública**, con `E2E_BASE_URL` y `tests/e2e/security-headers.spec.ts`, sin variables de Supabase en la terminal:

```
Running 4 tests using 1 worker

  ✓  1 …3:3 > TP-03 CA-2 la página principal (redirige a /login) lleva las cuatro cabeceras de seguridad (451ms)
  ✓  2 … > TP-03 CA-2 una ruta que no existe (redirige a /login) lleva las cuatro cabeceras de seguridad (243ms)
  ✓  3 …ty-headers.spec.ts:33:3 > TP-03 CA-2 un fichero estático lleva las cuatro cabeceras de seguridad (161ms)
  ✓  4 …pec.ts:33:3 > TP-03 CA-2 un 404 que no pasa por el proxy lleva las cuatro cabeceras de seguridad (349ms)

  4 passed (5.3s)
```

- **Incidente: primera alta manual sin clasificar.** El ticket de prueba se creó pero quedó «Sin clasificar», con categoría vacía, el botón «Reintentar clasificación» y solo el evento «Creado». La traza de los logs de Vercel (Production) decía:

```
{"event":"classifier.call","modelId":"openai/gpt-5-mini","promptVersion":"clasificador-v1","attempt":1,"latencyMs":649,"inputTokens":null,"outputTokens":null,"result":"error","errorCode":"config_error"}
```

El modelo era `openai/gpt-5-mini`, no `openai/gpt-5.4-nano`: `CLASSIFIER_MODEL` de Production tenía un valor antiguo. Dani lo corrigió a `openai/gpt-5.4-nano` y redesplegó (un cambio de variable no se aplica a despliegues ya hechos).

- **Primera clasificación real por OIDC**, sin `AI_GATEWAY_API_KEY` en Vercel, con un alta manual nueva: categoría «Acceso y soporte técnico», origen «Modelo», confianza 0,98, estado «Nuevo», responsable Dani Pons y evento «Clasificado» por el sistema. Queda confirmado que el OIDC funciona sin clave guardada; no hace falta tocar DEPLOYMENT_PLAN §2 ni AI_SPECIFICATION §2.1.
- Observación (trabajo nuevo, fuera de alcance): la traza `classifier.call` no incluye el código HTTP del Gateway; habría ahorrado un paso en el incidente.

## 5. T8-06 · Importación de los 50 correos y volcado

- **Antes:** consulta de solo lectura en el panel: dos filas `manual_entry` clasificadas y ninguna `email`.
- **Comprobación previa a lanzar** (variables solo de sesión, imprimiendo `True` o `False`, nunca valores): `url_produccion`, `publicable`, `secreta`, `gateway`, `modo`, `modelo` y `ritmo`, las siete en `True`. Valores: `CLASSIFIER_MODE=live`, `CLASSIFIER_MODEL=openai/gpt-5.4-nano`, `CLASSIFIER_RATE_PER_MINUTE=4`.
- **`npm run import:emails` contra producción**, informe literal:

```
Correos leídos: 50
Tickets creados: 50
Ya existían: 0
Clasificados: 50
Fallidos: 0
Ya clasificados: 0
Sin guardar: 0
Sin intentar: 0
Corte: ninguno
Duración: 737526 ms
```

Son 12 minutos y 18 segundos, por el ritmo de 4 peticiones por minuto del plan gratuito del Gateway.

- **Después** (panel, solo lectura):

| Consulta | Resultado |
| --- | --- |
| Tickets por origen y estado | `email` clasificados 50; `manual_entry` clasificados 2 |
| Modelo y versión del prompt de los de correo | `openai/gpt-5.4-nano` · `clasificador-v1` · 50 |
| Correos distintos (`external_id`) | 50 (los 50 de correo, con la restricción de unicidad por origen e id externo) |
| Reparto de los de correo por categoría | `acceso` 11, `facturacion` 12, `incidencias` 12, `reservas` 15, los 50 con responsable |

- **VER-06 · volcado de datos.** `supabase db dump --data-only --remote`, guardado fuera del repositorio. El primer intento, sin contraseña, falló con `EAUTHQUERY` (secreto no válido) al conectar por el pooler; con la contraseña de la base (`-p`) terminó con el mensaje `Dumped schema to …`. Comprobación del fichero: 81816 bytes y contiene `INSERT INTO "public"."tickets"`.
- **REV-02 · logs sin contenido de correos.** La salida del script solo tiene recuentos y las líneas `classifier.call`, sin asunto ni cuerpo. Dani revisó los logs de Vercel (Production) y respondió «todo limpio correcto».
- Producción queda con **52 tickets**: los 50 de correo y los 2 manuales de prueba. La aplicación no puede borrar tickets.

## 6. T8-07 · Pruebas de humo hechas a mano (AT-40)

**AT-40 se ejecutó a mano.** No existe una prueba automática de AT-40: en `tests/smoke/` solo está `TP-20` y ninguna tarea escribe el resto. Automatizarla queda como mejora posterior a la entrega. Los pasos siguen los criterios de AT-40 y de la ficha de T8-07.

1. **URL pública carga (`TP-20`).** El primer intento puso por error la URL de Supabase en `SMOKE_BASE_URL` y respondió 404; no cuenta. Con la URL pública de Vercel:

```
  ✓  1 [smoke] > tests\smoke\test-infra.spec.ts:3:1 > TP-20 la URL de SMOKE_BASE_URL responde con HTML (1.8s)

  1 passed (2.9s)
```

2. **Tickets sin clasificar.** Consulta de solo lectura (total y sin clasificar): 52 y 0.
3. **Los cinco usuarios entran y cada responsable ve solo los suyos.** Esperado: administrador 52, Lucía 15, Marc 12, Irene 12 y Dani 12 (11 de acceso más su ticket manual). Dani respondió «los números concuerdan»; no pegó los cinco números, así que consta su confirmación y no los valores.
4. **Un movimiento persiste y se deshace.** Con el ticket manual «No puedo acceder a mi cuenta» (no uno del pool), como responsable de acceso: «Nuevo» a «En curso», recarga, sigue en «En curso», y de vuelta a «Nuevo». Dani: «paso 4 sale como se esperaba». El historial de ese ticket guarda dos eventos de cambio de estado, que son inmutables.
5. **Cabeceras de seguridad:** TP-03 de §4.

## 7. Desviaciones

| Criterio | Qué pasó | Cómo queda |
| --- | --- | --- |
| Importación en menos de 120 s (RNF-10, T8-06, AT-40) | 12 min 18 s con 4 peticiones por minuto | Desviación aceptada con DA-4 de CHG-013: se anota la duración y no bloquea. RNF-10 no cambia y no se afirma que se cumpla: con este modelo no se ha medido sin ritmo. |
| AT-40, «50 tickets» | 52, por los dos manuales de prueba | Anotado; se dejan en producción. |
| AT-40 automática | Hecha a mano | Mejora posterior a la entrega. |
| T8-03, variables de producción en un fichero local que se borra | Se cargaron solo en la sesión de PowerShell, sin fichero | Cumple el fin del criterio con menos riesgo: no hubo fichero que borrar. |
| T8-06, el destino impreso es el de producción | La línea `Destino:` no se pegó | Comprobado de forma indirecta: la comprobación previa dio `url_produccion` en `True` y los datos aparecieron en producción. |
| T8-05, «CI en verde» | No se recogió ningún dato de CI en esta evidencia | Las fusiones a `main` exigen la CI en verde (DP-08); consta aquí solo que Vercel despliega `main`. |

## 8. Datos que no se conservan

- Las salidas literales de la primera ejecución de `supabase db push` de las nueve primeras migraciones no se conservan; consta en `changes/T8-01-supabase-produccion-y-migraciones/evidencia-produccion.md`.
- La línea `Destino:` que imprime `npm run import:emails` antes de escribir no se pegó; consta que la comprobación previa dio `url_produccion` en `True` y que los datos aparecieron en producción.
- Los cinco recuentos de tickets por usuario (§6, paso 3) constan solo como confirmación de Dani.
- No se guardaron capturas: la evidencia es el texto de este fichero.
