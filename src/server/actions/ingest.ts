"use server";

/**
 * Acciones de administración para importar el pool de correos y reintentar la clasificación de un
 * ticket (RF-25, SEC-06, SEC-07). Solo cablean las dependencias reales sobre el núcleo de
 * `ingest-core.ts`, donde está la lógica y su prueba: primero `requireAdmin`, y solo después se
 * crean el cliente de sistema y el clasificador. Un fichero `"use server"` solo exporta funciones
 * asíncronas.
 */
import { getClassifier } from "@/server/classifier";
import { getConfig } from "@/server/config";
import { requireAdmin } from "@/server/supabase/session";
import { createSystemClient } from "@/server/supabase/system-client";
import { loadEmailPool } from "@/server/tickets/email-pool";
import { createImportDb, createRetryDb } from "@/server/tickets/system-tickets";

import { createIngestActions } from "./ingest-core";

function actions() {
  return createIngestActions({
    authorize: requireAdmin,
    createDb: () => {
      const client = createSystemClient();
      return { ...createImportDb(client), ...createRetryDb(client) };
    },
    createClassifier: getClassifier,
    loadPool: loadEmailPool,
    concurrency: () => getConfig().classifier.concurrency,
  });
}

export async function importEmails() {
  return actions().importEmails();
}

export async function retryClassification(ticketId: string) {
  return actions().retryClassification(ticketId);
}
