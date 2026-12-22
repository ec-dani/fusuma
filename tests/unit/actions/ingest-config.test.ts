import { describe, expect, it } from "vitest";
import { INGEST_MAX_DURATION_SECONDS } from "../../../src/server/actions/ingest-config";

describe("configuración de las acciones de ingesta", () => {
  it("TP-10 la duración máxima de las acciones de administración es de 300 segundos", () => {
    expect(INGEST_MAX_DURATION_SECONDS).toBe(300);
  });
});
