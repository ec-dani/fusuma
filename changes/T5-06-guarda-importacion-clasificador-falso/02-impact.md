# Impact analysis · T5-06 · El script de importación rechaza el clasificador falso fuera de local

> Fase 2. Qué toca el cambio, con ids y secciones concretas. Cada dimensión se responde o se marca «No aplica: <motivo>».

## Requisitos

RF-02 (importación por script) y RF-06 (pool en el entorno entregado): se protegen, no se cambian. La base entregada no puede quedar con clasificaciones falsas que la importación no reclasifica. Sin cambio de RN ni INV.

## Arquitectura

ARCHITECTURE §5.1 (el script ejecuta el mismo servicio) y §7.1 (clasificador falso): CHG-013 ya añadió la frase «no admite `CLASSIFIER_MODE=fake` si la base no es local». La comprobación es una función pura en un módulo propio de `src/server/config/` (sin `server-only` ni `next/*`, porque la usa un script) y el script la llama una vez. No toca capas, `src/server/actions/**` ni el servicio `importEmails`.

## Modelo de datos

No aplica: no hay tablas, funciones ni migraciones.

## Seguridad

SEC-18 (el clasificador falso no puede arrancar en producción, criticidad alta): se completa el caso que `VERCEL_ENV` no cubre, el script ejecutado por terminal. Es una guarda que rechaza antes de leer el pool o crear el cliente de sistema; no entra la clave secreta en ningún sitio nuevo, ni se imprime ningún valor (solo el nombre de las variables). Una URL que no se puede interpretar se trata como no local. Revisión de seguridad no obligatoria (`security_review: not-required`: sin base de datos, sesión, acciones ni clasificador), pero la revisión de código mira especialmente que no haya forma de saltarse el bloqueo (hosts parecidos como `localhost.evil.com`, `127.0.0.1.evil.com`, credenciales en la URL, mayúsculas, puerto).

## Clasificador IA

No aplica: no cambia el contrato C-06, el prompt ni la configuración; solo decide si el script continúa según `config.classifier.mode`.

## Funcionalidades afectadas

Solo el comando `npm run import:emails`: con `fake` y base no local sale con código 2 y un mensaje sin valores, antes de crear el cliente y de leer el pool. AT-04 y las pruebas de `tests/unit/scripts/import-emails.test.ts` siguen en verde: casi todas usan `127.0.0.1`, pero la de «el destino se imprime antes de llamar al servicio» usa una URL remota con `fake` y hay que pasarla a `live` (CA-6); `live` contra cualquier base y `fake` en local no cambian.

## Dependencias y contratos

T5-03 (fusionada, PR 40). CHG-013 en main (PR 45) aporta la ficha, TP-24 y las frases de la documentación. Contratos usados sin cambios: C-03 (esquema de configuración, solo lectura). Puede chocar con CHG-014 (L2), que también edita `scripts/import-emails.ts` (ritmo de importación): por eso la guarda va en un módulo propio con una sola llamada; el conflicto, si lo hay, será de una línea cerca de `parseAppConfig`.

## Riesgos

- Falso negativo (dejar pasar una base remota): se mitiga comparando el host exacto, sin subcadenas, y tratando como no local todo lo que no se pueda interpretar.
- Falso positivo en local: `localhost`, `127.0.0.1` y `[::1]`, con o sin puerto, y con `http` o `https`.
- Conflicto de fusión con CHG-014: ver arriba.

## Skills aplicadas

`sdd-workflow` (ids y referencias de la ficha T5-06, TP-24 y DA-6 de T5-03). `ai-classification` y `supabase-security` consultadas y descartadas: no tocan clasificador ni base de datos.
