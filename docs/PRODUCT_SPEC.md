# PRODUCT_SPEC: Mesa de soporte con clasificación automática

| | |
| --- | --- |
| Estado | Borrador v1.2, 22/12/2026 (CHG-013: DM-11: la importación se lanza por script). v1.1, 19/12/2026 (D-07) |
| Fuentes | Enunciado `Prueba técnica Fusuma.pdf`; análisis en `analisis/00` a `analisis/06` |
| Documentos relacionados | [FUNCTIONAL_REQUIREMENTS](FUNCTIONAL_REQUIREMENTS.md) · [DOMAIN_MODEL](DOMAIN_MODEL.md) · [ARCHITECTURE](ARCHITECTURE.md) · [ACCEPTANCE_TESTS](ACCEPTANCE_TESTS.md) |

Herramienta web interna para Nomadia Travel que convierte cada correo de soporte en un ticket, decide con un LLM a qué equipo pertenece, lo asigna al responsable de ese equipo y permite seguirlo hasta que se resuelve.

## 1. Problema

Nomadia Travel distribuye hoteles, traslados y actividades a agencias de viajes. Las agencias escriben a un único buzón de soporte. Hoy una persona lee cada correo y lo reenvía a mano al equipo correspondiente.

Esto provoca dos problemas:

- **Retraso en la respuesta**, que pesa sobre todo en las incidencias con viajeros ya en destino.
- **Falta de visión de conjunto**: nadie sabe qué está abierto ni quién lo lleva.

## 2. Usuarios

| Rol | Quién | Qué necesita |
| --- | --- | --- |
| Responsable | Una persona por categoría: Lucía Ferrer (Reservas), Marc Oliver (Facturación), Irene Salas (Incidencias), Dani Pons (Acceso) | Ver solo sus tickets, leer el correo original y moverlos de estado hasta resolverlos. |
| Administrador | Coordinación de soporte | Ver todos los tickets, quién los tiene y en qué estado; corregir clasificaciones; dar de alta tickets; recuperar los que el LLM no pudo clasificar. |

Las agencias que escriben los correos no son usuarios de la aplicación. La respuesta al cliente se hace fuera de la herramienta.

## 3. Propuesta de valor

1. **Cero reenvío manual.** El LLM decide la categoría y el ticket aparece en el tablero del responsable en segundos.
2. **Visión de conjunto.** El administrador ve todos los tickets con filtros y un resumen por estado y responsable.
3. **Errores recuperables.** Los tickets dudosos se señalan para revisión, las clasificaciones se corrigen en un clic y nada se pierde si el LLM falla.
4. **Trazabilidad.** Cada cambio de estado o de categoría queda registrado con autor, fecha y valores anterior y nuevo.

## 4. Alcance

### 4.1 Incluido

| Capacidad | Descripción | Requisitos |
| --- | --- | --- |
| Importación del pool | Los 50 correos de `emails.json` se convierten en tickets, clasificados por el LLM, sin duplicados aunque se repita. | RF-01 a RF-06 |
| Clasificación con LLM | Una de cuatro categorías, con confianza en [0, 1] y motivo breve; salida validada contra esquema; resistente a inyección de prompt. | RF-07 a RF-12, RF-30 |
| Asignación automática | Al responsable de la categoría según la base de datos. | RF-13 a RF-15 |
| Kanban del responsable | Cuatro columnas, persistente, solo con sus tickets. | RF-16 a RF-19 |
| Vista de administración | Lista con filtros, resumen, alta manual, corrección, reintento, asignación manual, cambio de estado (sin control en el MVP, DM-11). | RF-20 a RF-25, RF-31 a RF-35 |
| Señal de baja confianza | Tickets con confianza < 0,70 marcados hasta que el administrador los revisa. | RF-31 |
| Auditoría | Historial de cambios de estado y de categoría. | RF-29, RF-33 |
| Acceso | Cinco usuarios demo con Supabase Auth y aislamiento entre responsables. | RF-26 a RF-28 |

### 4.2 Opcional, si el resto está terminado

Por orden de prioridad: pruebas automáticas (ya previstas en [ACCEPTANCE_TESTS](ACCEPTANCE_TESTS.md)), pantalla de aciertos del modelo, cambio de responsable de una categoría, resumen de una línea por ticket y tiempo real.

### 4.3 Fuera de alcance

- Ingesta real de un buzón (IMAP, webhooks) y respuesta a clientes desde la aplicación.
- Adjuntos, hilos de conversación, notificaciones por correo.
- Prioridad o SLA. El caso de negocio menciona la urgencia de las incidencias en destino, pero no hay requisito; queda para «qué haría con más tiempo».
- Registro público de usuarios y gestión de usuarios desde la aplicación.

## 5. Flujo principal

```mermaid
flowchart LR
    A[Correo del pool] --> C
    B[Alta manual del administrador] --> C
    C[Ticket creado<br/>Sin clasificar] --> D{Clasificación LLM}
    D -- válida --> E[Asignado al responsable<br/>estado Nuevo]
    D -- falla --> F[Sin clasificar<br/>visible al administrador]
    F -- reintentar --> D
    F -- asignar a mano --> E
    E --> G[Kanban del responsable<br/>Nuevo, En curso, Esperando, Resuelto]
    E -. confianza baja .-> H[Señalado al administrador]
    H -- confirmar o corregir --> E
```

1. **Entra un ticket** por importación del pool o por alta manual. Siempre tiene remitente, asunto, cuerpo y fecha de recepción.
2. **Se clasifica.** El LLM devuelve categoría, confianza y motivo. Nadie elige la categoría a mano en este paso.
3. **Se asigna** al responsable de la categoría y entra en su tablero como «Nuevo». Si la confianza es baja, además queda señalado al administrador.
4. **El responsable lo trabaja** y lo mueve de estado hasta «Resuelto».
5. **El administrador supervisa**: ve todo, corrige categorías, mueve estados y recupera los tickets sin clasificar.

## 6. Pantallas

| Pantalla | Ruta propuesta | Quién | Contenido principal |
| --- | --- | --- | --- |
| Inicio de sesión | `/login` | Todos | Email y contraseña. Sin registro. |
| Tablero | `/board` | Responsable | Kanban de cuatro columnas con sus tickets. Tarjeta: asunto, remitente, fecha y marca «Reasignado» si aplica. |
| Detalle de ticket | `/tickets/[id]` | Responsable (los suyos) y administrador | Correo completo, clasificación (categoría vigente y propuesta por el modelo, confianza, motivo), estado, historial. Acciones según rol. |
| Administración | `/admin` | Administrador | Resumen estado × responsable, lista filtrable de todos los tickets, acceso al alta. La importación se lanza por script (DM-11). |
| Alta manual | `/admin/tickets/new` | Administrador | Formulario de remitente (nombre y email), asunto y cuerpo. |
| Aciertos del modelo | `/admin/accuracy` | Administrador | Opcional: correcciones frente a propuestas del modelo. |

Al iniciar sesión, el administrador va a `/admin` y el responsable a `/board`.

## 7. Objetivos y métricas de éxito

| Objetivo | Métrica | Meta |
| --- | --- | --- |
| Pool completo | Tickets del pool clasificados en la URL entregada | 50 de 50; 0 «Sin clasificar» |
| Precisión | Coincidencia con mi etiquetado esperado (`analisis/06-revision-emails.md`), medida una sola vez al final | ≥ 45 de 50 (90 %) |
| Robustez | Correo con inyección (`MAIL-017`) clasificado por su contenido real | Acceso y soporte técnico |
| Idempotencia | Tickets tras importar dos veces | 50 |
| Aislamiento | Accesos cruzados entre responsables en las pruebas de seguridad | 0 |
| Calidad | Pruebas de aceptación automatizadas en verde | 100 % |
| Tiempo de importación | Importar y clasificar los 50 correos | < 2 minutos |

La precisión real la mide Fusuma con su referencia; la meta interna sirve para decidir si el prompt está listo.

## 8. Decisiones de producto

Resumen; el detalle está en `analisis/04-decisiones.md`.

| ID | Decisión |
| --- | --- |
| D-02 | La confianza es un decimal en [0, 1]. Todo ticket se asigna; con confianza < 0,70 queda señalado hasta que el administrador lo confirma o lo corrige. |
| D-03 | El administrador puede asignar a mano la categoría de un ticket «Sin clasificar». |
| D-04 | Corregir la categoría conserva el estado. En «Resuelto», un modal permite mantenerlo o reabrirlo en «En curso» o «Nuevo». La tarjeta reasignada muestra «Reasignado». |
| D-05 | El administrador puede mover estados y corregir categorías. |
| D-07 | Vercel AI SDK a través de Vercel AI Gateway. El modelo elegido es `openai/gpt-5.4-nano` (23/12/2026; antes `openai/gpt-5-mini`, que solo queda en Azure), sin comparar candidatos, y se configura por variable de entorno. |

## 9. Restricciones

- **Stack obligatorio:** Next.js con TypeScript estricto, Supabase (Postgres y Auth), Vercel AI SDK y despliegue en Vercel.
- **Planes gratuitos** de Vercel y Supabase.
- **Secretos** solo en servidor; `.env.example` en el repositorio.
- **Esquema** como migraciones SQL reproducibles.

## 10. Entregables

1. URL pública en Vercel con los 50 correos ya clasificados.
2. Repositorio en GitHub con historial de commits legible.
3. README con arranque local, credenciales demo, modelo elegido y motivo, diseño del prompt y del esquema, tratamiento de la baja confianza, decisiones ante ambigüedades, uso de asistentes de IA, qué se dejó fuera y qué se haría con más tiempo.
