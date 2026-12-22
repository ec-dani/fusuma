# Discovery · T6-01 · Layout autenticado y utilidades de presentación

> Fase 1. Qué se quiere cambiar, por qué y qué problema resuelve. Todavía sin solución.

## Qué se quiere cambiar

Que quien entra en la aplicación tenga una pantalla de inicio de sesión que funcione y, una vez dentro, una estructura común (cabecera con su nombre, su rol y «Cerrar sesión»; `/` que lo lleva a su pantalla; avisos y páginas de error en español), de modo que las pantallas de F6 solo tengan que rellenar su contenido.

## Por qué

RF-27 y RF-39 (inicio de sesión sin registro y redirección por rol), RF-26 (usuarios demo que pueden entrar), RNF-11 y RNF-12 (accesibilidad básica, español y Europe/Madrid), SEC-14 y SEC-19 (error genérico en el login y cierre de sesión efectivo), DP-05 (el proxy no decide por rol: lo hacen `/` y las guardas). El MVP exige AT-30 y el resto de pantallas cuelgan de este layout.

## Problema que resuelve

Hoy el proxy (T2-11) envía a `/login` a quien no tiene sesión, pero la ruta `/login` no existe y `/` es la página provisional del esqueleto: nadie puede entrar en la aplicación desde el navegador. Sin T6-01 quedan bloqueadas T6-04, T6-05, T6-06, T6-08, T6-09, T6-11 y T6-12 (todas piden el layout), y sin T6-02 no hay AT-30 ni forma de demostrar el flujo de extremo a extremo.

## Origen

Fichas T6-01 (layout y utilidades de presentación) y T6-02 (pantalla de inicio de sesión) de TASK_BREAKDOWN. Agrupadas en un solo cambio por decisión del coordinador del proyecto el 22/12/2026, que reparte T6-01 a esta sesión porque es el cuello de botella de F6 y sus dependencias (T2-12, T2-13, T3-01) ya están en `main`; dani puede revertir el reparto. T6-02 depende además de T6-03 (arnés E2E, en otro carril, aún sin fusionar).

## Fuera de alcance

- Contenido de las pantallas `/board`, `/admin`, `/tickets/[id]` y `/admin/tickets/new` (T6-04, T6-06, T6-09, T6-12): solo se les da el contenedor.
- El arnés E2E, su job de CI y sus utilidades (T6-03, otro carril): AT-30 en Playwright se integra cuando T6-03 esté fusionada; hasta entonces se prueba el comportamiento con pruebas U y de servidor.
- Lógica de sesión: `signIn` y `signOut` ya existen (T2-13) y no se tocan.
- axe y navegadores (T7-03, fuera del MVP); la accesibilidad se comprueba a mano.

## Preguntas abiertas



| # | Pregunta | Dónde se buscó | Qué pasa con ella |
| --- | --- | --- | --- |
| 1 | ¿Cómo se prueba AT-30 (E2E) si T6-03 aún no está en `main`? | TASK_BREAKDOWN T6-02 y T6-03, MVP_SCOPE DM-08 | Se prepara el plan con una tarea de E2E que se integra al fusionarse T6-03; la decisión de cómo se redacta el criterio va a la especificación (DA). |
| 2 | ¿Dónde vive el layout autenticado y de dónde sale el nombre del usuario? | ARCHITECTURE §4 y §6, DATA_MODEL `profiles` | A la especificación como decisión de diseño; el nombre está en `profiles.full_name`, que el usuario puede leer por RLS. |
