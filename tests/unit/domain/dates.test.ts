import { describe, expect, it } from "vitest";

import { formatDate, formatDateTime } from "@/domain/dates";

// Fechas en Europe/Madrid (RNF-12, T6-01): horario de invierno (UTC+1) y de verano (UTC+2).
describe("formatDateTime", () => {
  it("TP-11 formatDateTime muestra 12:00 UTC de enero como 13:00 y de julio como 14:00", () => {
    expect(formatDateTime("2026-01-15T12:00:00Z")).toBe("15/01/2026 13:00");
    expect(formatDateTime("2026-07-15T12:00:00Z")).toBe("15/07/2026 14:00");
    expect(formatDateTime(new Date("2026-07-15T12:00:00Z"))).toBe(
      "15/07/2026 14:00",
    );
  });

  it("TP-11 los instantes a uno y otro lado de los cambios de hora de marzo y octubre de 2026 tienen el desfase correcto", () => {
    // 29/03/2026: a la 01:00 UTC los relojes pasan de las 02:00 a las 03:00.
    expect(formatDateTime("2026-03-29T00:59:00Z")).toBe("29/03/2026 01:59");
    expect(formatDateTime("2026-03-29T01:00:00Z")).toBe("29/03/2026 03:00");
    // 25/10/2026: a la 01:00 UTC los relojes pasan de las 03:00 a las 02:00.
    expect(formatDateTime("2026-10-25T00:59:00Z")).toBe("25/10/2026 02:59");
    expect(formatDateTime("2026-10-25T01:00:00Z")).toBe("25/10/2026 02:00");
  });

  it("TP-11 un instante cerca de la medianoche cambia de día en Madrid", () => {
    expect(formatDateTime("2026-12-31T23:30:00Z")).toBe("01/01/2027 00:30");
  });

  it("TP-11 un valor no válido devuelve —", () => {
    for (const value of ["", "no es una fecha", "2026-13-45T99:00:00Z"]) {
      expect(formatDateTime(value)).toBe("—");
    }
    expect(formatDateTime(new Date("nada"))).toBe("—");
    expect(formatDate("no es una fecha")).toBe("—");
  });
});

describe("formatDate", () => {
  it("TP-11 formatDate muestra solo la fecha en Europe/Madrid", () => {
    expect(formatDate("2026-01-15T12:00:00Z")).toBe("15/01/2026");
    expect(formatDate("2026-12-31T23:30:00Z")).toBe("01/01/2027");
  });
});
