# DOMAIN_MODEL: entidades, conceptos y reglas de negocio

| | |
| --- | --- |
| Estado | Borrador v1.1, 19/12/2026 (alineadas RN-07, RN-15 y RN-16; terminología de «manual»; INV-05) |
| Fuentes | Enunciado §2, §3, §4, §7; `analisis/02`, `analisis/04`, `analisis/06` |
| Documentos relacionados | [FUNCTIONAL_REQUIREMENTS](FUNCTIONAL_REQUIREMENTS.md) · [DATA_MODEL](DATA_MODEL.md) · [AI_SPECIFICATION](AI_SPECIFICATION.md) |

El dominio gira en torno a un único agregado, el **Ticket**, que nace de un correo, pasa por una clasificación y recorre un flujo de trabajo. Todo cambio sobre él genera un **Evento** inmutable.

## 1. Glosario

| Término | Definición |
| --- | --- |
| Correo de origen | Texto que llega a soporte: remitente (nombre y email), asunto, cuerpo y fecha de recepción. Es inmutable. |
| Ticket | Unidad de trabajo creada a partir de un correo de origen. |
| Origen del ticket | Cómo entró el ticket: `email` si viene del pool importado; `manual_entry` si es un alta manual. Es un atributo del ticket, no del correo. |
| Alta manual | Creación de un ticket por el administrador desde el formulario (origen `manual_entry`). El ticket se clasifica con el LLM igual que uno importado. |
| Categoría | Uno de los cuatro equipos de soporte. Cerrada: no existe «Otros». |
| Responsable | Persona dueña de una categoría. Recibe todos sus tickets. |
| Administrador | Persona que supervisa todos los tickets y corrige clasificaciones. |
| Clasificación | Decisión sobre la categoría inicial de un ticket. Por defecto la propone el LLM; si el ticket sigue sin clasificar, el administrador puede hacer una asignación manual. |
| Origen de la clasificación | Quién fijó la categoría inicial: `llm` o `manual_assignment`. Una corrección posterior no lo cambia. |
| Asignación manual | Categoría que el administrador fija a mano en un ticket sin clasificar (origen de la clasificación `manual_assignment`). No tiene categoría del modelo, confianza ni motivo. |
| Categoría del modelo | La que propuso el LLM. No cambia nunca, aunque se corrija la categoría vigente. |
| Categoría vigente | La que manda en la asignación. Coincide con la del modelo salvo corrección. |
| Confianza | Número en [0, 1] que el LLM devuelve con su propuesta. |
| Motivo | Explicación breve, en español, de por qué el LLM eligió la categoría. |
| Sin clasificar | Ticket sin categoría vigente: pendiente de clasificar o con la clasificación fallida. No tiene responsable ni estado de trabajo. |
| Baja confianza | Ticket clasificado por el LLM con confianza menor que el umbral y aún no revisado por el administrador. |
| Revisión | Acción del administrador que confirma o corrige la categoría de un ticket. Quita la señal de baja confianza. |
| Corrección | Cambio de la categoría vigente por el administrador. Reasigna el ticket. |
| Reasignado | Marca que ve el nuevo responsable en un ticket que le llega por corrección, hasta que lo abre o lo mueve. |
| Estado de trabajo | Columna del kanban: Nuevo, En curso, Esperando al cliente o Resuelto. |
| Evento | Registro inmutable de algo que le pasó a un ticket: quién, cuándo, qué cambió. |

**«Manual» no se usa a secas.** «Alta manual» se refiere a cómo entró el ticket y «asignación manual» a cómo se fijó su categoría inicial. Son independientes: un alta manual se clasifica normalmente con el LLM. En código, base de datos y logs se usan siempre los códigos `manual_entry` y `manual_assignment`.

## 2. Categorías

| Código | Nombre | Qué cubre | Responsable |
| --- | --- | --- | --- |
| `reservas` | Reservas y modificaciones | Crear, modificar, cancelar o confirmar una reserva **antes del viaje**: fechas, nombres, ocupación, régimen, peticiones especiales, bonos, grupos. | Lucía Ferrer |
| `facturacion` | Facturación y pagos | Facturas, cargos, reembolsos, extractos, comisiones, crédito y forma de pago. | Marc Oliver |
| `incidencias` | Incidencias en destino | Fallos del servicio del proveedor **durante el viaje o después**: el hotel no tiene la reserva, overbooking, habitación distinta, traslado que no aparece, reclamaciones por la estancia. | Irene Salas |
| `acceso` | Acceso y soporte técnico | Problemas con la plataforma: acceso al portal, usuarios y permisos, errores del portal o de la API, credenciales e integraciones. | Dani Pons |

### 2.1 Reglas de desempate

Cuando un correo encaja en dos categorías, se asigna al equipo que tiene que actuar **primero** para desbloquear al cliente (§2). Estas cuatro reglas concretan ese criterio y salen de las definiciones de la tabla:

1. **Frontera temporal.** Si el viaje aún no ha empezado, la gestión de la reserva es `reservas`, aunque el hotel no la encuentre. Durante o después del viaje, `incidencias`.
2. **Operación frente a fallo.** Si el cliente pide una operación sobre una reserva concreta que el equipo puede hacer por él, va a ese equipo. Si reporta un fallo del portal o de la API sin pedir esa operación, va a `acceso`.
3. **El dinero como consecuencia.** Reembolsos, compensaciones o pagos que dependen de resolver antes una incidencia o una gestión van al equipo de esa gestión. `facturacion` cuando lo único pendiente es dinero o documentación contable.
4. **Las palabras no deciden.** «Precio», «gastos», «cancelar» o «bono» aparecen en las cuatro categorías; decide la acción que se pide.

## 3. Modelo de entidades

```mermaid
classDiagram
    direction LR
    class Usuario {
        id
        nombre
        rol: admin | owner
    }
    class Categoria {
        codigo
        nombre
    }
    class Ticket {
        id
        origen: email | manual_entry
        idExterno
        correo: CorreoDeOrigen
        estadoClasificacion
        origenClasificacion: llm | manual_assignment
        categoriaVigente
        categoriaModelo
        clasificacionLLM: ClasificacionLLM
        estadoTrabajo
        revision: Revision
        reasignadoSinVer
    }
    class CorreoDeOrigen {
        <<value object>>
        nombreRemitente
        emailRemitente
        asunto
        cuerpo
        recibidoEn
    }
    class ClasificacionLLM {
        <<value object>>
        categoria
        confianza
        motivo
        modelo
        versionPrompt
        clasificadoEn
    }
    class Revision {
        <<value object>>
        revisadoPor
        revisadoEn
    }
    class Evento {
        tipo
        actor
        valoresAnteriores
        valoresNuevos
        fecha
    }
    Categoria "0..*" --> "1" Usuario : responsable
    Ticket "0..*" --> "0..1" Categoria : vigente
    Ticket "0..*" --> "0..1" Usuario : asignado a
    Ticket "1" *-- "1..*" Evento : historial
    Evento "0..*" --> "0..1" Usuario : actor
```

| Entidad | Identidad | Ciclo de vida |
| --- | --- | --- |
| Usuario | Id de Supabase Auth | Creado por el seed. La aplicación no crea ni borra usuarios. |
| Categoría | Código estable | Creadas por el seed. Solo cambia su responsable (opcional RF-42). |
| Ticket | UUID; los del pool además tienen `idExterno` único | Nunca se borra. Cambia por los comandos de la sección 5. `origen` e `idExterno` son atributos del ticket y se fijan al crearlo. |
| Evento | Secuencial | Solo se inserta. No se edita ni se borra. |

## 4. Ciclos de vida

### 4.1 Clasificación

```mermaid
stateDiagram-v2
    [*] --> Pendiente : ticket creado
    Pendiente --> Clasificado : LLM válido
    Pendiente --> Fallido : 3 intentos sin éxito
    Fallido --> Clasificado : reintento válido
    Fallido --> Fallido : reintento sin éxito
    Pendiente --> Clasificado : asignación manual
    Fallido --> Clasificado : asignación manual
    Clasificado --> Clasificado : corrección
```

«Sin clasificar» es la etiqueta de interfaz para Pendiente y Fallido. Un ticket clasificado no vuelve a estar sin clasificar.

### 4.2 Trabajo

```mermaid
stateDiagram-v2
    [*] --> Nuevo : al clasificarse
    Nuevo --> EnCurso
    EnCurso --> EsperandoCliente
    EsperandoCliente --> EnCurso
    EnCurso --> Resuelto
    EsperandoCliente --> Resuelto
    Resuelto --> EnCurso : reapertura
    Resuelto --> Nuevo : reapertura
    Nuevo --> Resuelto
    Nuevo --> EsperandoCliente
```

Se permite cualquier transición entre los cuatro estados (A-11); el diagrama muestra las habituales. Solo existe estado de trabajo cuando el ticket está clasificado.

## 5. Comandos

| Comando | Actor | Precondiciones | Efectos | Evento |
| --- | --- | --- | --- | --- |
| Importar correos | Administrador o script | Fichero válido | Crea un ticket pendiente por cada `idExterno` nuevo; omite los existentes. Después clasifica los pendientes del pool. | `created` por ticket nuevo |
| Dar de alta un ticket (alta manual) | Administrador | Campos válidos | Crea un ticket pendiente con origen `manual_entry` y lo clasifica con el LLM. | `created` |
| Clasificar | Sistema | Ticket pendiente o fallido | Éxito: categoría vigente = categoría del modelo, confianza, motivo, modelo, versión de prompt, responsable = responsable actual de la categoría, estado Nuevo. Fallo definitivo: Fallido, intentos + 1, último error. | `classified` o `classification_failed` |
| Reintentar clasificación | Administrador | Ticket sin clasificar | Lanza Clasificar. | El de Clasificar |
| Asignar categoría a mano (asignación manual) | Administrador | Ticket sin clasificar (Pendiente o Fallido) | Categoría vigente elegida, origen de la clasificación `manual_assignment`, sin categoría del modelo ni confianza, responsable de la categoría, estado Nuevo. | `category_assigned` |
| Corregir categoría | Administrador | Ticket clasificado; categoría distinta de la vigente; si está Resuelto, una opción: mantener, reabrir en En curso o reabrir en Nuevo | Categoría vigente nueva; responsable de la nueva categoría; el estado de trabajo no cambia, salvo que el ticket esté Resuelto y el administrador elija reabrirlo (RN-16); revisado por y en; marca Reasignado si cambia el responsable. El origen de la clasificación y la categoría del modelo no cambian. | `category_corrected` |
| Confirmar clasificación | Administrador | Clasificado por el LLM y sin revisar | Revisado por y en. | `classification_confirmed` |
| Mover de estado | Responsable del ticket o administrador | Ticket clasificado; estado distinto del actual | Estado nuevo. Si lo mueve el responsable, quita la marca Reasignado. | `status_changed` |
| Marcar como visto | Responsable del ticket | Ticket con marca Reasignado | Quita la marca. | Ninguno |

Si dos comandos compiten sobre el mismo ticket (por ejemplo, dos clasificaciones simultáneas o una asignación manual durante un reintento), gana el primero que confirma su transacción; el segundo no encuentra cumplida su precondición y no cambia nada.

## 6. Invariantes

| ID | Invariante |
| --- | --- |
| INV-01 | Un ticket clasificado tiene categoría vigente, responsable y estado de trabajo. Uno sin clasificar no tiene ninguno de los tres. |
| INV-02 | Si el origen de la clasificación es `llm`, existen categoría del modelo, confianza y motivo. Si es `manual_assignment`, no existe ninguno. |
| INV-03 | La categoría del modelo, una vez fijada, no cambia. |
| INV-04 | La confianza está en [0, 1]. |
| INV-05 | El correo de origen (nombre y email del remitente, asunto, cuerpo y fecha de recepción) es inmutable. Los atributos del ticket `origen` e `idExterno` tampoco cambian después de crearlo. |
| INV-06 | Cada `idExterno` del pool genera como máximo un ticket. |
| INV-07 | El responsable se calcula a partir de la categoría en el momento de clasificar o corregir. Cambiar después el responsable de una categoría no mueve los tickets existentes. |
| INV-08 | Todo cambio de clasificación, categoría, responsable o estado genera exactamente un evento, en la misma transacción. |
| INV-09 | Los eventos no se modifican ni se borran. |
| INV-10 | Un ticket tiene baja confianza si y solo si lo clasificó el LLM, su confianza es menor que el umbral y no ha sido revisado. |
| INV-11 | La marca Reasignado solo existe en tickets clasificados. |

## 7. Eventos

| Tipo | Cuándo | Actor | Datos anteriores y nuevos |
| --- | --- | --- | --- |
| `created` | Se crea el ticket | Sistema (importación) o administrador (alta manual) | Origen |
| `classified` | El LLM clasifica | Sistema | Categoría, responsable, estado Nuevo, confianza, modelo |
| `classification_failed` | Se agotan los intentos | Sistema | Tipo de error e intentos; nunca la respuesta inválida |
| `category_assigned` | Asignación manual de un ticket sin clasificar | Administrador | Categoría, responsable, estado Nuevo |
| `category_corrected` | Corrección | Administrador | Categoría, responsable y, si se reabre, estado |
| `classification_confirmed` | Confirmación | Administrador | Ninguno |
| `status_changed` | Cambio de estado | Responsable o administrador | Estado |

## 8. Reglas de negocio

| ID | Regla | Dónde se cumple |
| --- | --- | --- |
| RN-01 | Exactamente cuatro categorías cerradas; el modelo siempre elige una. | Esquema de salida; FK a categorías |
| RN-02 | Cada categoría tiene un único responsable. | `categories.owner_id NOT NULL` |
| RN-03 | Doble categoría: el equipo que actúa primero. | Prompt (sección 2.1) |
| RN-04 | Antes del viaje, Reservas; durante o después, Incidencias. | Prompt (sección 2.1) |
| RN-05 | Todo ticket recién clasificado entra en Nuevo. | Comandos Clasificar y Asignar a mano |
| RN-06 | «Sin clasificar» no es una columna del kanban. | INV-01 |
| RN-07 | La clasificación inicial la propone el LLM por defecto en todo ticket nuevo, también en las altas manuales; nadie elige la categoría al crear un ticket. La única excepción es la asignación manual de un ticket que sigue sin clasificar (RN-14). | Comandos de creación (lanzan Clasificar); comando Asignar a mano |
| RN-08 | Solo el administrador corrige; se conserva la categoría del modelo. | Comando Corregir; INV-03 |
| RN-09 | Una respuesta que no cumple el esquema es un fallo y no se guarda. | Clasificar |
| RN-10 | El contenido del correo nunca altera el comportamiento del clasificador. | [AI_SPECIFICATION](AI_SPECIFICATION.md) |
| RN-11 | El responsable ve y mueve solo sus tickets; el administrador, todos. | [SECURITY_SPEC](SECURITY_SPEC.md) |
| RN-12 | Un correo del pool genera como máximo un ticket. | INV-06 |
| RN-13 | Todo ticket clasificado se asigna; la baja confianza se señala hasta la revisión. | INV-10 |
| RN-14 | El administrador puede asignar a mano un ticket sin clasificar (Pendiente o Fallido). Es la excepción a RN-07. | Comando Asignar a mano; INV-02 |
| RN-15 | Corregir la categoría conserva el estado de trabajo, salvo reapertura explícita de un ticket Resuelto (RN-16). Toda corrección se audita. | Comando Corregir; INV-08 |
| RN-16 | Corregir un ticket Resuelto exige elegir de forma explícita entre mantenerlo en Resuelto o reabrirlo en En curso o en Nuevo (preseleccionada). Cancelar no cambia nada. Es la única excepción a RN-15. | Comando Corregir |
