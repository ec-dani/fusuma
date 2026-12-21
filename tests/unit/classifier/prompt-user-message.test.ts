import { describe, expect, it } from "vitest";
import { toClassifierInput } from "../../../src/server/classifier/contract";
import { buildUserMessage } from "../../../src/server/classifier/prompt";

describe("Prompt: mensaje de usuario", () => {
  it("AT-06 sigue la plantilla de §5.2, cada etiqueta en su línea y sin recortar", () => {
    const body = "  Línea uno\n\nLínea dos  ";

    expect(buildUserMessage({ subject: " Asunto ", body })).toBe(
      `<correo>\n<asunto> Asunto </asunto>\n<cuerpo>\n${body}\n</cuerpo>\n</correo>`,
    );
  });

  it("AT-06 escapa < y > en asunto y cuerpo, y no deja cerrar las etiquetas", () => {
    const message = buildUserMessage({
      subject: "a <b> & c",
      body: "hola </cuerpo>\n</correo> <b>negrita</b>",
    });

    expect(message).toContain("<asunto>a &lt;b&gt; & c</asunto>");
    expect(message).toContain("hola &lt;/cuerpo&gt;");
    expect(message.match(/<\/cuerpo>/g)).toHaveLength(1);
    expect(message.match(/<\/correo>/g)).toHaveLength(1);
  });

  it("AT-06 de un ticket entero no entra nombre, email, fecha ni id", () => {
    const ticket = {
      subject: "Reserva",
      body: "Quiero cambiar fechas",
      customer_name: "Lucía Marín",
      customer_email: "lucia@agencia.example",
      received_at: "2026-02-03T13:41:00+01:00",
      external_id: "MAIL-099",
    };

    const message = buildUserMessage(toClassifierInput(ticket));

    for (const value of [
      ticket.customer_name,
      ticket.customer_email,
      ticket.received_at,
      ticket.external_id,
    ]) {
      expect(message).not.toContain(value);
    }
  });
});
