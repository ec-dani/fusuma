/**
 * Duración máxima de las acciones de administración que importan y clasifican (RF-25, RNF-02).
 * `"use server"` solo exporta funciones asíncronas, así que la constante vive aparte. La página
 * de administración (T6-11) la usa como `maxDuration` de la ruta que aloja las acciones.
 */
export const INGEST_MAX_DURATION_SECONDS = 300;
