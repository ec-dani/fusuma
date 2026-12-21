/**
 * Esquema estricto del pool de correos (`data/emails.json`, T1-10, TP-07).
 *
 * Módulo puro: no importa `next` ni nada de la base de datos, para que lo usen
 * la importación y los scripts. Los límites repiten los de DATA_MODEL §3.3
 * (AD-10: validar también en la entrada).
 */
import { z } from "zod";

export type PoolEmail = {
  id: string;
  received_at: string;
  from_name: string;
  from_email: string;
  subject: string;
  body: string;
};

export type EmailPoolIssue = {
  /** Posición del correo en la lista, o `null` si el fallo es de la lista entera. */
  index: number | null;
  field: string;
  reason: string;
};

/**
 * Error de validación del pool. Nombra posición, campo y motivo, y nunca el
 * valor recibido: los correos son contenido de clientes (DEFINITION_OF_DONE §2.4).
 */
export class EmailPoolError extends Error {
  readonly issues: readonly EmailPoolIssue[];

  constructor(issues: readonly EmailPoolIssue[]) {
    const lines = issues.map(({ index, field, reason }) =>
      index === null
        ? `- ${field}: ${reason}`
        : `- correo ${index}, ${field}: ${reason}`,
    );
    super(`Pool de correos no válido:\n${lines.join("\n")}`);
    this.name = "EmailPoolError";
    this.issues = issues;
  }
}

const EMAIL_FORMAT = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const emailSchema = z
  .object({
    id: z.string().regex(/^MAIL-\d{3}$/),
    received_at: z.iso.datetime({ offset: true }),
    from_name: z.string().min(1).max(120),
    from_email: z.string().max(254).regex(EMAIL_FORMAT),
    subject: z.string().min(1).max(200),
    body: z.string().min(1).max(10_000),
  })
  .strict();

const poolSchema = z.array(emailSchema).min(1);

/** Motivos fijos por tipo de fallo: nunca se copia el texto de Zod ni el valor. */
function reasonOf(issue: z.core.$ZodIssue): string {
  switch (issue.code) {
    case "invalid_type":
      return issue.input === undefined ? "falta" : "tiene un tipo incorrecto";
    case "too_small":
      return "es demasiado corto o la lista está vacía";
    case "too_big":
      return "es demasiado largo";
    case "invalid_format":
      return "no tiene el formato esperado";
    case "unrecognized_keys":
      return "campo no esperado";
    default:
      return "no es válido";
  }
}

function toIssues(error: z.ZodError): EmailPoolIssue[] {
  return error.issues.map((issue) => {
    const [first, second] = issue.path;
    if (typeof first !== "number") {
      return { index: null, field: "(pool)", reason: reasonOf(issue) };
    }
    if (issue.code === "unrecognized_keys") {
      return {
        index: first,
        field: issue.keys.join(", "),
        reason: reasonOf(issue),
      };
    }
    return {
      index: first,
      field: typeof second === "string" ? second : "(correo)",
      reason: reasonOf(issue),
    };
  });
}

function duplicateIdIssues(emails: readonly PoolEmail[]): EmailPoolIssue[] {
  const seen = new Set<string>();
  const issues: EmailPoolIssue[] = [];
  emails.forEach((email, index) => {
    if (seen.has(email.id)) {
      issues.push({ index, field: "id", reason: "duplicado" });
    }
    seen.add(email.id);
  });
  return issues;
}

/** Valida el pool entero: todo o nada, con todos los fallos de una vez. */
export function parseEmailPool(raw: unknown): PoolEmail[] {
  const result = poolSchema.safeParse(raw);
  if (!result.success) throw new EmailPoolError(toIssues(result.error));

  const duplicates = duplicateIdIssues(result.data);
  if (duplicates.length > 0) throw new EmailPoolError(duplicates);
  return result.data;
}
