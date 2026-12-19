# SECURITY_SPEC: autenticación, autorización y protección de datos

| | |
| --- | --- |
| Estado | Borrador v1.3, 19/12/2026 (el proxy no redirige por rol, DP-05; índice de controles SEC-01 a SEC-19, DP-09) |
| Fuentes | Enunciado §4.6 y §5; `analisis/05-riesgos.md`; documentación citada al final |
| Documentos relacionados | [ARCHITECTURE](ARCHITECTURE.md) · [DATA_MODEL](DATA_MODEL.md) · [AI_SPECIFICATION](AI_SPECIFICATION.md) |

La autorización vive en la base de datos: RLS para leer y funciones con comprobación de rol para escribir. La interfaz y las Server Actions repiten las comprobaciones para dar buenos mensajes, pero ninguna seguridad depende de ellas. Los secretos nunca salen del servidor y el contenido de los correos se trata siempre como dato no confiable.

## 1. Modelo de amenazas

| Activo | Amenaza | Mitigación | Prueba |
| --- | --- | --- | --- |
| Tickets de otros responsables | Un responsable consulta la API de datos directamente con su JWT y la clave publicable | RLS en `tickets` y `ticket_events` | AT-31 |
| Integridad de tickets | Un usuario cambia estado o categoría saltándose las reglas | Sin `UPDATE` directo; funciones con comprobación de rol y precondiciones | AT-32 |
| Historial de auditoría | Alguien edita o borra eventos para ocultar un cambio | Sin privilegios de escritura; trigger que rechaza `UPDATE` y `DELETE` incluso con la clave secreta | AT-35 |
| Clave secreta de Supabase y clave del LLM | Filtración por el bundle del cliente, el repositorio o un despliegue de vista previa | Solo en servidor, `server-only`, `.gitignore`, escaneo de secretos, variables solo en Producción | AT-36 |
| Clasificación | Un correo manipula al LLM (inyección de prompt) | Ver [AI_SPECIFICATION](AI_SPECIFICATION.md) §6 | AT-11 |
| Navegador del usuario | Un correo con HTML o scripts se ejecuta al mostrarlo (XSS) | El cuerpo se pinta como texto; nunca `dangerouslySetInnerHTML` | AT-37 |
| Crédito del LLM | Alguien dispara llamadas masivas al modelo | Solo el administrador puede provocar llamadas; concurrencia limitada; límite de gasto en el proveedor | AT-04 |
| Acceso a la aplicación | Alta de cuentas no autorizadas | Registro público desactivado | AT-34 |

## 2. Autenticación

- **Proveedor:** Supabase Auth con email y contraseña. Solo existen los cinco usuarios del seed, creados con el email confirmado.
- **Registro público desactivado** en la configuración de Auth, en local (`supabase/config.toml`) y en producción.
- **Sesión:** cookies gestionadas por `@supabase/ssr`. `proxy.ts` refresca el token en cada petición.
- **Verificación en servidor:** todo código que decide permisos usa `supabase.auth.getClaims()`, que valida la firma del JWT. `getSession()` no se usa en servidor para decidir nada, porque lee la cookie sin validarla.
- **Cierre de sesión:** acción explícita que invalida la sesión y limpia las cookies.
- **Intentos de inicio de sesión:** se apoyan en los límites de peticiones que aplica Supabase Auth. Los mensajes de error no distinguen entre usuario inexistente y contraseña incorrecta.

## 3. Autorización

### 3.1 Roles

El rol (`admin` u `owner`) está en `profiles.role`. Nunca se lee de `user_metadata`, que el propio usuario puede modificar, ni de un parámetro que envíe el cliente.

### 3.2 Matriz de permisos

| Acción | Responsable | Administrador | Dónde se impone |
| --- | --- | --- | --- |
| Ver un ticket y su historial | Solo si es el responsable asignado | Todos | RLS en `tickets` y `ticket_events` |
| Ver tickets sin clasificar | No | Sí | RLS (no tienen responsable) |
| Mover de estado | Solo los suyos | Todos | `move_ticket` |
| Corregir categoría | No | Sí | `correct_ticket_category` |
| Asignar a mano un ticket sin clasificar | No | Sí | `assign_ticket_category` |
| Confirmar una clasificación | No | Sí | `confirm_ticket_classification` |
| Reintentar clasificación | No | Sí | Server Action con comprobación de rol; después, operación de sistema |
| Dar de alta un ticket | No | Sí | `create_manual_ticket` |
| Importar el pool | No | Sí | Server Action con comprobación de rol; después, operación de sistema |
| Ver resumen y aciertos | Solo lo suyo, por RLS | Todo | Vistas con `security_invoker` |

### 3.3 Capas

| Capa | Qué comprueba | ¿Es barrera de seguridad? |
| --- | --- | --- |
| Interfaz | Oculta las acciones que el rol no puede hacer | No, solo usabilidad |
| `proxy.ts` | Refresca la sesión y redirige a `/login` sin sesión. La pantalla del rol la deciden la acción de inicio de sesión y la página `/` (DP-05) | No, solo navegación |
| Server Action | Sesión válida (`getClaims`), rol desde `profiles`, entrada con Zod | Sí para las operaciones de sistema (importar, reintentar), que usan la clave secreta |
| Base de datos | RLS, funciones con `auth.uid()` y rol, `CHECK`, triggers | Sí, la barrera principal |

**Operaciones con la clave secreta.** Importar, aplicar una clasificación y registrar un fallo se ejecutan con la clave secreta, que salta RLS. Por eso las Server Actions que las disparan comprueban antes, en servidor, que el usuario es administrador; y las funciones de sistema solo son ejecutables por `service_role`.

### 3.4 Reglas para las funciones de base de datos

- `SECURITY DEFINER` con `SET search_path = ''` y nombres totalmente cualificados, para evitar el secuestro por `search_path`.
- El actor es siempre `auth.uid()`; ninguna función acepta un id de usuario como actor.
- Si el ticket no existe o el usuario no tiene permiso, el error es el mismo (`ticket_not_found`), para no revelar qué tickets existen.
- Las funciones auxiliares viven en el esquema `private`, que la API de datos no expone.
- `EXECUTE` revocado de `public` y concedido solo al rol que corresponde.

## 4. Secretos

| Variable | Clasificación | Dónde puede estar |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Pública | Navegador y servidor |
| `SUPABASE_SECRET_KEY` | **Secreta**; salta RLS | Solo servidor y scripts |
| `AI_GATEWAY_API_KEY` | **Secreta**; genera coste | Solo en local y en los scripts. En Vercel no se guarda: se usa OIDC |
| `DEMO_PASSWORD` | Sensible; se publica en el README por requisito del enunciado | Solo el seed |

Reglas:

1. Ninguna variable secreta lleva el prefijo `NEXT_PUBLIC_`.
2. Los módulos que leen secretos importan `server-only`, de modo que importarlos desde un componente de cliente rompe el build.
3. `.env*` en `.gitignore` desde el primer commit; en el repositorio solo `.env.example`, con nombres y sin valores.
4. En Vercel, las variables secretas solo en el entorno Production. Los despliegues de vista previa no reciben secretos de producción.
5. Escaneo de secretos y protección de push activados en GitHub.
6. Vigilar el consumo de AI Gateway en el panel de Vercel y fijar un límite de gasto si la cuenta lo permite.
7. **Si se filtra una clave:** se rota en Supabase o en Vercel (clave de AI Gateway), se actualiza en Vercel, se redespliega y se anota el incidente. Borrar el commit no basta.

Se usan las claves nuevas de Supabase (`sb_publishable_…` y `sb_secret_…`), que Supabase recomienda frente a las heredadas `anon` y `service_role`. Además, la clave secreta no funciona desde un navegador.

## 5. Protección de datos

| Dato | Ejemplo | Tratamiento |
| --- | --- | --- |
| Remitentes | Nombre y email del personal de la agencia | Se guardan y se muestran a quien puede ver el ticket. No se envían al LLM. |
| Contenido del correo | Nombres de viajeros, localizadores, importes | Se guarda inmutable. Solo asunto y cuerpo se envían al LLM. Nunca se escribe en logs. |
| Usuarios | Nombre, email y rol | Solo los cinco usuarios demo. |

En la prueba todos los datos son ficticios. Para un uso real, el README lo dejará anotado como pendiente: acuerdo de tratamiento de datos con el proveedor del LLM, región de procesamiento, política de retención de tickets y minimización adicional del texto enviado.

- **En tránsito:** HTTPS en Vercel, Supabase, Vercel AI Gateway y el proveedor del modelo.
- **En reposo:** el cifrado del proveedor de base de datos.
- **Logs:** identificadores y metadatos, nunca contenido de correos ni respuestas del modelo.

## 6. Entrada y salida

- **Entrada:** toda Server Action valida con Zod (tipos, longitudes, formato de email) y la base de datos repite las restricciones con `CHECK`.
- **Salida:** React escapa el texto. El cuerpo del correo se muestra como texto con los saltos de línea preservados, sin convertir enlaces ni interpretar HTML o markdown.
- **Mensajes de error:** genéricos para el usuario; el detalle va al log del servidor.

## 7. Protección de la aplicación web

- **CSRF:** las Server Actions solo aceptan POST y Next.js comprueba que el origen coincide con el host. Las cookies de sesión son `SameSite=Lax`.
- **Cabeceras:** `Content-Security-Policy: frame-ancestors 'none'`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin` y una `Permissions-Policy` restrictiva. Una CSP completa con nonces queda para «con más tiempo».
- **Dependencias:** `package-lock.json` versionado, `npm audit` en CI y Dependabot activado.

## 8. Auditoría

- Cada cambio de clasificación, categoría, responsable y estado genera un evento en la misma transacción (INV-08).
- El actor lo fija la base de datos con `auth.uid()`; las operaciones de sistema quedan con actor nulo.
- Los eventos no se pueden modificar ni borrar.

## 9. Riesgos aceptados

| Riesgo | Por qué se acepta |
| --- | --- |
| Credenciales demo publicadas en el README | Lo exige el enunciado; los datos son ficticios. |
| Sin MFA | Fuera del alcance de una demo. |
| CSP sin nonces | Coste alto en Next.js frente a un riesgo bajo: no se renderiza HTML del usuario. |
| Sin límite de peticiones propio en las acciones del administrador | Solo hay un administrador y la concurrencia del LLM está limitada. |

## 10. Índice de controles

Identificadores para trazar cada control a sus tareas y pruebas (DP-09). Las pruebas y tareas de cada uno están en [TEST_PLAN](TEST_PLAN.md) §4. **Crítico** significa que un fallo expone datos de otro usuario o un secreto, compromete la integridad de los tickets o rompe un requisito explícito del enunciado.

| Id | Control | Sección | Criticidad |
| --- | --- | --- | --- |
| SEC-01 | Aislamiento de lectura entre responsables con RLS | §1, §3.2 · [DATA_MODEL](DATA_MODEL.md) §6 | Crítico |
| SEC-02 | Escritura solo mediante funciones con rol y precondiciones; sin escritura directa en tablas | §1, §3.2 · AD-04 | Crítico |
| SEC-03 | Funciones endurecidas: `SECURITY DEFINER`, `search_path` vacío, actor `auth.uid()`, error uniforme, `EXECUTE` mínimo, esquema `private` | §3.4 | Crítico |
| SEC-04 | Historial de auditoría inmutable | §8 · INV-09 | Crítico |
| SEC-05 | Registro público desactivado | §2 | Crítico |
| SEC-06 | Identidad verificada en servidor con `getClaims` y rol leído de `profiles` | §2, §3.1 | Crítico |
| SEC-07 | Operaciones con la clave secreta o con el modelo solo después de comprobar que el usuario es administrador | §3.3 | Crítico |
| SEC-08 | Secretos fuera del bundle del cliente y del repositorio | §4 (reglas 1 a 3) | Crítico |
| SEC-09 | Secretos solo en el entorno Production; escaneo de secretos y push protection | §4 (reglas 4 y 5) | Crítico |
| SEC-10 | Defensa frente a inyección de prompt | §1 · [AI_SPECIFICATION](AI_SPECIFICATION.md) §6 | Crítico |
| SEC-11 | Sin XSS: el cuerpo del correo se muestra como texto | §6 | Crítico |
| SEC-12 | Cabeceras de seguridad | §7 | Alto |
| SEC-13 | Logs sin contenido de correos ni respuestas del modelo | §5 | Alto |
| SEC-14 | Errores genéricos; el inicio de sesión no revela si el usuario existe | §2, §6 | Alto |
| SEC-15 | Validación de entrada en la acción y en la base de datos | §6 · AD-10 | Alto |
| SEC-16 | Dependencias vigiladas: lockfile, `npm audit`, Dependabot | §7 | Medio |
| SEC-17 | Control del gasto en el modelo | §1, §4 (regla 6) | Medio |
| SEC-18 | El clasificador falso no puede arrancar en producción | [ARCHITECTURE](ARCHITECTURE.md) §7 | Alto |
| SEC-19 | Cierre de sesión efectivo | §2 | Medio |

## Fuentes

Consultadas el 19/12/2026.

- [Supabase: Server-Side Auth para Next.js](https://supabase.com/docs/guides/auth/server-side/nextjs?router=app)
- [Supabase: API keys](https://supabase.com/docs/guides/api/api-keys)
- [Next.js: proxy.js](https://nextjs.org/docs/app/api-reference/file-conventions/proxy)
