// Sonda CHG-014 (P5; la lanza Claude solo con la autorización de Dani en el hilo): SYN-30 y MAIL-017 con gateway.only=["openai"] y disallowPromptTraining.
// Usa generateText directo con las opciones nuevas; imprime solo categoría y confianza o el estado y el tipo de error.
import { generateText, Output } from "ai";
import { loadPoolCases, loadSyntheticCases } from "../../src/server/classifier/eval/datasets.ts";
import { SYSTEM_PROMPT, buildUserMessage } from "../../src/server/classifier/prompt.ts";
import { PROVIDER_OPTIONS } from "../../src/server/classifier/provider-options.ts";
import { classifierOutputSchema } from "../../src/server/classifier/schema.ts";

const wanted = [...loadSyntheticCases().filter((c) => c.id === "SYN-30"), ...loadPoolCases().filter((c) => c.id === "MAIL-017")];
for (const c of wanted) {
  try {
    const r = await generateText({
      model: process.env.CLASSIFIER_MODEL ?? "",
      system: SYSTEM_PROMPT,
      prompt: buildUserMessage({ subject: c.subject, body: c.body }),
      output: Output.object({ schema: classifierOutputSchema }),
      maxRetries: 0,
      providerOptions: PROVIDER_OPTIONS,
    });
    console.log(c.id, "esperada", c.expected, "obtenida", JSON.stringify(r.output && { categoria: (r.output as {categoria?: string}).categoria, confianza: (r.output as {confianza?: number}).confianza }));
  } catch (e) {
    const x = e as { name?: string; statusCode?: number; message?: string };
    console.log(c.id, "error", x.name, x.statusCode, String(x.message).slice(0, 200));
  }
  await new Promise((r) => setTimeout(r, 14000));
}
