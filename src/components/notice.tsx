import type { ReactNode } from "react";

// Aviso accesible (RNF-11): `alert` para errores, `status` para el resto, y un prefijo de texto
// además del color y del icono, que es decorativo (CHG-016).
export type NoticeKind = "error" | "info" | "success";

const PREFIX: Readonly<Record<NoticeKind, string>> = {
  error: "Error",
  info: "Aviso",
  success: "Hecho",
};

const STYLE: Readonly<Record<NoticeKind, string>> = {
  error: "border-danger/40 bg-danger-soft text-danger",
  info: "border-accent/40 bg-accent-soft text-accent-fg",
  success: "border-success/40 bg-success-soft text-success",
};

// Trazos de 20×20: aspa en círculo, «i» en círculo y marca de verificación.
const ICON: Readonly<Record<NoticeKind, string>> = {
  error: "M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM7.5 7.5l5 5m0-5-5 5",
  info: "M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm0-9v5m0-7.5v.5",
  success: "M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM6.5 10.5l2.5 2.5 4.5-5",
};

export function Notice({
  kind,
  children,
}: {
  kind: NoticeKind;
  children?: ReactNode;
}) {
  return (
    <div
      role={kind === "error" ? "alert" : "status"}
      className={`flex items-start gap-2.5 rounded-lg border px-3.5 py-2.5 text-sm ${STYLE[kind]}`}
    >
      <svg
        viewBox="0 0 20 20"
        aria-hidden="true"
        focusable="false"
        className="mt-0.5 size-4 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={ICON[kind]} />
      </svg>
      <p className="min-w-0 break-words">
        <strong className="font-semibold">{PREFIX[kind]}:</strong> {children}
      </p>
    </div>
  );
}
