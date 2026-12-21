import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  PROMPT_VERSION,
  SYSTEM_PROMPT,
} from "../../../src/server/classifier/prompt";

const SPEC = fileURLToPath(
  new URL("../../../docs/AI_SPECIFICATION.md", import.meta.url),
);

function systemPromptFromSpec(): string {
  const text = readFileSync(SPEC, "utf8").replace(/\r\n/g, "\n");
  const section = text.slice(text.indexOf("### 5.1 Mensaje de sistema"));
  const match = /```text\n([\s\S]*?)\n```/.exec(section);
  if (match?.[1] === undefined) throw new Error("sin bloque en §5.1");
  return match[1];
}

describe("Prompt: versión y mensaje de sistema", () => {
  it("AT-06 la versión es clasificador-v1", () => {
    expect(PROMPT_VERSION).toBe("clasificador-v1");
  });

  it("AT-06 SYSTEM_PROMPT es idéntico al bloque de AI_SPECIFICATION §5.1", () => {
    expect(SYSTEM_PROMPT).toBe(systemPromptFromSpec());
  });
});
