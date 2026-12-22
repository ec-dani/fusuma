import type { ReactNode } from "react";

// Aviso accesible (RNF-11): `alert` para errores, `status` para el resto, y un prefijo de texto
// además del color.
export type NoticeKind = "error" | "info" | "success";

const PREFIX: Readonly<Record<NoticeKind, string>> = {
  error: "Error",
  info: "Aviso",
  success: "Hecho",
};

const STYLE: Readonly<Record<NoticeKind, string>> = {
  error: "border-red-700 bg-red-50 text-red-900",
  info: "border-blue-700 bg-blue-50 text-blue-900",
  success: "border-green-700 bg-green-50 text-green-900",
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
      className={`rounded border-l-4 px-3 py-2 text-sm ${STYLE[kind]}`}
    >
      <strong>{PREFIX[kind]}:</strong> {children}
    </div>
  );
}
