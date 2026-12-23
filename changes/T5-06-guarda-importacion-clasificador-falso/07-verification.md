# Verificación y revisión · T5-06 · El script de importación rechaza el clasificador falso fuera de local

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify T5-06`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 29.6 |
| lint | `npm run lint` | ok | 44.8 |
| format | `npm run format:check` | ok | 27.2 |
| unit | `npm run test:unit` | ok | 137 |
| db | `npm run test:db -- tests/db/tickets/import-cli.test.ts` | ok | 191.3 |
| e2e | `npm run test:e2e` | no aplica | 0 |
| build | `npm run build` | ok | 56.4 |
| audit | `npm audit --audit-level=high` | ok | 17 |
| harness-tests | `node --test (sin pruebas afectadas)` | no aplica | 0 |
| harness | `node scripts/harness/cli.ts check --change T5-06` | ok | 7.6 |

Commit verificado: `18f0478c8f8a` · Árbol limpio: sí · Fecha (UTC): 2026-12-23T01:44:42Z
<!-- harness:gates:end -->

## 2. Criterios de aceptación

Todas las pruebas son unitarias y corren en el gate `unit` (1015 pruebas en verde en la última ejecución, ver §1).

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| CA-1 | TP-24 `import-emails.test.ts` «con fake y una base que no es local sale con 2…» y «el pool no se lee…» | pasa | gate unit |
| CA-2 | TP-24 `import-emails.test.ts` «con fake y una base local no cambia nada»; TP-24 `local-target.test.ts` | pasa | gate unit |
| CA-3 | TP-24 `import-emails.test.ts` «con live y una base remota la guarda no interviene» | pasa | gate unit |
| CA-4 | TP-24 `local-target.test.ts` «los hosts que se parecen…» y «una cadena que no se puede interpretar…» | pasa | gate unit |
| CA-5 | TP-24 `import-emails.test.ts` «el README y la cabecera del script documentan la guarda…» | pasa | gate unit |
| CA-6 | AT-04 `import-emails.test.ts` «el destino se imprime antes de llamar al servicio…» (pasa a `live`, mismas aserciones) | pasa | gate unit |

## 3. Definition of Done

### §2 Lista común

- Alcance: cumple. Los seis CA de `03-spec.md`; sin migraciones; `docs/` sin cambios (CHG-013 ya dejó TP-24 y la frase de ARCHITECTURE §5.1).
- Calidad: cumple. Typecheck, lint y formato en verde; sin `any` ni `console`; sin dependencias nuevas; identificadores en inglés y mensajes en español.
- Pruebas: cumple. Cada prueba empieza por su id; hay casos de fallo (host parecido, URL no interpretable); la única prueba de otra tarea que cambia es la de AT-04 (CA-6), con sus aserciones intactas; ninguna usa el modelo real ni secretos (las claves de las pruebas son literales de prueba).
- Seguridad: cumple. El mensaje de rechazo no imprime valores (comprobado en la prueba de CA-1); sin secretos ni contenido de correos en logs.
- Integración: PR con la plantilla y CI en verde pendientes del cierre; revisión de código por un subagente distinto del implementador (§4).

### §3.5 Scripts

- Sin `server-only` ni `next/*`: cumple (`local-target.ts` no importa nada).
- Idempotente y código de salida distinto de 0 si falla: cumple; la guarda devuelve 2 y no escribe nada.
- Documentado en el README con su comando `npm run`: cumple (CA-5, comprobado por TP-24).

## 4. Revisión de código

Veredicto: aprobado (code-reviewer, sin bloqueantes ni importantes).

- M1 (menor, aceptada): la prueba de documentación lee la cabecera del script con `slice(0, 900)`; si la cabecera crece, habrá que ampliarlo. No se cambia ahora para no repetir la verificación.
- M2 (menor, aceptada): faltan en la tabla de P1 los esquemas `ftp://localhost` y `file://localhost/x` y `http://localhost:54321@evil.example`; el código los rechaza por el protocolo y por la semántica de `new URL`. Se anota como mejora sin cambio de comportamiento.

## 5. Revisión de seguridad

No aplica: `security_review: not-required` (el cambio no toca base de datos, sesión, Server Actions ni el clasificador; DA-2 aprobada con la propuesta). La revisión de código ya comprobó los intentos de saltar la guarda (hosts parecidos, credenciales en la URL, mayúsculas, punto final, IPv6).

## 6. Ficheros fuera del alcance del plan

Ninguno. Aparte de los artefactos del cambio (`changes/`), solo `README.md`, `scripts/import-emails.ts`, `src/server/config/local-target.ts` y las dos pruebas del plan.

Nota sobre la verificación: el `verify` falló dos veces solo en el gate `unit` por agotar el tiempo de pruebas ajenas (auth, proxy, lint, check-bundle-secrets) con la CPU al 100 % por procesos externos; el tercer intento, con la carga más baja y sin cambios de código ni de tiempos, salió en verde.
