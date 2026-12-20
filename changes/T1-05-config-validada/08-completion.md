# Cierre · T1-05 · Configuración validada y `.env.example`

> Fase 8. Documentación, trazabilidad y estado del proyecto al día.

## 1. Resumen

La aplicación valida toda su configuración al arrancar y no arranca si falla, con un mensaje que nombra cada variable y nunca su valor. Las funciones de `src/server/config/schema.ts` (contrato C-03, congelado en ARCHITECTURE §7.1) las usan también los scripts, y `src/server/config/index.ts` (con `server-only`) las sirve a la aplicación. `.env.example` queda protegido por una prueba y las pruebas E2E arrancan la app con el clasificador falso.

## 2. Documentación actualizada

- `docs/ARCHITECTURE.md` v1.5: §7 (valores admitidos), §7.1 nueva con C-03 y §4 con los módulos.
- `docs/TEST_PLAN.md` v1.8: TP-21 en §3.2 y §10.
- `docs/TASK_BREAKDOWN.md` v1.7: ficha de T1-05 hecha y con TP-21.
- `README.md`: arranque con `.env.example` y `.env.local`, variables y E2E.
- `.env.example`: solo la cabecera.

## 3. Trazabilidad

RNF-03 → T1-05 → AT-43 (parte de configuración), TP-21. RNF-05 y SEC-08 → T1-05 → TP-15, TP-21. SEC-18 → T1-05 → AT-43. `TRACEABILITY_MATRIX` no cambia: T1-05 ya figura en esas filas y TP-21 no añade requisitos.

## 4. Estado del proyecto

Ficha de T1-05 en TASK_BREAKDOWN con `**Estado:** hecha`. Contribuye a F1 de IMPLEMENTATION_PLAN §3 sin cerrarla (quedan T1-03, T1-06 y T1-10, entre otras). `changes/INDEX.md` regenerado con `index`. C-03 queda congelado al fusionar.

## 5. Desviaciones

1. **CA-6, parte REV.** Su texto pide que `next start` con `fake` y `VERCEL_ENV=production` «termine con código 1», pero DA-6 (aprobada) hace que en un despliegue se lance en lugar de salir. Se ejecutaron los dos casos coherentes con DA-6 (07 §2.1). **Decisión pendiente de Dani:** reescribir CA-6 (cambia los criterios y exige otra aprobación) o aceptar la desviación.
2. **ARCHITECTURE §7.1, regla 9 y tabla de módulos.** No citan `instrumentation-node.ts` (P10), que también lee `process.env`. Documento normativo: solo se edita en specification o planning; se corrige con la decisión 1 o en la consolidación.
3. **Versiones de `docs/`.** CHG-004 pide «pendiente» a un `feature`; T1-05 se escribió antes y sube ARCHITECTURE, TEST_PLAN y TASK_BREAKDOWN. Mismo cuidado: si TEST_PLAN v1.8 choca con T2-01, el segundo en fusionarse sube a v1.9.
4. **Plan ampliado tras la aprobación** (sin cambiar criterios): P8 (DA-6), P9 (tipo de la prueba de P8), P10 (aviso de edge en el build) y P11 (hallazgo S1 de seguridad).

## 6. Trabajo nuevo propuesto

1. **Variables de Supabase en CI para E2E** (T1-06): el job que ejecute E2E necesita `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` y `SUPABASE_SECRET_KEY` de `supabase status`, nunca de un entorno real. Sin ellas la app no arranca (DA-2).
2. **Comprobación en Vercel** (Dani, DP-16): un preview con `SUPABASE_SECRET_KEY` vacía debe responder 500, y uno en `live` sin credencial debe dar `config_error` (07 §5).
3. **Los clientes de Supabase y el clasificador** (T2-07, T2-11, T4-02 y siguientes) deben leer la configuración con `getConfig()` o con las funciones por sección, nunca con `process.env`.
4. Quitar las aserciones `!` y la exclusión `tests/db/schema/**` ya constan en el cierre de T1-04.

## 7. Pull request

Pendiente: se abre cuando Dani confirme el push y el PR. Título propuesto: `feat(config): configuración validada y .env.example [T1-05]`.
