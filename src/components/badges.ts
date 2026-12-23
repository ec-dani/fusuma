/**
 * Insignias de texto (CHG-016, RNF-11): el color acompaña al texto, nunca lo sustituye. Clases
 * compartidas por el tablero, la lista de administración y el detalle.
 */
const BASE =
  "inline-flex items-center whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium";

/** «Baja confianza». */
export const BADGE_WARNING = `${BASE} bg-warning-soft text-warning`;
/** «Sin clasificar». */
export const BADGE_DANGER = `${BASE} bg-danger-soft text-danger`;
/** «Reasignado» y avisos neutros destacados. */
export const BADGE_ACCENT = `${BASE} bg-accent-soft text-accent-fg`;
/** Estado u otros datos neutros. */
export const BADGE_NEUTRAL = `${BASE} border border-border bg-surface-muted text-fg-muted`;
