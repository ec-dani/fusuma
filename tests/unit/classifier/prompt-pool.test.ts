import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { SYSTEM_PROMPT } from "../../../src/server/classifier/prompt";

type PoolEmail = { id: string; subject: string; body: string };

const POOL: PoolEmail[] = JSON.parse(
  readFileSync(
    fileURLToPath(new URL("../../../data/emails.json", import.meta.url)),
    "utf8",
  ),
);

describe("Prompt: ningún correo del pool en el mensaje de sistema", () => {
  it("TP-13 ningún asunto ni fragmento de 40 caracteres de un cuerpo aparece", () => {
    expect(POOL).toHaveLength(50);
    for (const email of POOL) {
      expect(SYSTEM_PROMPT, `asunto de ${email.id}`).not.toContain(
        email.subject,
      );
      const body = email.body.replace(/\s+/g, " ");
      for (let start = 0; start + 40 <= body.length; start += 1) {
        const window = body.slice(start, start + 40);
        if (SYSTEM_PROMPT.replace(/\s+/g, " ").includes(window)) {
          throw new Error(`fragmento de ${email.id} en el prompt: ${start}`);
        }
      }
    }
  });
});
