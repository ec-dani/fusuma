# Especificación · T6-07 · Reintentar la clasificación desde el detalle

> Nivel ligero (docs/HARNESS_SPEC.md §3.6): un solo fichero con lo que debe cumplir el cambio y las tareas para hacerlo. Lo que aprueba Dani son los criterios de la sección 2; las tareas se pueden ajustar después sin reaprobar. Cita las especificaciones de `docs/` por id; no las copies.

## 1. Objetivo

El administrador puede pulsar «Reintentar» en el detalle de un ticket «Sin clasificar» y, si el clasificador responde, el ticket queda clasificado, en «Nuevo» y asignado. Cubre RF-25 con la acción `retryClassification` ya fusionada (T5-04). Por decisión de Dani, el selector de estado del detalle (RF-35) queda fuera de este cambio (DA-1).

## 2. Criterios de aceptación

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado el detalle de un ticket cuyo estado de clasificación es pendiente o fallido, cuando lo ve el administrador, entonces hay un botón «Reintentar clasificación»; en un ticket ya clasificado, o para el responsable, el botón no se pinta. | AT-10 | U |
| CA-2 | Dado el botón, cuando se pulsa, entonces se llama a `retryClassification` con el id del ticket y, mientras dura, el botón queda deshabilitado con el texto «Reintentando…» y `aria-busy`. | AT-10 | U |
| CA-3 | Dada una respuesta `ok` con al menos un ticket clasificado, entonces se refresca el detalle y no queda aviso. | AT-10 | U |
| CA-4 | Dada una respuesta `ok` sin ningún clasificado (el clasificador falló, la clasificación se cortó o ya estaba clasificado), entonces aparece un aviso informativo «No se ha podido clasificar el ticket. Inténtalo de nuevo.» sin motivos internos ni ids. | AT-10 | U |
| CA-5 | Dada una respuesta `ok: false` o una llamada que lanza, entonces aparece un aviso de error con el mensaje del catálogo o el genérico, sin ids ni contenido de correos. | AT-10 | U |
| CA-6 | Dado un ticket «Sin clasificar» en la base y el clasificador falso, cuando el administrador pulsa «Reintentar» en el detalle, entonces tras el refresco el ticket aparece clasificado, en «Nuevo», con responsable y con un evento `classified`. | AT-10 | E2E |
| CA-7 | Dado un ticket ya clasificado, cuando el administrador abre su detalle, entonces no ve el botón «Reintentar». | AT-10 | E2E |

## 3. Tareas

### P1 · Vista y lógica pura del reintento

- **Depende de:** —
- **Ficheros:** `src/components/retry-classification-view.tsx`, `tests/unit/components/retry-classification-view.test.ts`
- **Pruebas:** AT-10
- **Comando:** `npm run test:unit -- tests/unit/components/retry-classification-view.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.4
- **Hecho cuando:** RED (el módulo no existe): «AT-10 el botón solo se pinta al administrador en un ticket pendiente o fallido», «AT-10 mientras reintenta el botón está deshabilitado con texto y aria-busy», «AT-10 una respuesta con clasificados no deja aviso», «AT-10 una respuesta sin clasificados avisa sin motivos internos», «AT-10 un rechazo o una excepción dan el mensaje del catálogo o el genérico, sin ids». GREEN con `canRetry(ticket, role)`, `runRetry(action, ticketId)` y `RetryClassificationView`, puras y sin Next.

### P2 · Cableado en el detalle y E2E

- **Depende de:** P1
- **Ficheros:** `src/components/retry-classification.tsx`, `src/components/ticket-status-actions.tsx`, `tests/unit/components/ticket-status-actions.test.ts`, `tests/e2e-db/retry-classification.spec.ts`
- **Pruebas:** AT-10
- **Comando:** `npm run test:e2e:db -- tests/e2e-db/retry-classification.spec.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.4
- **Hecho cuando:** RED (el hueco no pinta nada): «AT-10 el administrador reintenta un ticket sin clasificar desde el detalle y queda clasificado, en Nuevo, asignado y con evento classified» y «AT-10 el administrador no ve Reintentar en un ticket clasificado», más «AT-10 StatusActions pinta el reintento solo al administrador en un ticket sin clasificar» en unitarias. Esta tarea no empieza hasta que T6-06 esté en main (DA-5: hueco `StatusActions`). GREEN con el envoltorio de cliente (`useRouter().refresh()`), que importa `retryClassification` de `src/server/actions/ingest.ts`, y `StatusActions` sustituyendo el hueco. Los E2E van con el candado de la base y la pila local.

## 4. Fuera de alcance

- El selector de estado del detalle y RF-35 (DA-1); el movimiento de estado queda en el menú del tablero (T6-05).
- «Confirmar» y «Asignar categoría» (T6-13, fuera del MVP) y su hueco de componente (DA-2).
- La corrección de categoría del detalle (T6-08, de L4) y cambios en `retryClassification` o en sus acciones (T5-02 y T5-04, fusionadas).
- La pantalla de importación (T6-11).

## 5. Documentos de especificación afectados

Ninguno.

El criterio de T6-07 sobre el selector de estado y el hueco de T6-13 queda sin cumplir por decisión de Dani; la ficha se cierra con esa nota (DA-1 y DA-2).

## 6. Decisiones abiertas

> **DA-1.** ¿Se recorta el selector de estado del detalle? **Propuesta:** sí, como pidió Dani: este cambio entrega solo «Reintentar». Consecuencia: RF-35 («el administrador mueve cualquier ticket clasificado desde el detalle») y AT-29 no tienen camino desde el detalle; el menú de T6-05 solo mueve las tarjetas del tablero del responsable. Se anota en `08-completion.md` como trabajo nuevo propuesto (T6-07b, selector de estado en el detalle) y no se edita `docs/`.

> **DA-2.** ¿Se deja el hueco de componente para T6-13? **Propuesta:** no: T6-13 está fuera del MVP (DM-02) y `StatusActions` ya es el hueco que T6-06 dejó para este cambio.

> **DA-3.** ¿Qué aviso sale si el clasificador no consigue clasificar (ok sin clasificados)? **Propuesta:** un aviso informativo genérico «No se ha podido clasificar el ticket. Inténtalo de nuevo.», sin el código del corte ni el recuento. El detalle del motivo queda en el log del servidor, sin contenido de correos (SEC-13).

> **DA-4.** ¿Nivel ligero o completo? **Propuesta:** ligero: no toca `src/server/actions/**` ni `supabase/**` y reutiliza `retryClassification`, que ya hace `requireAdmin` antes de crear el cliente de sistema (T5-04). El botón oculto no es una barrera; la barrera es la acción. Si prefieres revisión de `security-reviewer`, se pasa también.

> **DA-5.** Orden con T6-06. **Propuesta:** la especificación se prepara ya, pero la implementación empieza cuando T6-06 esté en main (PR 43); entonces se integra main, se comprueba que `StatusActions` recibe `{ ticket, role }` y se sigue. Si el hueco cambia de firma, se ajustan las tareas sin reabrir.

> **DA-6.** El E2E asume que el clasificador falso clasifica el ticket «fallido» de la factoría y que `retryClassification` acepta tanto «pendiente» como «fallido». **Propuesta:** comprobarlo al escribir la prueba; si no se cumple, se ajusta el ticket de la prueba y no los criterios.
