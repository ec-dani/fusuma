# Especificación · T6-04 · Tablero de solo lectura

> Fase 3. Qué debe cumplir el cambio, de forma verificable. Cita las especificaciones de `docs/` por id; no las copies. Lo aprobado es este fichero, el plan y los documentos de §7, con sus hashes.

## 1. Objetivo

Que el responsable vea su tablero en `/board` y el administrador su lista filtrable y el resumen estado × responsable en `/admin`, ambos de solo lectura y sobre las consultas de T3-09 (C-08). Es un cambio agrupado (DM-10) de T6-04, T6-09 y T6-10. Contexto en [01-discovery.md](01-discovery.md).

## 2. Requisitos

| Id | Requisito | Existente, nuevo o modificado | Dónde se define |
| --- | --- | --- | --- |
| RF-16, RF-17 | Tablero propio con cuatro columnas ordenadas | Existente | FUNCTIONAL_REQUIREMENTS |
| RF-19 | Tarjeta con asunto, remitente y fecha | Existente | FUNCTIONAL_REQUIREMENTS |
| RF-36 | Marca «Reasignado» en la tarjeta | Existente (la parte de que desaparezca es de T6-06 y T3-10) | FUNCTIONAL_REQUIREMENTS |
| RF-20, RF-21 | Lista de todos los tickets y filtros combinables | Existente | FUNCTIONAL_REQUIREMENTS |
| RF-22 | Resumen estado × responsable | Existente | FUNCTIONAL_REQUIREMENTS |
| RF-31 | Marca «Baja confianza» con umbral configurable | Existente (parte de umbral de AT-28) | FUNCTIONAL_REQUIREMENTS |
| RNF-11, RNF-12 | Accesibilidad y fechas en hora de Madrid, textos en español | Existente | NON_FUNCTIONAL_REQUIREMENTS |

## 3. Criterios de aceptación

Las fichas T6-04, T6-09 y T6-10 de TASK_BREAKDOWN quedan cubiertas: sus criterios están en CA-1 a CA-17. Las pruebas U siguen DD-4; las E2E esperan a T6-03 (DA-1).

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dada la página `/board`, cuando no hay sesión (o el perfil no es válido), entonces redirige a `/login`; cuando el usuario es administrador, entonces redirige a `/admin` **sin llamar a `getBoard`** (consecuencia de DA-3 de T3-09); cuando es responsable, llama a `getBoard` con el cliente de usuario y muestra el tablero. | AT-19 (parte U) | U |
| CA-2 | Dado un tablero, cuando se renderiza `BoardView`, entonces hay cuatro columnas en el orden de `BOARD_COLUMNS` con las etiquetas de `TICKET_STATUS_LABELS`; cada columna con el número de tarjetas; una columna sin tickets muestra «Sin tickets»; ninguna tarjeta es de un ticket sin clasificar. | AT-19 (parte U) | U |
| CA-3 | Dada una tarjeta, cuando se renderiza, entonces muestra asunto, nombre del remitente y la fecha con `formatDateTime` (hora de Madrid), enlaza a `/tickets/<id>`, y un asunto o nombre con `<script>` o `&` sale como texto escapado. | AT-22 (parte U) | U |
| CA-4 | Dada una tarjeta, cuando `reassignedUnseen` es `true`, entonces lleva la marca «Reasignado» (texto visible, no solo color); cuando es `false`, no. | AT-18 (parte U) | U |
| CA-5 | Dada la página `/admin`, cuando no hay sesión, entonces redirige a `/login`; cuando el usuario es responsable, entonces redirige a `/board` sin llamar a ninguna lectura; cuando es administrador, muestra el resumen y la lista. | AT-23 (parte U) | U |
| CA-6 | Dada la lista, cuando se renderiza `TicketTable`, entonces tiene una tabla con cabeceras `th scope="col"` Asunto, Remitente, Fecha, Categoría, Estado y Responsable; las marcas «Sin clasificar» (con `unclassified`, y categoría, estado y responsable como «—») y «Baja confianza» (con `lowConfidence`); el asunto enlaza a `/tickets/<id>`; sin filas, un mensaje «No hay tickets con estos filtros». | AT-23 (parte U) | U |
| CA-7 | Dado el formulario de filtros, cuando se renderiza `FilterForm` con las opciones de `getFilterOptions` y los filtros activos, entonces es un `form method="get"` a `/admin` con selectores de estado, categoría y responsable (con la opción «Todos») y casillas «Sin clasificar» y «Baja confianza», cada uno con su `label`; refleja los valores activos; un botón «Filtrar» y un enlace «Limpiar» a `/admin`. | AT-24 (parte U) | U |
| CA-8 | Dado `parseAdminFilters(searchParams)`, cuando recibe valores válidos, entonces devuelve el `TicketFilters` equivalente (casillas como `true` con `on`); cuando falta alguno, no lo incluye; cuando un valor no es válido (estado o categoría fuera de lista, responsable que no es uuid, valor repetido), entonces lo ignora y lo devuelve en `ignored` para avisar (DA-2). | AT-24 (parte U) | U |
| CA-9 | Dada la página `/admin` con un administrador, cuando se carga, entonces llama a `listTickets` con los filtros parseados y el umbral de `LOW_CONFIDENCE_THRESHOLD` de la configuración, a `getFilterOptions` y a `getSummary`, todos con el cliente de usuario. | AT-24, AT-28 (parte U) | U |
| CA-10 | Dado el filtro «Sin clasificar» combinado con estado, categoría o responsable, cuando se renderiza la página, entonces la lista sale vacía con un aviso informativo (`role="status"`) que explica que los tickets sin clasificar aún no tienen esos datos (DA-4 de T3-09); sin esa combinación no hay aviso. | AT-24 (parte U) | U |
| CA-11 | Dado el resumen, cuando se renderiza `SummaryTable`, entonces es una tabla con `caption`, cabeceras de columna Responsable, las cuatro etiquetas de estado y Total, y de fila (`th scope="row"`) por responsable; una fila por responsable con ceros incluidos; una fila de totales por estado; y una fila «Sin clasificar» con su número. | AT-25 (parte U) | U |
| CA-12 | Dada una lectura que lanza `ReadError`, cuando se carga `/board` o `/admin`, entonces el error se propaga al límite de error de T6-01 (texto genérico, CA-10 de T6-01) y la página no lo captura ni muestra el mensaje del proveedor. | SEC-14 (parte U) | U |
| CA-13 | Dada la vista de administración, cuando se pasa un nodo de importación (T6-11), entonces se renderiza entre el resumen y la lista; sin él, no aparece nada (hueco de componente de la ficha de T6-09). | AT-23 (parte U) | U |
| CA-14 | Dado Lucía con sesión, cuando abre `/board`, entonces ve las cuatro columnas en orden, solo sus tickets por fecha descendente, ningún ticket sin clasificar, la tarjeta con asunto, remitente y fecha de Madrid, y la marca «Reasignado» en el ticket reasignado; el administrador que abre `/board` acaba en `/admin`. | AT-19, AT-22, AT-18 (parte: marca) | E2E |
| CA-15 | Dado el pool importado, cuando el administrador abre `/admin`, entonces ve 50 filas con sus columnas y marcas; un responsable que abre `/admin` acaba en `/board`. | AT-23 | E2E |
| CA-16 | Dados estado «En curso», categoría `reservas` y responsable Lucía, cuando filtra, entonces solo ve los que cumplen las tres; «Sin clasificar» y «Baja confianza» funcionan solos y combinados, la combinación imposible muestra el aviso de CA-10 y «Limpiar» vuelve a la lista completa; los filtros viven en la URL. | AT-24 | E2E |
| CA-17 | Dado un conjunto de datos conocido, cuando el administrador lee el resumen, entonces coincide con un recuento por SQL, con totales y fila «Sin clasificar»; y con el umbral 0,70 un ticket de confianza 0,69 lleva «Baja confianza» y uno de 0,70 no. | AT-25, AT-28 (parte: umbral) | E2E |

## 4. Decisiones de diseño

| Id | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| DD-1 | Las páginas `src/app/board/page.tsx` y `src/app/admin/page.tsx` son ficheros finos: comprueban el rol con las guardas y delegan en una función con sus dependencias inyectadas (usuario, cliente, lecturas, configuración, `redirect`). Pintan vistas puras (`BoardView`, `TicketTable`, `FilterForm`, `SummaryTable`, `AdminView`) en `src/components/board/` y `src/components/admin/`. | La comprobación de rol va en la página y no en el layout (DD-7 de T6-01); las vistas puras se prueban sin navegador. | Un layout de `admin/` con la guarda; componentes que leen datos por su cuenta. |
| DD-2 | Los filtros son un `form method="get"` renderizado en servidor y viven en `searchParams`; «Limpiar» es un enlace a `/admin`. Sin JavaScript de cliente. | Cumple «filtros combinables en `searchParams`» (T6-09), es accesible por teclado y no añade estado de cliente. | Un componente de cliente con estado local. |
| DD-3 | El umbral lo lee la página de la configuración (`getConfig().LOW_CONFIDENCE_THRESHOLD`) y se pasa a `listTickets`; las vistas solo reciben `lowConfidence` ya calculado. | INV-10 y T3-09: la fórmula vive en un único sitio. | Calcular la marca en el componente. |
| DD-4 | Las vistas se prueban con `renderToStaticMarkup` en ficheros `.test.ts` con `createElement`, sin jsdom ni dependencias nuevas, con títulos que empiezan por el AT de la ficha. Las páginas se prueban con dobles de las guardas y de las lecturas. | Mismo criterio que DD-6 de T6-01 y DP-15. | Añadir jsdom o Testing Library. |
| DD-5 | Etiquetas de estado, categoría y marcas de `src/domain/` (`TICKET_STATUS_LABELS`, `CATEGORY_NAMES`); fechas con `formatDateTime` de T6-01. | C-04, un solo sitio para los textos. | Textos duplicados en componentes. |
| DD-6 | Las tarjetas y las filas enlazan a `/tickets/<id>`, que implementa T6-06. | La ficha de T6-06 depende de este tablero; el enlace no necesita la página para probarse. | Tarjetas sin enlace hasta T6-06. |

## 5. Contratos

Usa, sin cambiarlos: C-08 (T3-09), C-04 (tipos, etiquetas y errores de dominio) y C-03 (`LOW_CONFIDENCE_THRESHOLD`). No crea ni cambia ningún contrato. Usa además lo que entrega T6-01 (`getCurrentUser`, `formatDateTime`, aviso, límite de error), todavía sin fusionar (DA-1).

## 6. Fuera de alcance

- Arrastrar y mover tarjetas (T6-05), detalle del ticket (T6-06), importación (T6-11), alta manual (T6-12) y la pantalla de aciertos (T6-13).
- Que la marca «Reasignado» desaparezca al abrir o mover (parte de AT-18; T3-10 y T6-06).
- Paginación, ordenación por columnas y búsqueda de texto.

## 7. Documentos de especificación afectados

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |
| `docs/TEST_PLAN.md` | Borrador v1.9 | pendiente | Filas AT-18, AT-19, AT-22, AT-23, AT-24, AT-25 y AT-28: parte U de las vistas y parte E2E de las pantallas, asignadas a T6-04 |
| `docs/ARCHITECTURE.md` | Borrador v1.5 | pendiente | §4: subcarpetas `src/components/board/` y `src/components/admin/` |

## 8. Decisiones abiertas

> **DA-1.** ¿Cuándo empieza la implementación si T6-01 y T6-03 siguen sin fusionar? **Propuesta:** la primera tarea de implementación espera a T6-01 (usa su `getCurrentUser`, `formatDateTime` y aviso) y las tareas E2E a T6-03, con `main` integrado en la rama antes de empezar (DM-08). Si cambian los nombres, se ajusta el plan sin reabrir. Alternativa: definir aquí versiones propias de esas utilidades, que duplicaría el trabajo de L4.

> **DA-2.** ¿Qué pasa con un parámetro de filtro inválido en la URL (por ejemplo `?status=archivado`)? **Propuesta:** se ignora ese filtro y se muestra un aviso «Se han ignorado filtros no válidos» con el nombre del parámetro, porque no hay valores por defecto silenciosos (coding-standards §4) y la pantalla no se rompe. Alternativa: lanzar `invalid_input` y mostrar la página de error.

> **DA-3.** ¿Cómo se evita que «Sin clasificar» más otro filtro parezca un fallo? **Propuesta:** dejar los controles activos (AT-24 pide combinarlos) y mostrar el aviso informativo de CA-10 encima de la lista vacía. Alternativa: desactivar los demás filtros al marcar «Sin clasificar», lo que obliga a JavaScript de cliente.

> **DA-4.** ¿Se agrupa T6-05 (mover tarjetas) en este cambio? **Propuesta:** no, porque añade escritura, actualización optimista y arrastre accesible, que merecen su propia puerta; se hace después de fusionar este cambio. Alternativa: agruparlo, a costa de un cambio mucho mayor con una puerta más lenta.

> **DA-5.** ¿La revisión de seguridad es obligatoria? **Propuesta:** sí (`security_review: required`): la guarda de rol de `/board` y `/admin` es la barrera frente a DA-3 de T3-09, aunque el cambio sea solo de lectura.

> **DA-6.** ¿Las tareas E2E (P8 y P9) pasan por RED antes del código? **Propuesta:** no: las pantallas ya existen y se probaron en U con RED en P2 a P7, así que un E2E escrito después pasa a la primera y solo comprueba la integración con el arnés (TEST_PLAN §1, regla 5); se marca `TDD: no aplica` con ese motivo. Alternativa: escribir los E2E antes de las pantallas, lo que obliga a que T6-03 esté fusionada antes de empezar el cambio.
