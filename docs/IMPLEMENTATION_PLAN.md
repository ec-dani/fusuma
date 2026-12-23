# IMPLEMENTATION_PLAN: fases, orden de ejecución y dependencias

| | |
| --- | --- |
| Estado | Borrador v1.4, 22/12/2026 (CHG-013: DM-11: H7 y dependencias de T8 sin T7-01). v1.3, 19/12/2026 (CHG-001, alcance del MVP: fases, oleadas y ruta crítica del MVP, carriles en [MVP_SCOPE](MVP_SCOPE.md), T3-12 y T6-13, DM-04 en §4.2, `package.json` en §6.4 y excepción de DM-10 en DP-08). v1.2: decisiones de planificación cerradas, salvo DP-11; especificaciones actualizadas |
| Fuentes | [PRODUCT_SPEC](PRODUCT_SPEC.md) · [FUNCTIONAL_REQUIREMENTS](FUNCTIONAL_REQUIREMENTS.md) · [DOMAIN_MODEL](DOMAIN_MODEL.md) · [ARCHITECTURE](ARCHITECTURE.md) · [DATA_MODEL](DATA_MODEL.md) · [AI_SPECIFICATION](AI_SPECIFICATION.md) · [SECURITY_SPEC](SECURITY_SPEC.md) · [ACCEPTANCE_TESTS](ACCEPTANCE_TESTS.md); `analisis/04-decisiones.md` y `analisis/05-riesgos.md` |
| Documentos relacionados | [MVP_SCOPE](MVP_SCOPE.md) · [TASK_BREAKDOWN](TASK_BREAKDOWN.md) · [DEFINITION_OF_DONE](DEFINITION_OF_DONE.md) · [TEST_PLAN](TEST_PLAN.md) · [DEPLOYMENT_PLAN](DEPLOYMENT_PLAN.md) · [TRACEABILITY_MATRIX](TRACEABILITY_MATRIX.md) |

La implementación se hace en ocho fases y 82 tareas del núcleo, más tres opcionales, ordenadas para que ningún agente trabaje sobre un contrato que aún puede cambiar. La base de datos y el clasificador avanzan en paralelo desde el principio, porque el clasificador no toca la base de datos. La precisión, que es lo que más pesa en la evaluación, se mide en la fase 4 y no al final. El MVP, lo que se entrega si el tiempo se acaba, son 77 de esas tareas ([MVP_SCOPE](MVP_SCOPE.md)); las oleadas y la ruta crítica de §6 son las del MVP. Este documento no repite las especificaciones: las cita por identificador.

> **DM-11 (CHG-013).** Las oleadas, la ruta crítica y los carriles de este documento son anteriores a DM-11 ([MVP_SCOPE](MVP_SCOPE.md) §8) y no se recalculan. Las dependencias vigentes son las de [TASK_BREAKDOWN](TASK_BREAKDOWN.md) §2.

## 1. Cómo se usan estos documentos

| Documento | Responde a |
| --- | --- |
| Este | En qué orden se construye, qué puede ir en paralelo, qué contratos se congelan y qué falta decidir. |
| [MVP_SCOPE](MVP_SCOPE.md) | Qué tareas forman el MVP y por qué, en qué orden va lo de fuera, y cómo se reparte el trabajo entre sesiones en paralelo (carriles y etapas). |
| [TASK_BREAKDOWN](TASK_BREAKDOWN.md) | Qué hace cada tarea, de qué depende y cómo se acepta. |
| [DEFINITION_OF_DONE](DEFINITION_OF_DONE.md) | Qué debe cumplir cualquier tarea para cerrarse. |
| [TEST_PLAN](TEST_PLAN.md) | Qué pruebas hay por funcionalidad, en qué nivel y cuándo se ejecutan. |
| [DEPLOYMENT_PLAN](DEPLOYMENT_PLAN.md) | Entornos, migraciones y cómo se pone en producción. |
| [TRACEABILITY_MATRIX](TRACEABILITY_MATRIX.md) | Requisito → tarea → prueba, y el resultado de las verificaciones del plan. |

Desde T1-01 las especificaciones viven en `docs/` del repositorio, y esa copia es la fuente de verdad; la de los ficheros del proyecto queda como archivo. Si una tarea descubre que una especificación está mal o incompleta, se corrige en el mismo PR (o en uno previo) y se sube su versión. Las especificaciones mandan sobre el código.

## 2. Principios y ajustes al roadmap propuesto

El roadmap de ocho fases se mantiene. Estos son los ajustes que propongo, con su motivo:

| # | Ajuste | Motivo |
| --- | --- | --- |
| 1 | **Las pruebas no se dejan para F7.** Cada tarea entrega las suyas ([DEFINITION_OF_DONE](DEFINITION_OF_DONE.md) §2). F7 cierra la suite, mide el clasificador con el pool y audita. | Dejar las pruebas al final acumula defectos sobre contratos ya usados por otras tareas. |
| 2 | **F4 arranca en paralelo con F2.** Solo necesita los tipos de dominio (T3-01). | El clasificador no tiene efectos sobre la base de datos ([AI_SPECIFICATION](AI_SPECIFICATION.md) §1); esperar a F3 alarga la ruta crítica sin motivo. |
| 3 | **La precisión se mide en F4** con el conjunto sintético (T4-13) y con el pool en cuanto el sintético pasa (T7-04). | Es el único criterio cuantitativo de la evaluación (R-05). Descubrir en F7 que no llega obliga a rehacer el prompt con todo lo demás cerrado. |
| 4 | **Esqueleto desplegado en Vercel en F1** (T1-08, DP-01). | Los problemas de build, región o plataforma aparecen el primer día y no el último. |
| 5 | **El login se divide.** Proxy, clientes y acciones en F2 (T2-11 a T2-13); pantalla en F6 (T6-02). | Las pruebas DB y E2E necesitan sesión antes de que exista la interfaz. |
| 6 | **Cada control de seguridad se prueba cuando aparece su riesgo.** AT-36 en F2, cuando entra la clave secreta (T2-14); la auditoría de catálogo TP-04 antes de crear funciones (T2-10). | Una prueba de seguridad escrita al final llega tarde para guiar el diseño. |
| 7 | **El proyecto Supabase de producción se crea al final** (T8-01), en paralelo al cierre de la suite (DM-04). | Supabase Free pausa los proyectos inactivos (R-01); crearlo antes consume la ventana. |
| 8 | **Dependencias de npm instaladas de una vez en T1-02** (DP-15). | Varias tareas en paralelo añadiendo paquetes producen conflictos en `package-lock.json`. |

Tareas que el roadmap no nombraba y que el plan añade: guía para agentes (T1-09), especificaciones al día con las decisiones de planificación (T1-11, ya hecha), clasificador falso como pieza de pruebas (T4-04), elección del modelo como tarea de Dani (T4-12), conjunto sintético (T4-09), arnés de pruebas DB y E2E (T2-08, T6-03), ensayo general con el modelo real (T7-05), copia de los datos de producción (T8-06) y comprobación del día de entrega (T8-09).

## 3. Fases

| Fase | Objetivo | Tareas | Puede empezar cuando | Termina cuando (hito) | Especificaciones principales |
| --- | --- | --- | --- | --- | --- |
| F1 Foundation & tooling | Repositorio, Next.js, lint con reglas de arquitectura, pruebas, CI, configuración, cabeceras y esqueleto desplegado. | T1-01 a T1-11 | Inmediatamente | **H1**: CI obligatorio en verde (typecheck, lint, unit, build, audit) y esqueleto desplegado. | ARCHITECTURE §2, §4, §7 · SECURITY_SPEC §4, §7 |
| F2 Database & authentication | Esquema, RLS, seed, arnés DB, clientes de Supabase, proxy y acciones de sesión. | T2-01 a T2-14 | T1-01 (carril BD) y T1-05 (clientes) | **H2**: `db reset` y seed reproducibles; AT-31, AT-32 (escritura directa), AT-34, AT-35, AT-36 y TP-04 en CI. | DATA_MODEL §2, §3, §6, §7, §8 · SECURITY_SPEC §2, §3 |
| F3 Ticket domain | Tipos de dominio, funciones de usuario y de sistema, vista de resumen, consultas y Server Actions de usuario. | T3-01 a T3-12 | T3-01: tras T1-04 (DM-05). Funciones: tras H2 (T2-10). | **H3**: las funciones de DATA_MODEL §5.1 y §5.2 con sus AT de nivel DB en verde, salvo la opcional y las de T3-04 (`assign_ticket_category` y `confirm_ticket_classification`, fuera del MVP). | DOMAIN_MODEL §5 a §8 · DATA_MODEL §4, §5 |
| F4 AI classification | Contrato, esquema, prompt, clasificador falso y real, reintentos, logs, evaluación y elección del modelo. | T4-01 a T4-13 | T3-01 | **H4**: AT-06, AT-08, AT-09 y AT-43 en verde y AT-38 ≥ 90 % con el modelo elegido. | AI_SPECIFICATION completo |
| F5 Email import pipeline | Servicio de clasificación, importación idempotente, CLI y acciones de administrador. | T5-01 a T5-05 | T3-06, T3-07 y T4-04, T4-06 | **H5**: AT-01 (DB), AT-02, AT-03, AT-04 (U y CLI) y AT-05 con el clasificador falso. | ARCHITECTURE §5.1, §5.2, §9 · RF-01 a RF-06, RF-37 |
| F6 Frontend | Layout, login, kanban, detalle, administración, alta manual y arnés E2E. | T6-01 a T6-13 | T2-12, T2-13, T3-09 | **H6**: pantallas de PRODUCT_SPEC §6 (salvo la opcional) con sus AT E2E del MVP en verde; sin «Confirmar» ni «Asignar categoría» (T6-13, fuera del MVP). | PRODUCT_SPEC §6 · RF-16 a RF-25, RF-31 a RF-36 |
| F7 Integration & quality | Cierre de la suite, auditoría de seguridad, accesibilidad, navegadores, evaluación con el pool y ensayo general. | T7-01 a T7-05 | H6 (T7-04 solo necesita H4; T7-05, T5-03 y T7-04) | **H7**: una ejecución de CI en verde sobre `main` (DM-11, en lugar de T7-01); AT-39 ≥ 45 de 50; ensayo general < 2 min. La auditoría (T7-02) y la accesibilidad con axe (T7-03) quedan fuera del MVP (DM-03). | ACCEPTANCE_TESTS §1 a §9 · SECURITY_SPEC |
| F8 Production deployment | Supabase y Vercel de producción, migraciones, seed, importación, humo y README. | T8-01 a T8-09 | T8-01 a T8-04: en paralelo al resto de tareas (DM-04, DM-11). T8-05: H7 | **H8**: AT-40 en verde sobre la URL pública y lista de ACCEPTANCE_TESTS §10 completa. | [DEPLOYMENT_PLAN](DEPLOYMENT_PLAN.md) · ARCHITECTURE §8 |
| F9 Opcionales | RF-41 a RF-43. | T9-01 a T9-03 | Con el MVP en producción (H8), en el orden de MVP_SCOPE §3.1 (DM-01). T9-03, solo antes de T8-06 | Según PRODUCT_SPEC §4.2 | FUNCTIONAL_REQUIREMENTS §7 |

Las tareas fuera del MVP de F3, F6 y F7 (T3-04, T3-12, T6-13, T7-02 y T7-03) no cuentan para el hito de su fase. Se hacen con el MVP en producción, en el orden de MVP_SCOPE §3.1 (DM-01), igual que F9.

## 4. Dependencias

### 4.1 Entre fases

```mermaid
flowchart LR
    F1[F1 Foundation] --> F2[F2 Database y auth]
    F1 --> T301[T3-01 Tipos de dominio]
    T301 --> F4[F4 AI classification]
    F2 --> F3[F3 Funciones y consultas]
    T301 --> F3
    F3 --> F5[F5 Import pipeline]
    F4 --> F5
    F2 --> F6[F6 Frontend]
    F3 --> F6
    F5 --> F6
    F6 --> F7[F7 Integration y quality]
    F4 --> T704[T7-04 Validación con el pool]
    T704 --> F7
    F7 --> F8[F8 Production]
    F7 -. tras el MVP .-> F9[F9 Opcionales]
```

Las flechas son de fase a fase para leerlo de un vistazo; las dependencias reales son de tarea a tarea y están en [TASK_BREAKDOWN](TASK_BREAKDOWN.md) §2. Ninguna tarea depende de otra de una fase posterior, y el grafo no tiene ciclos ([TRACEABILITY_MATRIX](TRACEABILITY_MATRIX.md) §1). Que lo de fuera del MVP vaya después de producción es un orden (MVP_SCOPE §3.1), no una dependencia.

### 4.2 Dependencias que conviene conocer

| Dependencia | Por qué existe |
| --- | --- |
| T1-04 → T3-01 y T1-10 | Sus pruebas (TP-11 y TP-07) necesitan Vitest; con TDD no se pueden cerrar antes (DM-05). |
| T2-10 → todas las funciones de F3 | TP-04 audita cada función nueva (`SECURITY DEFINER`, `search_path`, privilegios). Debe existir antes de la primera función. |
| T3-01 → T4-01, T4-02 | El enumerado de categorías del esquema del LLM se deriva de los tipos de dominio (AI_SPECIFICATION §4, «Correspondencia»). |
| T1-10 → T4-03 | TP-13 comprueba que ningún correo del pool está en el prompt; necesita el fichero. |
| T4-03 → T4-09 | Las dos escriben la prueba TP-13; la segunda amplía la de la primera (DM-05). |
| T4-04 → T5-01, T6-03 | El clasificador falso es lo que permite probar la importación y la interfaz sin red ni coste. |
| T6-03 → pantallas de F6 | Toda pantalla entrega su AT en E2E, así que el arnés va antes. Crea las sesiones por API para no depender de la pantalla de login. |
| T6-06 → T6-07 y T6-08; T6-07 → T6-13; T6-09 → T6-10 y T6-11 | Las tareas posteriores rellenan huecos de componente que dejan las primeras, para no editar el mismo fichero en paralelo. |
| T4-13 → T7-04 | El pool solo se mide cuando el sintético está en verde (AI_SPECIFICATION §9). |
| Tareas de interfaz → T8-05 | Producción se prepara en paralelo (T8-01 a T8-04), pero no se despliega hasta que las tareas de las que depende T8-05 están fusionadas y CI está en verde (DM-04, DM-11). |

## 5. Contratos y puntos de congelación

Un contrato es una interfaz que usan tareas distintas de la que lo crea. Se congela al fusionarse la tarea que lo crea. Desde ese momento, cambiarlo exige actualizar primero la especificación que lo define y avisar a las tareas que dependen de él. Ninguna tarea empieza a usar un contrato que aún no está fusionado ([DEFINITION_OF_DONE](DEFINITION_OF_DONE.md) §1).

| Id | Contrato | Lo crea | Lo define | Lo usan |
| --- | --- | --- | --- | --- |
| C-01 | Tablas, tipos, `CHECK` y RLS | T2-02 a T2-06 | DATA_MODEL §2, §3, §6 | Todo F2 en adelante |
| C-02 | Factoría y clientes de pruebas DB | T2-08 | ACCEPTANCE_TESTS §1 | Toda prueba DB y E2E |
| C-03 | Esquema de configuración | T1-05 | ARCHITECTURE §7 | Clientes, clasificador, scripts |
| C-04 | Tipos de dominio, etiquetas y catálogo de errores | T3-01 | DOMAIN_MODEL §1, §2 · DATA_MODEL §2, §5.1 | F3, F4, F6 |
| C-05 | Firma y errores de cada función de Postgres | T3-02 a T3-07 | DATA_MODEL §5.1, §5.2 | Server Actions y servicios |
| C-06 | Contrato del clasificador | T4-01 | AI_SPECIFICATION §1, §7 | F4, F5 |
| C-07 | Programación del clasificador falso | T4-04 | ACCEPTANCE_TESTS §1 | Pruebas U, DB y E2E |
| C-08 | Forma de los datos de lectura | T3-09 | DATA_MODEL §4 | F6 |
| C-09 | Firmas de las Server Actions | T3-10, T3-11, T3-12, T5-04, T5-05 | ARCHITECTURE §1 | F6 |
| C-10 | Informe de importación | T5-02 | RF-37 y DP-10 | T5-03, T5-04, T6-11, T8-06 |

C-01 y C-05 ya están definidos al detalle en DATA_MODEL, así que una tarea de interfaz puede preparar su trabajo leyendo la especificación, pero solo lo fusiona cuando el contrato está en `main`.

## 6. Orden de ejecución y paralelismo

### 6.1 Oleadas

Cada oleada agrupa las tareas que pueden empezar en el mismo momento si sus dependencias se terminan en cuanto pueden. Dentro de una oleada no hay dependencias entre tareas. Una tarea puede empezar más tarde que su oleada sin retrasar el plan, salvo que esté en la ruta crítica. Son las oleadas del MVP con las dependencias de [TASK_BREAKDOWN](TASK_BREAKDOWN.md) v1.5, contando todas las tareas, también las hechas.

| Oleada | Tareas que pueden ejecutarse en paralelo |
| --- | --- |
| 1 | T1-01, T4-12 |
| 2 | T1-02, T1-09, T1-11, T2-01 |
| 3 | T1-03, T1-04, T1-08, T2-02 |
| 4 | T1-05, T1-06, T1-07, T1-10, T2-03, T3-01 |
| 5 | T2-04, T2-07, T4-01 |
| 6 | T2-05, T4-02, T4-03, T4-06 |
| 7 | T2-06, T4-04, T4-05, T4-09 |
| 8 | T2-08, T4-07 |
| 9 | T2-09, T2-10, T2-11, T4-08, T4-11 |
| 10 | T2-12, T2-13, T2-14, T3-02, T3-03, T3-05, T3-06, T3-07, T3-08, T4-10 |
| 11 | T3-09, T3-10, T3-11, T4-13, T5-01, T6-01, T6-03 |
| 12 | T5-02, T5-05, T6-02, T6-04, T6-06, T6-09, T7-04 |
| 13 | T5-03, T5-04, T6-05, T6-08, T6-10, T6-12 |
| 14 | T6-07, T6-11, T7-05 |
| 15 | T7-01, T8-01 |
| 16 | T8-02, T8-04 |
| 17 | T8-03 |
| 18 | T8-05 |
| 19 | T8-06 |
| 20 | T8-07 |
| 21 | T8-08 |
| 22 | T8-09 |

Las ocho tareas fuera del MVP (T3-04, T3-12, T6-13, T7-02, T7-03 y T9-01 a T9-03) no están en las oleadas: se abren con el MVP en producción, en el orden de MVP_SCOPE §3.1. Las oleadas no dicen quién hace cada tarea; eso lo dicen los carriles (§6.3).

### 6.2 Ruta crítica

T1-01 → T2-01 → T2-02 → T2-03 → T2-04 → T2-05 → T2-06 → T2-08 → T2-10 → T3-07 → T5-01 → T5-02 → T5-04 → T6-07 → T8-01 → T8-02 → T8-03 → T8-05 → T8-06 → T8-07 → T8-08 → T8-09

Son 22 tareas. Contando S como ½ y M como 1 unidad de trabajo, la ruta crítica del MVP suma 14,5 unidades (14 sin T1-01, ya hecha) frente a 49 de esfuerzo total del MVP (47 pendientes), así que el paralelismo útil ronda 3 personas o agentes a la vez. Más de 4 agentes simultáneos no acortan el plan y aumentan el coste de coordinación. Los tamaños son cotas superiores; sirven para comparar, no para fechar. MVP_SCOPE §5 compara la ruta con y sin los ajustes del MVP, lista las tareas casi críticas y explica por qué las puertas de aprobación pesan más que las unidades (DM-10).

Lo que dice la ruta crítica:

- **El carril de base de datos manda** (T2-01 a T2-10). Son migraciones encadenadas por naturaleza. Conviene que las haga un solo agente seguido y que sea lo primero que arranque. T2-01 a T2-06 van en dos cambios agrupados (DM-10, TASK_BREAKDOWN §1).
- **F8 es una cadena de pasos cortos** que dependen de cuentas de Dani. Su duración real depende de que Dani esté disponible, no del tamaño de las tareas.
- **El clasificador no está en la ruta crítica** gracias al ajuste 2 del §2. Tiene holgura para iterar el prompt si AT-38 no llega a la primera.

### 6.3 Carriles recomendados

Los carriles y las etapas están en MVP_SCOPE §6.3 y §6.4 (DM-09): tres sesiones permanentes, L1 (base de datos e ingesta: la ruta crítica hasta T6-07, y después T7-01), L2 (clasificador, SQL de sistema y administración) y L3 (plataforma, sesión y tablero), y una cuarta temporal, L4 (funciones de usuario, detalle y alta), desde que T2-10 está en `main` hasta acabar la interfaz. F8 y las cuentas son de Dani. Sustituyen a los carriles A a E de la v1.2 de este documento.

### 6.4 Paralelismo seguro

Dos tareas de la misma oleada se pueden ejecutar a la vez si no tocan el mismo fichero. Los puntos de choque previsibles y cómo se evitan (MVP_SCOPE §6.5 los detalla por carril):

| Punto de choque | Tareas | Cómo se evita |
| --- | --- | --- |
| `package.json` y `package-lock.json` | Cualquiera | Todas las dependencias se instalan en T1-02 (DP-15). Una dependencia nueva va en un PR propio, pequeño, que se fusiona antes. |
| `package.json` (`scripts`) | T1-03, T1-04, T2-07, T4-10, T5-03 | Una línea por tarea. Si choca al rebasar, se conservan las dos líneas. |
| `supabase/migrations/` | T2-02 a T2-06, T3-02 a T3-08 | Un fichero nuevo por tarea, nunca se edita uno fusionado (DP-02). Antes de fusionar, se rebasa sobre `main` y se ejecuta `supabase db reset`. |
| Tipos de dominio y catálogo de errores | F3, F4, F6 | Se congelan en T3-01 (C-04) con todos los códigos de DATA_MODEL §5.1. |
| Página de detalle | T6-07, T6-08, T6-13 | T6-06 deja huecos de componente; cada tarea rellena el suyo. T6-13 rellena el que deja T6-07. |
| Página `/admin` | T6-10, T6-11 | T6-09 deja huecos de componente. |
| Server Actions | T3-10, T3-11, T3-12, T5-04, T5-05 | Un fichero de acciones por tarea. |
| Utilidades de pruebas | Todas las de DB y E2E | Se congelan en T2-08 y T6-03 (C-02). Ampliarlas es una tarea pequeña previa, no un cambio dentro de otra tarea. |

Pares que **no** se deben paralelizar aunque el grafo lo permita: T2-02 a T2-06 entre sí (mismo esquema, orden de migraciones; van en los cambios agrupados de DM-10) y T4-13 con T7-04 (el segundo solo se lanza si el primero está en verde).

## 7. Riesgos de implementación

Complementan el registro R-01 a R-16 de `analisis/05-riesgos.md`; donde coinciden, se cita. Los riesgos propios del MVP y del trabajo en carriles (MR-01 a MR-04) están en MVP_SCOPE §7.

| Id | Riesgo | Prob. | Impacto | Mitigación en el plan |
| --- | --- | --- | --- | --- |
| IR-01 | Agentes en paralelo trabajan sobre contratos que cambian. | Media | Alto | Contratos congelados (§5) y condición de inicio de DEFINITION_OF_DONE §1. |
| IR-02 | La precisión no llega a la meta y se descubre tarde (R-05). | Media | Alto | T4-13 en F4; T7-04 en cuanto pasa el sintético; máximo de iteraciones antes de escalar a Dani. |
| IR-03 | Sobreajuste del prompt al pool (R-06). | Media | Alto | TP-13; casos sintéticos revisados por Dani (DP-14); el pool se mide una vez. |
| IR-04 | Conflictos en `package-lock.json` y en migraciones. | Alta | Medio | DP-15 y DP-02; regla de rebase y `db reset` antes de fusionar. |
| IR-05 | `server-only` hace fallar los scripts, porque lanza un error fuera de un entorno de React Server Components. | Alta | Medio | Configuración en dos módulos (T1-05); los scripts construyen su propio cliente (T2-07, T5-03); regla de lint (T1-03). |
| IR-06 | `CLASSIFIER_MODE=fake` se rechaza también en las pruebas E2E, porque `next start` fija `NODE_ENV=production`. | Alta | Medio | DP-04. |
| IR-07 | La precarga de enlaces marca un ticket como visto sin que el responsable lo abra. | Media | Bajo | Marcado desde el cliente al montar (T6-06) y TP-16. |
| IR-08 | Pruebas E2E inestables con arrastrar y soltar. | Media | Medio | Las AT de movimiento usan también el menú de teclado (AT-21); trazas en fallo; ningún reintento automático que oculte la inestabilidad. |
| IR-09 | Latencia entre Vercel (`iad1` por defecto) y Supabase en la UE en cada consulta. | Alta | Medio | DP-11: funciones de Vercel en la región disponible más cercana a la de Supabase, sea cual sea (VER-05). |
| IR-10 | El proyecto Supabase de producción se pausa (R-01). | Media | Crítico | Creación tardía (T8-01), comprobación del día de entrega (T8-09) y nota en el README y en el correo de entrega (DP-13). Fusuma revisará antes de 7 días. |
| IR-11 | La importación desde `/admin` supera el tiempo de la función o se corta (R-09). | Baja | Medio | `maxDuration = 300` (T5-04); servicio reanudable (T5-02); CLI como alternativa (T5-03). |
| IR-12 | Cambios de API en AI SDK 7 (R-14). | Media | Bajo | Versión exacta (T1-02); el PR de T4-05 enlaza la documentación de esa versión; el contrato C-06 aísla el SDK. |
| IR-13 | Supabase Free no hace copias de seguridad; un error en producción pierde los datos. | Baja | Alto | DP-12: volcado tras importar ([DEPLOYMENT_PLAN](DEPLOYMENT_PLAN.md) §4.4). |
| IR-14 | Gasto del modelo por evaluaciones repetidas. | Baja | Bajo | Límite de iteraciones (T4-13, T7-04) y VER-03. Una pasada del pool cuesta de 0,02 a 0,76 USD según el modelo (AI_SPECIFICATION §2.2). |
| IR-15 | Las migraciones de F2 no tienen pruebas propias hasta T2-10. | Alta | Bajo | Excepción acotada en DEFINITION_OF_DONE §4.1: T2-10 es la tarea siguiente del carril y bloquea F3. |
| IR-16 | El token OIDC descargado con `vercel env pull` caduca a las 12 horas (AI_SPECIFICATION §2.1) y corta una evaluación larga. | Media | Bajo | En local y en scripts se usa `AI_GATEWAY_API_KEY`. |

## 8. Inconsistencias encontradas en las especificaciones

Al planificar aparecieron seis puntos en los que las especificaciones se contradicen o no bastan para implementar. Los seis están resueltos: Dani aceptó la decisión de §9 correspondiente y las especificaciones ya están corregidas (T1-11). Ninguno cambia el alcance.

| Id | Dónde | Problema | Decisión |
| --- | --- | --- | --- |
| IC-01 | DATA_MODEL §8 | La migración `rls` (3.ª) crea políticas que llaman a `private.is_admin()`, pero esa función se crea en la migración `functions` (4.ª). Postgres rechaza una política que llama a una función inexistente, así que `db reset` fallaría. | DP-03 |
| IC-02 | AT-43 frente a ACCEPTANCE_TESTS §1 | AT-43 exige que `CLASSIFIER_MODE=fake` no arranque «en producción», y las pruebas E2E usan el modo falso sobre `next start`, que fija `NODE_ENV=production`. Si «producción» se lee como `NODE_ENV`, las E2E no pueden arrancar. | DP-04 |
| IC-03 | SECURITY_SPEC §3.3 frente a ARCHITECTURE §1 y §6 | SECURITY_SPEC dice que `proxy.ts` redirige «a la pantalla del rol»; ARCHITECTURE solo le asigna refrescar la sesión y enviar a `/login`. Redirigir por rol en el proxy obliga a leer `profiles` en cada petición. | DP-05 |
| IC-04 | AT-40 frente a RF-37 | AT-40 comprueba que la importación tardó menos de 2 minutos «según su informe», pero el informe de RF-37 no incluye la duración. | DP-10 |
| IC-05 | SECURITY_SPEC | Los controles no tienen identificadores, así que no se pueden trazar a tareas y pruebas. | DP-09 |
| IC-06 | DATA_MODEL §5.1 | No define qué hace `mark_ticket_seen` si la llama el administrador. | DP-17 |

## 9. Decisiones de planificación

Las decisiones del alcance del MVP (DM-01 a DM-10) están en MVP_SCOPE §8; CHG-001 las aplica a este documento y al backlog.

**Estado a 19/12/2026:** Dani aceptó todas las propuestas. Quedan dos matices: DP-11 (región) sigue abierta hasta el despliegue por diseño, y DP-13 se cierra sin mecanismo para mantener activo el proyecto, solo con una nota. Las que modificaban una especificación ya están aplicadas (T1-11, hecha).

| Id | Tema | Decisión | Alternativa descartada | Tareas | Especificación actualizada |
| --- | --- | --- | --- | --- | --- |
| DP-01 | Desplegar un esqueleto en F1 | **Sí**, sin secretos ni base de datos. | Primer despliegue en F8, como el roadmap. | T1-08 | Ninguna |
| DP-02 | Granularidad de las migraciones | **Un fichero por tarea**, respetando el orden lógico tipos → tablas → RLS → funciones → vistas. | Los cinco ficheros de DATA_MODEL §8, editados por varias tareas. | T2-02 a T2-06, T3-02 a T3-08 | DATA_MODEL §8 (v1.2) |
| DP-03 | Orden de `private.is_admin()` (IC-01) | **Crear el esquema `private` y sus auxiliares en la migración de RLS**, antes de las políticas. | Una migración propia entre `tables` y `rls`. | T2-06 | DATA_MODEL §8 (v1.2) |
| DP-04 | Qué es «producción» para rechazar el clasificador falso (IC-02) | **`VERCEL_ENV === 'production'`**. | Una variable propia `APP_ENV`; o `NODE_ENV`, que obliga a ejecutar las E2E con `next dev`. | T1-05, T6-03 | ARCHITECTURE §7 (v1.3) y AT-43 (ACCEPTANCE_TESTS v1.4) |
| DP-05 | Redirección por rol (IC-03) | **En la acción de login y en la página `/`**; el proxy solo refresca la sesión y envía a `/login`. | En el proxy, leyendo `profiles` en cada petición. | T2-12, T2-13, T6-01 | SECURITY_SPEC §3.3 (v1.3) y ARCHITECTURE §6 (v1.3) |
| DP-06 | Referencia del pool para AT-39 | **Versionar `tests/fixtures/pool-expected.json`**, generado desde `analisis/06-revision-emails.md`, con una nota que diga que es mi etiquetado y que solo se usa para la medición final. Es transparente y reproducible. | Mantenerlo fuera del repositorio y pasarlo al script por ruta. | T4-10, T7-04 | Ninguna |
| DP-07 | Vistas previas de Vercel | **Solo build**, sin variables ni base de datos. | Un segundo proyecto Supabase Free como staging para las vistas previas; más realista, pero duplica seed y secretos. | T1-08, T8-04 | Ninguna |
| DP-08 | Convención de commits y fusión | **Un PR por tarea, fusión squash** con título `tipo(ámbito): descripción [T?-??]` (Conventional Commits en español). Un commit por tarea en `main` deja un historial legible (RNF-07). Excepción: los dos cambios agrupados de la cadena de base de datos, `T2-01` (T2-01 a T2-03) y `T2-04` (T2-04 a T2-06), con un PR cada uno que cita el id del cambio en el título y el resto de tareas en el cuerpo (DM-10, TASK_BREAKDOWN §1); y, por petición de Dani el 21/12/2026, los cambios `T4-06` (T4-06, T4-04 y T4-03), `T4-05` (T4-05, T4-07 y T4-08) y `T3-06` (T3-06, T3-08 y T4-11) con las mismas reglas. | Fusión con rebase conservando los commits de la rama. | Todas | Ninguna |
| DP-09 | Identificadores de seguridad (IC-05) | **Mover el índice SEC-01 a SEC-19 de TEST_PLAN §4 a SECURITY_SPEC** como fuente, y que TEST_PLAN solo lo cite. | Dejarlo en TEST_PLAN. | T7-02 | SECURITY_SPEC §10 (v1.3) |
| DP-10 | Duración en el informe de importación (IC-04) | **Añadir la duración en milisegundos** al informe. | Medirla aparte con los logs. | T5-02, T6-11, T8-06 | RF-37 (FUNCTIONAL_REQUIREMENTS v1.4) y AT-05 |
| DP-11 | Región | **Abierta hasta el despliegue.** Se elige en T8-01 según dónde permitan desplegar Supabase y Vercel en ese momento. Preferencia: Supabase en Frankfurt (`eu-central-1`) y funciones de Vercel en `fra1`, porque los usuarios están en España y R-16 pide región UE. Lo único fijo: las funciones de Vercel van en la región disponible más cercana a la de Supabase (Hobby admite una sola y por defecto usa `iad1`), y ambas regiones se anotan en el README. | No hay alternativa que decidir ahora: la región es un parámetro del despliegue. | T1-08, T8-01, T8-04, T8-08 | Ninguna: ARCHITECTURE §8 no fija región |
| DP-12 | Copia de los datos de producción | **Volcado `supabase db dump --data-only` tras la importación**, guardado fuera del repositorio. Supabase Free no tiene copias automáticas. | Sin copia; si se pierde, repetir importación (otra llamada por correo y resultados que pueden variar, R-10). | T8-06 | Ninguna |
| DP-13 | Pausa de Supabase durante la evaluación (R-01) | **Decidida: sin workflow para mantenerlo activo.** Fusuma revisará antes de los 7 días de inactividad que provocan la pausa. Se sigue D-06 (comprobación el día de la entrega, T8-09) y el riesgo se anota en el README y en el correo de entrega (T8-08). | Workflow diario de GitHub Actions con una petición ligera a Supabase. | T8-08, T8-09 | Ninguna |
| DP-14 | Quién etiqueta los casos sintéticos | **El agente redacta los 32 casos y Dani revisa las etiquetas** antes de T4-13. Las etiquetas definen qué es acertar. | Los escribe Dani. | T4-09 | Ninguna |
| DP-15 | Instalación de dependencias | **Todas en T1-02** con versión exacta. | Cada tarea instala lo suyo. | T1-02 | Ninguna |
| DP-16 | Desde dónde se ejecutan migraciones y seed de producción | **Decidida por Dani el 19/12/2026: desde su máquina**, con un fichero de variables temporal que se borra al terminar ([DEPLOYMENT_PLAN](DEPLOYMENT_PLAN.md) §5). Que Fusuma pueda reproducir el esquema depende de que las migraciones y el seed estén en el repositorio (RNF-02, AT-41), no de desde dónde se lancen. | Descartada: workflow manual de GitHub Actions. | T8-02, T8-03 | Ninguna |
| DP-17 | `mark_ticket_seen` llamada por el administrador (IC-06) | **No hace nada y no da error.** La interfaz no la llama para el administrador. | Devolver `ticket_not_found`. | T3-02 | DATA_MODEL §5.1 (v1.2) |
