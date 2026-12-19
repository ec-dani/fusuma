# Requisitos

Fuente: `Prueba técnica Fusuma.pdf`. La columna «§» indica el apartado del enunciado del que sale cada requisito. Lo marcado como *inferido* no está escrito literalmente, pero se deduce de otro requisito.

## 1. Requisitos funcionales

### 1.1 Entrada de tickets

| ID | Requisito | § | Notas de ingeniería |
| --- | --- | --- | --- |
| RF-01 | Los 50 correos de `emails.json` se convierten en tickets pasando por el clasificador LLM. No se permiten categorías escritas a mano en los datos de partida. | 4.1 | La importación siempre llama al LLM; nada de seeds con categoría. |
| RF-02 | Existe una forma de lanzar la importación: una acción en la vista de administración o un script documentado. | 4.1 | Recomendado: ambas vías llaman a la misma función de servidor. |
| RF-03 | Repetir la importación no duplica tickets. | 4.1 | Clave natural: el `id` del correo (`MAIL-001`…). Se impone con una restricción `UNIQUE` en BD, no con un «comprobar y luego insertar» en código. |
| RF-04 | El ticket conserva el correo original completo: remitente, asunto, cuerpo y fecha de recepción. | 4.1 | Remitente = `from_name` + `from_email`. El correo original es inmutable. |
| RF-05 | Hay dos vías de entrada (correo del pool o alta manual) y se registra el origen. Ambas tienen remitente, asunto y cuerpo. | 3, 7 | |
| RF-06 | En la URL entregada, los 50 correos ya están importados y clasificados. | 4.1, 8 | Criterio de salida: 0 tickets «Sin clasificar» antes de entregar. |

### 1.2 Clasificación con LLM

| ID | Requisito | § | Notas de ingeniería |
| --- | --- | --- | --- |
| RF-07 | La categoría se decide a partir del asunto y el cuerpo mediante una llamada a un LLM hecha con Vercel AI SDK. | 4.2 | |
| RF-08 | La respuesta es estructurada y se valida contra un esquema: categoría (exactamente una de las cuatro), confianza y motivo. Una respuesta que no cumpla el esquema no puede llegar a la base de datos. | 4.2 | En la versión actual del SDK se hace con `generateText` + `Output.object({ schema })`; si la salida no valida, lanza `AI_NoObjectGeneratedError`. Conviene una segunda barrera en BD (FK a `categories`, `CHECK` de rango en la confianza). |
| RF-09 | Categoría, confianza y motivo se guardan con el ticket y se muestran en su detalle. | 4.2 | |
| RF-10 | Si la llamada al modelo falla, el ticket no se pierde: queda visible para el administrador como «Sin clasificar», con opción de reintentar. | 4.2 | *Inferido:* el ticket se persiste **antes** de llamar al LLM. |
| RF-11 | El texto del correo es un dato, no una instrucción. El clasificador decide por el contenido real aunque el correo intente indicarle qué hacer. | 4.2 | Es casi seguro que el pool incluye al menos un intento de inyección de prompt. |
| RF-12 | En el paso de clasificación nadie elige la categoría a mano. | 3 | Aplica también a las altas manuales. |

### 1.3 Asignación al responsable

| ID | Requisito | § | Notas de ingeniería |
| --- | --- | --- | --- |
| RF-13 | La relación categoría → responsable vive en la base de datos, no en el código. | 4.3 | |
| RF-14 | Al clasificarse, el ticket se asigna automáticamente al responsable de su categoría y entra en su tablero con estado «Nuevo». | 3, 4.3 | |
| RF-15 | Si el administrador cambia la categoría, el responsable cambia con ella. Se conserva la categoría que propuso el modelo para medir sus aciertos. | 4.3 | Dos columnas distintas: categoría del modelo (inmutable) y categoría vigente. |

### 1.4 Kanban del responsable

| ID | Requisito | § | Notas de ingeniería |
| --- | --- | --- | --- |
| RF-16 | Cada responsable inicia sesión y ve un tablero únicamente con sus tickets. | 4.4 | |
| RF-17 | El tablero tiene cuatro columnas: Nuevo, En curso, Esperando al cliente y Resuelto. | 4.4 | |
| RF-18 | Mover un ticket de columna se guarda: al recargar, sigue donde se dejó. | 4.4 | |
| RF-19 | Cada tarjeta muestra al menos asunto, remitente y fecha. Al abrirla se ve el correo completo y el resultado de la clasificación. | 4.4 | |

### 1.5 Vista de administración

| ID | Requisito | § | Notas de ingeniería |
| --- | --- | --- | --- |
| RF-20 | Lista de todos los tickets con su categoría, estado y responsable. | 4.5 | |
| RF-21 | Filtros por estado, categoría y responsable. | 4.5 | Incluir «Sin clasificar» / «Sin responsable» como valores filtrables. |
| RF-22 | Resumen con el número de tickets por estado y por responsable. | 4.5 | |
| RF-23 | Formulario de alta manual (remitente, asunto, cuerpo). El ticket sigue el mismo camino que un correo: se clasifica con el LLM y se asigna. | 4.5 | |
| RF-24 | Corregir la categoría de un ticket. | 3, 4.5 | |
| RF-25 | Reintentar la clasificación de los tickets que hayan quedado sin clasificar. | 4.2, 4.5 | |

### 1.6 Usuarios y acceso

| ID | Requisito | § | Notas de ingeniería |
| --- | --- | --- | --- |
| RF-26 | Cinco usuarios de demostración ya creados: un administrador y los cuatro responsables (Lucía Ferrer, Marc Oliver, Irene Salas, Dani Pons). | 4.6 | Creados por migración/seed reproducible, no a mano. |
| RF-27 | Inicio de sesión con Supabase Auth. Las credenciales de demostración van en el README. | 4.6 | |
| RF-28 | Un responsable no puede ver ni mover tickets de otro. El administrador lo ve todo. | 4.6 | Ver RNF-08: se impone en BD, no solo en la UI. La matriz completa de permisos está en D-05. |

### 1.7 Requisitos implícitos

| ID | Requisito | § | Notas de ingeniería |
| --- | --- | --- | --- |
| RF-29 | Historial de cambios de estado y de categoría: quién y cuándo (`ticket_events`). | 7 | El modelo de datos es orientativo, pero sin historial no se puede auditar ni medir correcciones. Lo trato como obligatorio. D-04 añade los valores anterior y nuevo. |

### 1.8 Requisitos añadidos por decisión propia

Salen de `04-decisiones.md`. No están en el enunciado como obligatorios, pero pasan a serlo.

| ID | Requisito | Decisión | Notas de ingeniería |
| --- | --- | --- | --- |
| RF-30 | La confianza es un decimal en [0, 1], validado en el esquema de salida y en la base de datos. | D-02 | |
| RF-31 | Los tickets con confianza por debajo del umbral quedan señalados en la vista de administración hasta que el administrador confirma o corrige su categoría. | D-02 | Umbral: 0,70, configurable. Convierte en obligatorio el opcional 2 del §9. |
| RF-32 | El administrador puede asignar a mano la categoría de un ticket «Sin clasificar». | D-03 | Sin categoría del modelo ni confianza; origen de la clasificación: asignación manual. |
| RF-33 | Al corregir la categoría se conserva el estado, se reasigna el responsable y se audita con actor, fecha y valores anterior y nuevo. | D-04 | Todo en una transacción. |
| RF-34 | Corregir la categoría de un ticket «Resuelto» abre un modal con tres opciones: mantenerlo en «Resuelto», reabrirlo en «En curso» o reabrirlo en «Nuevo». | D-04 | «Nuevo» viene seleccionada. El cambio siempre queda en `ticket_events`. |
| RF-35 | El administrador puede mover cualquier ticket de estado desde su vista. | D-05 | |

## 2. Requisitos técnicos y no funcionales

| ID | Requisito | § | Notas de ingeniería |
| --- | --- | --- | --- |
| RNF-01 | Next.js con TypeScript en modo estricto. | 5 | |
| RNF-02 | Supabase (Postgres). El esquema se entrega como migraciones SQL en el repositorio, de forma que se pueda recrear. | 5 | Incluir seed de categorías y usuarios demo. Nada creado a mano en el dashboard sin su migración. |
| RNF-03 | Llamadas al LLM con Vercel AI SDK. Proveedor y modelo libres, justificados en el README. | 5 | Fijar la versión del SDK. |
| RNF-04 | Despliegue en Vercel con URL pública operativa durante la evaluación. | 5 | Ver riesgo R-01 (pausa de Supabase Free) y decisión D-06. |
| RNF-05 | Claves del LLM y clave de servicio de Supabase solo en servidor, nunca en el repositorio. Incluir `.env.example`. | 5 | Nunca con prefijo `NEXT_PUBLIC_`; módulo `server-only` para el cliente con service role. |
| RNF-06 | Debe funcionar en los planes gratuitos de Vercel y Supabase. | 5 | |
| RNF-07 | Historial de commits que permita seguir el trabajo. | 8 | Commits pequeños y con mensaje claro, no un único commit final. |
| RNF-08 | Autorización real en servidor y base de datos. | *inferido* de 4.6 | La anon key de Supabase es pública: el aislamiento entre responsables se impone con Row Level Security. |
| RNF-09 | El estado del kanban persiste entre recargas. | 4.4 | |

## 3. Entregables

- [ ] Enlace de Vercel con la aplicación funcionando y los 50 correos ya clasificados.
- [ ] Repositorio en GitHub (público o con acceso para Fusuma), con historial de commits legible.
- [ ] Migraciones SQL y `.env.example` en el repositorio.
- [ ] README con:
    - cómo arrancar el proyecto en local;
    - credenciales de los cinco usuarios de demostración;
    - modelo elegido y motivo;
    - diseño del prompt y del esquema de salida;
    - qué se hace con los casos de baja confianza;
    - qué se ha dejado fuera y qué se haría con más tiempo;
    - cómo se han usado asistentes de IA (§5);
    - decisiones tomadas ante ambigüedades (§10);
    - justificación de los cambios al modelo de datos orientativo, si los hay (§7).
- [ ] Respuesta al correo de la prueba con el enlace de Vercel y el del repositorio.

## 4. Opcionales (§9), por orden recomendado

Solo cuentan si lo obligatorio está bien resuelto. El orden pondera valor para la evaluación frente a coste.

| Prioridad | Opcional | Motivo |
| --- | --- | --- |
| Incluido | Señalar al administrador los tickets de baja confianza | Pasa a obligatorio por D-02 (RF-31). |
| 1 | Pruebas automáticas de clasificación y asignación | Coste bajo y señal fuerte de calidad. La asignación es lógica pura; la clasificación se prueba con el modelo simulado (validación de esquema, fallos, inyección). |
| 2 | Pantalla de aciertos del modelo | Barata si ya se guardan la categoría del modelo y la vigente (RF-15). Excluye los tickets asignados a mano (D-03). |
| 3 | Cambiar el responsable de una categoría | Barato porque la relación ya está en BD. Obliga a decidir qué pasa con los tickets abiertos (A-16). |
| 4 | Resumen de una línea por ticket | Puede ir en la misma llamada como campo extra del esquema. Hay que comprobar que no empeora la precisión. |
| 5 | Actualización en tiempo real | Supabase Realtime combinado con RLS añade complejidad y aporta poco a lo que se evalúa. |

## 5. Fuera de alcance

El enunciado no pide nada de esto; conviene mencionarlo en «qué harías con más tiempo» en lugar de construirlo:

- Ingesta real de un buzón (IMAP o webhooks) y respuesta a clientes desde la aplicación.
- Adjuntos, hilos de conversación y notificaciones.
- Prioridad o SLA. El caso de negocio menciona la urgencia de las incidencias con viajeros en destino, pero no hay requisito asociado.
- Registro público de usuarios.
