# REV-11 · Medición responsive de CHG-016

Fecha: 23/12/2026, sobre el commit `62938e4` (build de producción con `playwright.db.config.ts`, Supabase local y clasificador falso). Lo midió Claude con un script temporal de Playwright fuera del repositorio (abajo).

- **Desborde:** `document.documentElement.scrollWidth - clientWidth` por pantalla, ancho y esquema (`colorScheme` del contexto).
- **Controles < 40 px:** en anchos < 768, botones, campos (salvo casillas y radios), selectores y enlaces de navegación visibles con alto menor de 40 px.
- **Datos:** tickets de la factoría de T2-08 con un asunto y un cuerpo largos sin espacios, uno reasignado, uno sin clasificar y uno resuelto.
- **Sin medir:** `error.tsx`, que solo aparece ante un fallo del servidor; usa la misma tarjeta que `not-found.tsx`.

## Primera medición: desborde del tablero en móvil

```text
REV11 light  360 tablero  desborde=902px controles<40=0
REV11 light  390 tablero  desborde=974px controles<40=0
```

Causa: los paréntesis `sr-only` del recuento (posición absoluta) no tenían un antecesor posicionado y escapaban del carril con desplazamiento. Arreglo: columnas `relative` (commit `62938e4`), con su prueba TP-26.

## Medición final

```text
REV11 light  360 login    desborde=0px controles<40=0
REV11 light  360 404      desborde=0px controles<40=0
REV11 light  360 tablero  desborde=0px controles<40=0
REV11 light  360 admin    desborde=0px controles<40=0
REV11 light  360 alta     desborde=0px controles<40=0
REV11 light  360 detalle  desborde=0px controles<40=0
REV11 light  390 login    desborde=0px controles<40=0
REV11 light  390 404      desborde=0px controles<40=0
REV11 light  390 tablero  desborde=0px controles<40=0
REV11 light  390 admin    desborde=0px controles<40=0
REV11 light  390 alta     desborde=0px controles<40=0
REV11 light  390 detalle  desborde=0px controles<40=0
REV11 light  768 login    desborde=0px controles<40=0
REV11 light  768 404      desborde=0px controles<40=0
REV11 light  768 tablero  desborde=0px controles<40=0
REV11 light  768 admin    desborde=0px controles<40=0
REV11 light  768 alta     desborde=0px controles<40=0
REV11 light  768 detalle  desborde=0px controles<40=0
REV11 light 1024 login    desborde=0px controles<40=0
REV11 light 1024 404      desborde=0px controles<40=0
REV11 light 1024 tablero  desborde=0px controles<40=0
REV11 light 1024 admin    desborde=0px controles<40=0
REV11 light 1024 alta     desborde=0px controles<40=0
REV11 light 1024 detalle  desborde=0px controles<40=0
REV11 light 1280 login    desborde=0px controles<40=0
REV11 light 1280 404      desborde=0px controles<40=0
REV11 light 1280 tablero  desborde=0px controles<40=0
REV11 light 1280 admin    desborde=0px controles<40=0
REV11 light 1280 alta     desborde=0px controles<40=0
REV11 light 1280 detalle  desborde=0px controles<40=0
REV11 light 1440 login    desborde=0px controles<40=0
REV11 light 1440 404      desborde=0px controles<40=0
REV11 light 1440 tablero  desborde=0px controles<40=0
REV11 light 1440 admin    desborde=0px controles<40=0
REV11 light 1440 alta     desborde=0px controles<40=0
REV11 light 1440 detalle  desborde=0px controles<40=0
REV11 dark   360 login    desborde=0px controles<40=0
REV11 dark   360 404      desborde=0px controles<40=0
REV11 dark   360 tablero  desborde=0px controles<40=0
REV11 dark   360 admin    desborde=0px controles<40=0
REV11 dark   360 alta     desborde=0px controles<40=0
REV11 dark   360 detalle  desborde=0px controles<40=0
REV11 dark   390 login    desborde=0px controles<40=0
REV11 dark   390 404      desborde=0px controles<40=0
REV11 dark   390 tablero  desborde=0px controles<40=0
REV11 dark   390 admin    desborde=0px controles<40=0
REV11 dark   390 alta     desborde=0px controles<40=0
REV11 dark   390 detalle  desborde=0px controles<40=0
REV11 dark   768 login    desborde=0px controles<40=0
REV11 dark   768 404      desborde=0px controles<40=0
REV11 dark   768 tablero  desborde=0px controles<40=0
REV11 dark   768 admin    desborde=0px controles<40=0
REV11 dark   768 alta     desborde=0px controles<40=0
REV11 dark   768 detalle  desborde=0px controles<40=0
REV11 dark  1024 login    desborde=0px controles<40=0
REV11 dark  1024 404      desborde=0px controles<40=0
REV11 dark  1024 tablero  desborde=0px controles<40=0
REV11 dark  1024 admin    desborde=0px controles<40=0
REV11 dark  1024 alta     desborde=0px controles<40=0
REV11 dark  1024 detalle  desborde=0px controles<40=0
REV11 dark  1280 login    desborde=0px controles<40=0
REV11 dark  1280 404      desborde=0px controles<40=0
REV11 dark  1280 tablero  desborde=0px controles<40=0
REV11 dark  1280 admin    desborde=0px controles<40=0
REV11 dark  1280 alta     desborde=0px controles<40=0
REV11 dark  1280 detalle  desborde=0px controles<40=0
REV11 dark  1440 login    desborde=0px controles<40=0
REV11 dark  1440 404      desborde=0px controles<40=0
REV11 dark  1440 tablero  desborde=0px controles<40=0
REV11 dark  1440 admin    desborde=0px controles<40=0
REV11 dark  1440 alta     desborde=0px controles<40=0
REV11 dark  1440 detalle  desborde=0px controles<40=0
  2 passed (3.7m)
```

## Script

```ts
import { test, type Page } from "@playwright/test";
import { createTicket } from "D:/Code/FUSUMA/.worktrees/chg-016/tests/db/harness/factory";
import { resetData } from "D:/Code/FUSUMA/.worktrees/chg-016/tests/e2e-db/harness/data";
import { signInAs } from "D:/Code/FUSUMA/.worktrees/chg-016/tests/e2e-db/harness/session";

// REV-11 (CHG-016): desplazamiento horizontal por pantalla, ancho y esquema, y controles < 40 px en móvil.
const WIDTHS = [360, 390, 768, 1024, 1280, 1440];
const LONG = "Asunto muy largo sin espacios: " + "Reservaduplicadaconcargoincorrecto".repeat(4);
let ticketId = "";

test.describe.configure({ mode: "serial" });
test.setTimeout(600_000);
test.beforeAll(async () => {
  resetData();
  const t = await createTicket("llm", { subject: LONG, from_name: "Remitente con un nombre larguísimo de prueba", body: "Hola,\n" + "textosinespacios".repeat(30) + "\nGracias" });
  ticketId = String(t.id);
  await createTicket("reassigned", { subject: "Reasignado y con un asunto bastante largo para ver el recorte a dos líneas" });
  await createTicket("failed", { subject: "Correo sin clasificar" });
  await createTicket("resolved", { subject: "Resuelto" });
});
test.afterAll(() => resetData());

async function measure(page: Page, label: string, width: number, scheme: string) {
  const r = await page.evaluate((w) => {
    const doc = document.documentElement;
    const overflow = doc.scrollWidth - doc.clientWidth;
    const small: string[] = [];
    if (w < 768) {
      for (const el of document.querySelectorAll<HTMLElement>("button, input:not([type=checkbox]):not([type=radio]), select, textarea, nav a")) {
        const box = el.getBoundingClientRect();
        if (box.width === 0 || box.height === 0) continue;
        if (getComputedStyle(el).visibility === "hidden") continue;
        if (box.height < 40) small.push((el.getAttribute("aria-label") ?? el.textContent ?? el.tagName).trim().slice(0, 30) + "=" + Math.round(box.height));
      }
    }
    return { overflow, small };
  }, width);
  console.log(`REV11 ${scheme.padEnd(5)} ${String(width).padStart(4)} ${label.padEnd(8)} desborde=${r.overflow}px controles<40=${r.small.length}${r.small.length ? " [" + r.small.join(", ") + "]" : ""}`);
}

for (const scheme of ["light", "dark"] as const) {
  test(`REV-11 ${scheme}`, async ({ browser }) => {
    for (const width of WIDTHS) {
      const anon = await browser.newContext({ viewport: { width, height: 800 }, colorScheme: scheme });
      const p0 = await anon.newPage();
      await p0.goto("/login"); await measure(p0, "login", width, scheme);
      await p0.goto("/no-existe"); await measure(p0, "404", width, scheme);
      await anon.close();

      const owner = await browser.newContext({ viewport: { width, height: 800 }, colorScheme: scheme });
      await signInAs(owner, "lucia.ferrer@nomadia.example");
      const p1 = await owner.newPage();
      await p1.goto("/board"); await measure(p1, "tablero", width, scheme);
      await owner.close();

      const admin = await browser.newContext({ viewport: { width, height: 800 }, colorScheme: scheme });
      await signInAs(admin, "admin@nomadia.example");
      const p2 = await admin.newPage();
      await p2.goto("/admin"); await measure(p2, "admin", width, scheme);
      await p2.goto("/admin/tickets/new"); await measure(p2, "alta", width, scheme);
      await p2.goto(`/tickets/${ticketId}`); await measure(p2, "detalle", width, scheme);
      await admin.close();
    }
  });
}
```
