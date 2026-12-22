# Discovery · T6-04 · Tablero de solo lectura

> Fase 1. Qué se quiere cambiar, por qué y qué problema resuelve. Todavía sin solución.

## Qué se quiere cambiar

Que el responsable vea su tablero y el administrador vea la lista filtrable y el resumen estado × responsable, usando las consultas de lectura de T3-09 (C-08), todo de solo lectura. Es un cambio agrupado de tres fichas: T6-04 (tablero), T6-09 (lista de administración con filtros) y T6-10 (resumen).

## Por qué

RF-16, RF-17, RF-19 y RF-36 (tablero y tarjeta), RF-20 y RF-21 (lista y filtros), RF-22 (resumen), RF-31 (marca «Baja confianza» con umbral configurable), AD-03 (RLS decide, no el código) y PRODUCT_SPEC §6. T3-09 dejó dos consecuencias para la pantalla: `getBoard` no filtra por usuario (DA-3 de T3-09), así que la ruta `/board` debe impedir que el administrador llegue a él; y «Sin clasificar» combinado con otro filtro da una lista vacía (DA-4 de T3-09), que la pantalla debe explicar para que no parezca un fallo.

## Problema que resuelve

Hoy `/board` y `/admin` son carpetas vacías: ningún usuario puede ver tickets. Sin estas pantallas quedan bloqueadas T6-05 (mover tarjetas), T6-06 (detalle, que enlaza desde las tarjetas y la lista), T6-11 (importación, que cuelga de `/admin`) y los E2E AT-18 a AT-25, y no hay nada que enseñar a Fusuma.

## Origen

Fichas T6-04, T6-09 y T6-10 de `docs/TASK_BREAKDOWN.md`. Reparto del coordinador (22/12/2026): el carril L2 sigue con las pantallas que consumen sus consultas, agrupadas como prefiere Dani; L4 hace T6-01, T6-02, T6-12, T6-06 y T6-08. Las tres fichas dependen de T6-01 (layout, `getCurrentUser`, `formatDateTime`, componente de aviso) y de T6-03 (arnés E2E); las dos siguen en curso, así que este cambio se prepara hasta la puerta de aprobación y la implementación espera a que estén fusionadas (DM-08).

## Fuera de alcance

- T6-05 (arrastrar y mover tarjetas, `@dnd-kit`): interacción con acciones de escritura y actualización optimista; es otro cambio, que depende de T6-04.
- T6-06 (detalle) y que la marca «Reasignado» desaparezca al abrir o mover (parte de AT-18): son de L4 y de T3-10; aquí solo se muestra la marca.
- T6-11 (importación) y el formulario de alta: aquí solo quedan los huecos de componente que pide la ficha de T6-09.
- Paginación de la lista: el pool tiene 50 tickets y la ficha no la pide.

## Preguntas abiertas



| # | Pregunta | Dónde se buscó | Qué pasa con ella |
| --- | --- | --- | --- |
| 1 | ¿Cómo se prueban los componentes sin jsdom ni dependencias nuevas? | Spec de T6-01 (DD-6) | Se sigue su criterio: `renderToStaticMarkup` en ficheros `.test.ts`; queda como DA en la especificación. |
| 2 | ¿Qué hacer con los parámetros de filtro inválidos en la URL? | ACCEPTANCE_TESTS AT-24, T3-09 CA-8 | Decisión abierta DA en la especificación. |
