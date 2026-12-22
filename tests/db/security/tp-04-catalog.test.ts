import { describe, expect, it } from "vitest";
import {
  auditFunctions,
  auditTables,
  readFunctions,
  readTables,
  type FunctionRow,
  type TableRow,
} from "../harness/catalog";

const GOOD_FUNCTION: FunctionRow = {
  schema: "public",
  name: "good",
  returns: "uuid",
  securityDefiner: true,
  config: ['search_path=""'],
  publicExecute: false,
  anonExecute: false,
  authenticatedExecute: false,
};

const GOOD_TABLE: TableRow = {
  name: "good",
  rls: true,
  writePolicies: [],
  anonPrivileges: [],
  authenticatedPrivileges: ["SELECT"],
};

describe("Auditoría de catálogo", () => {
  it("TP-04 auditoría: detecta una función sin search_path, sin SECURITY DEFINER o con EXECUTE para PUBLIC", () => {
    expect(auditFunctions([GOOD_FUNCTION], [])).toEqual([]);

    const noPath = { ...GOOD_FUNCTION, name: "no_path", config: [] };
    const notDefiner = {
      ...GOOD_FUNCTION,
      name: "plain",
      securityDefiner: false,
    };
    const open = { ...GOOD_FUNCTION, name: "open", publicExecute: true };
    const anon = { ...GOOD_FUNCTION, name: "anon", anonExecute: true };
    const stranger = {
      ...GOOD_FUNCTION,
      name: "stranger",
      authenticatedExecute: true,
    };

    expect(auditFunctions([noPath], [])).toEqual([
      expect.stringContaining("no_path"),
    ]);
    expect(auditFunctions([notDefiner], [])).toEqual([
      expect.stringContaining("plain"),
    ]);
    expect(auditFunctions([open], [])).toEqual([
      expect.stringContaining("open"),
    ]);
    expect(auditFunctions([anon], [])).toEqual([
      expect.stringContaining("anon"),
    ]);
    expect(auditFunctions([stranger], [])).toEqual([
      expect.stringContaining("stranger"),
    ]);
    // Una función de trigger no necesita SECURITY DEFINER (DA-7 de T2-04), pero sí search_path vacío.
    const trigger = {
      ...GOOD_FUNCTION,
      name: "trg",
      returns: "trigger",
      securityDefiner: false,
    };
    expect(auditFunctions([trigger], [])).toEqual([]);
    // El rol previsto puede ejecutarla si figura en la lista permitida.
    expect(auditFunctions([stranger], ["public.stranger"])).toEqual([]);
  });

  it("TP-04 auditoría: detecta una tabla con RLS desactivado, una política de escritura o un privilegio de más", () => {
    expect(auditTables([GOOD_TABLE])).toEqual([]);

    expect(
      auditTables([{ ...GOOD_TABLE, name: "sin_rls", rls: false }]),
    ).toEqual([expect.stringContaining("sin_rls")]);
    expect(
      auditTables([
        { ...GOOD_TABLE, name: "escribe", writePolicies: ["p_insert"] },
      ]),
    ).toEqual([expect.stringContaining("escribe")]);
    expect(
      auditTables([
        { ...GOOD_TABLE, name: "anon", anonPrivileges: ["SELECT"] },
      ]),
    ).toEqual([expect.stringContaining("anon")]);
    expect(
      auditTables([
        {
          ...GOOD_TABLE,
          name: "mucho",
          authenticatedPrivileges: ["SELECT", "UPDATE"],
        },
      ]),
    ).toEqual([expect.stringContaining("mucho")]);
  });

  it("TP-04 auditoría: el catálogo real de public y private cumple CA-16 y CA-17", () => {
    // Funciones que `authenticated` puede ejecutar: is_admin y los comandos de usuario (T3-02).
    expect(
      auditFunctions(readFunctions(), [
        "private.is_admin",
        "public.move_ticket",
        "public.mark_ticket_seen",
        "public.correct_ticket_category",
        "public.create_manual_ticket",
      ]),
    ).toEqual([]);
    const tables = readTables();
    expect(tables.map((table) => table.name).sort()).toEqual([
      "categories",
      "profiles",
      "ticket_events",
      "tickets",
    ]);
    expect(auditTables(tables)).toEqual([]);
  });
});
