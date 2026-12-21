import { beforeEach, describe, expect, it } from "vitest";
import { secretClient } from "../harness/clients";
import { countRows, email, emptyTickets, importEmails } from "./import-helpers";

const VALID = email("MAIL-A");

describe("import_email_tickets: entrada inválida", () => {
  beforeEach(() => emptyTickets());

  const invalid: Array<[string, unknown]> = [
    ["p_emails nulo", null],
    ["p_emails que no es un array", { external_id: "MAIL-A" }],
    ["p_emails que es un texto", "MAIL-A"],
    ["un elemento que no es un objeto", [VALID, 7]],
    [
      "una clave obligatoria ausente",
      [{ ...VALID, body: undefined }, email("MAIL-B")],
    ],
    ["una clave de más", [{ ...VALID, extra: "x" }]],
    ["un valor que no es texto", [{ ...VALID, subject: 7 }]],
    ["un valor nulo", [{ ...VALID, from_name: null }]],
    ["un received_at que no es una fecha", [{ ...VALID, received_at: "ayer" }]],
    [
      "un received_at con forma válida y valor imposible",
      [{ ...VALID, received_at: "2026-13-45T00:00:00Z" }],
    ],
  ];

  it.each(invalid)(
    "AT-02 %s da invalid_input y no inserta nada",
    async (_name, emails) => {
      const { data, error } = await importEmails(secretClient(), emails);

      expect(data).toBeNull();
      expect(error?.code).toBe("P0001");
      expect(error?.message).toBe("invalid_input");
      expect(countRows("tickets")).toBe(0);
      expect(countRows("ticket_events")).toBe(0);
    },
  );

  it("AT-02 un correo que viola una restricción de tickets rechaza el lote entero", async () => {
    for (const bad of [
      email("MAIL-B", { subject: "" }),
      email("MAIL-B", { from_email: "no-es-un-email" }),
    ]) {
      const { data, error } = await importEmails(secretClient(), [
        VALID,
        bad,
        email("MAIL-C"),
      ]);

      expect(data).toBeNull();
      expect(error?.code).toBe("23514");
      expect(countRows("tickets")).toBe(0);
      expect(countRows("ticket_events")).toBe(0);
    }
  });
});
